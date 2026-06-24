"""
main.py — Real-time parking detection system entry point.

Run:
    python main.py
"""

import argparse
import sys
import time
import cv2
import threading
import struct
import wave
import tempfile
import subprocess
import os
from http.server import HTTPServer, BaseHTTPRequestHandler

from config import (
    CAMERA_ID,
    CONF_THRESH,
    FPS_UPDATE_INTERVAL,
    STATUS_EMPTY,
    STATUS_OK,
    STATUS_BAD,
    STREAM_PORT,
    ALARM_DURATION,
    ALARM_FREQUENCY
)
from core.alerts import AlertManager
from core.detector import load_model, detect_cars
from core.parking_logic import load_slots, evaluate_slots
from ui.visualizer import (
    draw_car_boxes,
    draw_slots,
    draw_outside_cars,
    draw_alert_banner,
    draw_alert_log,
    draw_hud,
    save_screenshot
)

class StreamingServer(HTTPServer):
    def __init__(self, server_address, RequestHandlerClass):
        super().__init__(server_address, RequestHandlerClass)
        self.latest_frame = None
        self.frame_lock = threading.Lock()

    def set_frame(self, frame):
        with self.frame_lock:
            self.latest_frame = frame.copy() if frame is not None else None

    def get_frame(self):
        with self.frame_lock:
            return self.latest_frame

class StreamingHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] == '/video_feed':
            self.send_response(200)
            self.send_header('Age', '0')
            self.send_header('Cache-Control', 'no-cache, private')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Content-Type', 'multipart/x-mixed-replace; boundary=frame')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            try:
                while True:
                    frame = self.server.get_frame()
                    if frame is not None:
                        ret, jpeg = cv2.imencode('.jpg', frame)
                        if ret:
                            self.wfile.write(b'--frame\r\n')
                            self.send_header('Content-Type', 'image/jpeg')
                            self.send_header('Content-Length', str(len(jpeg)))
                            self.end_headers()
                            self.wfile.write(jpeg.tobytes())
                            self.wfile.write(b'\r\n')
                    time.sleep(0.04)  # 25 FPS max
            except (ConnectionResetError, BrokenPipeError):
                pass
            except Exception as e:
                print(f"Streaming handler error: {e}")
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')

    def log_message(self, format, *args):
        pass

_alarm_wav_path = None
_alarm_playing = False

def _generate_alarm_wav() -> str:
    global _alarm_wav_path
    if _alarm_wav_path and os.path.exists(_alarm_wav_path):
        return _alarm_wav_path

    import numpy as np

    sample_rate = 44100
    duration = ALARM_DURATION
    freq = ALARM_FREQUENCY
    n_samples = int(sample_rate * duration)

    t = np.linspace(0, duration, n_samples, endpoint=False)
    envelope = (np.sin(2 * np.pi * 4 * t) > 0).astype(np.float32)
    samples = (envelope * np.sin(2 * np.pi * freq * t) * 0.8 * 32767).astype(np.int16)

    fd, path = tempfile.mkstemp(suffix=".wav", prefix="parking_alarm_")
    os.close(fd)

    with wave.open(path, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(samples.tobytes())

    _alarm_wav_path = path
    print(f"  [ALARM] Generated alarm tone: {path}")
    return path


def play_alarm_sound():
    global _alarm_playing
    if _alarm_playing:
        return

    def _play():
        global _alarm_playing
        _alarm_playing = True
        try:
            wav_path = _generate_alarm_wav()
            print(f"[ALARM] Playing alarm sound on laptop speaker ({ALARM_DURATION}s)")
            subprocess.run(
                ["aplay", "-q", wav_path],
                timeout=ALARM_DURATION + 2,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
        except FileNotFoundError:
            print("[ALARM] 'aplay' not found. Install alsa-utils or use a Linux system.")
        except subprocess.TimeoutExpired:
            print("[ALARM] Alarm playback timed out.")
        except Exception as e:
            print(f"[ALARM] Playback error: {e}")
        finally:
            _alarm_playing = False

    threading.Thread(target=_play, daemon=True).start()

def run_detection(camera_id: int, conf_thresh: float, show_fps: bool, headless: bool = False) -> None:
    print("=" * 60)
    print("  Smart Parking Detection System")
    print("=" * 60)
    print()

    model = load_model()
    print()

    server_address = ('', STREAM_PORT)
    httpd = StreamingServer(server_address, StreamingHandler)
    server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    server_thread.start()
    print(f"Streaming server started at http://localhost:{STREAM_PORT}/video_feed")

    print(f"Opening camera {camera_id}...")
    cap = cv2.VideoCapture(camera_id)

    if not cap.isOpened():
        print(f"Cannot open camera {camera_id}")
        print("Check that your webcam is connected and not in use.")
        sys.exit(1)

    frame_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    frame_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    print(f"Camera opened: {frame_w}x{frame_h}")

    slots = load_slots(frame_w, frame_h)

    alert_mgr = AlertManager()

    fps = 0.0
    frame_count = 0
    fps_start_time = time.time()

    bad_parking_start_times = {}  
    alarm_sent = {}               

    print()
    print("Detection running. Press Ctrl+C (or Q/ESC in GUI) to quit.")
    print(" " + "─" * 50)
    print()

    if not headless:
        window_name = "Smart Parking Detection"
        cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    try:
        while True:
            ret, frame = cap.read()

            if not ret or frame is None:
                print("Frame capture failed. Retrying...")
                time.sleep(0.1)
                continue

            cars = detect_cars(model, frame, conf_thresh)

            car_boxes = [(x1, y1, x2, y2) for (x1, y1, x2, y2, _) in cars]
            slot_status, outside_cars_boxes = evaluate_slots(car_boxes, slots)

            outside_cars = []
            for box in outside_cars_boxes:
                for car in cars:
                    if car[:4] == box:
                        outside_cars.append(car)
                        break

            active_alerts = []
            current_time = time.time()

            for slot in slots:
                sid = slot["id"]
                status, ioca = slot_status.get(sid, (STATUS_EMPTY, 0.0))

                if status == STATUS_BAD:
                    msg = f"Slot {sid}: Mobil keluar dari kotak parkir!"
                    if alert_mgr.can_alert(f"slot_{sid}"):
                        alert_mgr.trigger_alert(f"slot_{sid}", msg)
                    active_alerts.append(msg)

                    # Alarm logic
                    if sid not in bad_parking_start_times:
                        bad_parking_start_times[sid] = current_time
                        alarm_sent[sid] = False
                    elif not alarm_sent[sid] and (current_time - bad_parking_start_times[sid] >= 0.5):
                        play_alarm_sound()
                        alarm_sent[sid] = True
                else:
                    if sid in bad_parking_start_times:
                        del bad_parking_start_times[sid]
                    if sid in alarm_sent:
                        del alarm_sent[sid]

            if outside_cars:
                msg = "Mobil terdeteksi di luar area parkir!"
                if alert_mgr.can_alert("outside"):
                    alert_mgr.trigger_alert("outside", msg)
                active_alerts.append(msg)

            canvas = frame.copy()

            draw_slots(canvas, slots, slot_status, alert_mgr)
            draw_car_boxes(canvas, cars)
            draw_outside_cars(canvas, outside_cars, alert_mgr)
            draw_alert_banner(canvas, active_alerts)
            draw_alert_log(canvas, alert_mgr.log_entries)

            # Compute slot counts
            ok_count = sum(1 for s, _ in slot_status.values() if s == STATUS_OK)
            warn_count = sum(1 for s, _ in slot_status.values() if s == STATUS_BAD)

            draw_hud(canvas, fps, len(cars), len(slots), ok_count, warn_count)

            alert_mgr.tick_flash()

            httpd.set_frame(canvas)

            if not headless:
                cv2.imshow(window_name, canvas)
                key = cv2.waitKey(1) & 0xFF
                if key == ord("q") or key == 27:
                    break
                elif key == ord("s"):
                    save_screenshot(canvas)
                elif key == ord("r"):
                    alert_mgr.clear()
            else:
                time.sleep(0.03)

            frame_count += 1
            if frame_count % FPS_UPDATE_INTERVAL == 0:
                now = time.time()
                elapsed = now - fps_start_time
                if elapsed > 0:
                    fps = FPS_UPDATE_INTERVAL / elapsed
                fps_start_time = now

                if show_fps:
                    print(f"FPS: {fps:.1f}  |  Cars: {len(cars)}  |  "
                          f"OK: {ok_count}  WARN: {warn_count}")

    except KeyboardInterrupt:
        print("\nStopping detection due to KeyboardInterrupt...")
    finally:
        cap.release()
        if not headless:
            cv2.destroyAllWindows()
        httpd.shutdown()
        httpd.server_close()
        print("\n  Detection stopped.\n")


def main():
    parser = argparse.ArgumentParser(
        description="Real-time parking detection using YOLOv8"
    )
    parser.add_argument(
        "--camera",
        type=int,
        default=CAMERA_ID,
        help=f"Camera device ID (default: {CAMERA_ID})",
    )
    parser.add_argument(
        "--conf",
        type=float,
        default=CONF_THRESH,
        help=f"YOLO confidence threshold (default: {CONF_THRESH})",
    )
    parser.add_argument(
        "--show-fps",
        action="store_true",
        help="Print FPS to terminal periodically",
    )
    parser.add_argument(
        "--headless",
        action="store_true",
        help="Run without local GUI window (headless mode)",
    )
    args = parser.parse_args()

    run_detection(args.camera, args.conf, args.show_fps, args.headless)



if __name__ == "__main__":
    main()
