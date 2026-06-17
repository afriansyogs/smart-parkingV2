"""
main.py — Real-time parking detection system entry point.

Run:
    python main.py
"""

import argparse
import sys
import time
import cv2

from config import (
    CAMERA_ID,
    CONF_THRESH,
    FPS_UPDATE_INTERVAL,
    STATUS_EMPTY,
    STATUS_OK,
    STATUS_BAD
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

def run_detection(camera_id: int, conf_thresh: float, show_fps: bool) -> None:
    print("=" * 60)
    print("  Smart Parking Detection System")
    print("=" * 60)
    print()

    model = load_model()
    print()

    print(f"Opening camera {camera_id}...")
    cap = cv2.VideoCapture(2)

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

    print()
    print("Detection running. Press Q or ESC to quit.")
    print(" " + "─" * 50)
    print()

    window_name = "Smart Parking Detection"
    cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    while True:
        ret, frame = cap.read()

        if not ret or frame is None:
            print("Frame capture failed. Retrying...")
            time.sleep(0.1)
            continue

        cars = detect_cars(model, frame, conf_thresh)

        # Evaluate slot status
        car_boxes = [(x1, y1, x2, y2) for (x1, y1, x2, y2, _) in cars]
        slot_status, outside_cars_boxes = evaluate_slots(car_boxes, slots)

        outside_cars = []
        for box in outside_cars_boxes:
            for car in cars:
                if car[:4] == box:
                    outside_cars.append(car)
                    break

        active_alerts = []

        for slot in slots:
            sid = slot["id"]
            status, ioca = slot_status.get(sid, (STATUS_EMPTY, 0.0))

            if status == STATUS_BAD:
                msg = f"Slot {sid}: Mobil keluar dari kotak parkir!"
                if alert_mgr.can_alert(f"slot_{sid}"):
                    alert_mgr.trigger_alert(f"slot_{sid}", msg)
                active_alerts.append(msg)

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

        cv2.imshow(window_name, canvas)

        # FPS calculation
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

        key = cv2.waitKey(1) & 0xFF

        if key == ord("q") or key == 27:
            break
        elif key == ord("s"):
            save_screenshot(canvas)
        elif key == ord("r"):
            alert_mgr.clear()

    cap.release()
    cv2.destroyAllWindows()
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
    args = parser.parse_args()

    run_detection(args.camera, args.conf, args.show_fps)


if __name__ == "__main__":
    main()
