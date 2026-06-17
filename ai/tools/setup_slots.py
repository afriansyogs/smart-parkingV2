"""
setup_slots.py — Interactive parking slot configuration tool.

Define 4-point polygon parking slots on a webcam frame by clicking corners.
Slots are saved to parking_slots.json for use by the detection system.

Controls:
    Left click    : Place a corner point (4 clicks = 1 slot)
    Right click   : Cancel current polygon in progress
    ENTER / S     : Save slots to file
    Z             : Undo last slot
    C             : Clear all slots
    Q / ESC       : Quit without saving

Usage:
    python tools/setup_slots.py                 # Default camera (ID 2)
"""

import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np


# Configuration
SLOTS_FILE = Path(__file__).parent.parent / "parking_slots.json"
WINDOW_NAME = "Parking Slot Setup"

COLOR_SLOT_BORDER = (0, 220, 255)       
COLOR_SLOT_FILL = (0, 220, 255)         
COLOR_POINT = (0, 255, 0)              
COLOR_POINT_HOVER = (255, 180, 0)     
COLOR_LINE_PROGRESS = (255, 180, 0)    
COLOR_LABEL_BG = (30, 30, 30)         
COLOR_LABEL_TEXT = (255, 255, 255)     
COLOR_HELP_BG = (40, 40, 40)          
COLOR_HELP_TEXT = (200, 200, 200)     
COLOR_STATUS_OK = (0, 200, 0)          
COLOR_STATUS_WARN = (0, 180, 255)      

FILL_ALPHA = 0.15                       
POINT_RADIUS = 5                        
MIN_POLYGON_AREA = 400                  


class State:
    def __init__(self):
        self.slots: list[dict] = []
        self.current_points: list[tuple[int, int]] = []
        self.mouse_x: int = 0
        self.mouse_y: int = 0
        self.frame: np.ndarray | None = None
        self.resolution: tuple[int, int] = (0, 0)

state = State()


def mouse_callback(event, x, y, flags, param):
    """Handle mouse events for placing polygon corners."""
    state.mouse_x = x
    state.mouse_y = y

    if event == cv2.EVENT_LBUTTONDOWN:
        state.current_points.append((x, y))
        n = len(state.current_points)
        print(f"  Point {n}/4 placed at ({x}, {y})")

        if n == 4:
            pts = state.current_points.copy()
            polygon = np.array(pts, dtype=np.int32)
            area = cv2.contourArea(polygon)

            if area < MIN_POLYGON_AREA:
                print(f"  [!] Polygon too small (area={area:.0f}px²). "
                      f"Minimum is {MIN_POLYGON_AREA}px². Discarded.")
            else:
                slot_id = len(state.slots) + 1
                state.slots.append({
                    "id": slot_id,
                    "points": pts,
                })
                print(f"  [+] Slot {slot_id} added (area={area:.0f}px²)")

            state.current_points.clear()

    elif event == cv2.EVENT_RBUTTONDOWN:
        if state.current_points:
            state.current_points.clear()
            print("  Current polygon cancelled.")


def draw_slot(canvas: np.ndarray, slot: dict, alpha: float = FILL_ALPHA) -> None:
    pts = np.array(slot["points"], dtype=np.int32)
    slot_id = slot["id"]

    overlay = canvas.copy()
    cv2.fillPoly(overlay, [pts], COLOR_SLOT_FILL)
    cv2.addWeighted(overlay, alpha, canvas, 1 - alpha, 0, canvas)

    cv2.polylines(canvas, [pts], isClosed=True, color=COLOR_SLOT_BORDER, thickness=2)

    for (px, py) in slot["points"]:
        cv2.circle(canvas, (px, py), 3, COLOR_SLOT_BORDER, -1)

    label = f"Slot {slot_id}"
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = 0.5
    thickness = 1
    (tw, th), baseline = cv2.getTextSize(label, font, font_scale, thickness)

    cx = int(np.mean(pts[:, 0]))
    cy = int(np.mean(pts[:, 1]))
    label_x = cx - tw // 2
    label_y = cy + th // 2

    cv2.rectangle(canvas,
                  (label_x - 4, label_y - th - 4),
                  (label_x + tw + 4, label_y + 6),
                  COLOR_LABEL_BG, -1)
    cv2.putText(canvas, label, (label_x, label_y),
                font, font_scale, COLOR_LABEL_TEXT, thickness, cv2.LINE_AA)


def draw_help_panel(canvas: np.ndarray) -> None:
    h, w = canvas.shape[:2]
    panel_h = 36

    overlay = canvas.copy()
    cv2.rectangle(overlay, (0, 0), (w, panel_h), COLOR_HELP_BG, -1)
    cv2.addWeighted(overlay, 0.85, canvas, 0.15, 0, canvas)

    font = cv2.FONT_HERSHEY_SIMPLEX
    n_pts = len(state.current_points)
    if n_pts > 0:
        help_text = f"Click point {n_pts + 1}/4  |  RIGHT-CLICK: cancel  |  S: save  |  Z: undo  |  Q: quit"
    else:
        help_text = "LEFT-CLICK 4 corners to create a slot  |  S: save  |  Z: undo  |  C: clear  |  Q: quit"
    cv2.putText(canvas, help_text, (10, 24),
                font, 0.45, COLOR_HELP_TEXT, 1, cv2.LINE_AA)


def draw_status_bar(canvas: np.ndarray) -> None:
    h, w = canvas.shape[:2]
    bar_h = 32

    overlay = canvas.copy()
    cv2.rectangle(overlay, (0, h - bar_h), (w, h), COLOR_HELP_BG, -1)
    cv2.addWeighted(overlay, 0.85, canvas, 0.15, 0, canvas)

    font = cv2.FONT_HERSHEY_SIMPLEX
    slot_count = len(state.slots)
    res_w, res_h = state.resolution

    status = f"Slots: {slot_count}  |  Resolution: {res_w}x{res_h}"
    n_pts = len(state.current_points)
    if n_pts > 0:
        status += f"  |  Drawing: {n_pts}/4 points"
    cv2.putText(canvas, status, (10, h - 10),
                font, 0.45, COLOR_HELP_TEXT, 1, cv2.LINE_AA)

    if slot_count > 0:
        hint = "Press S or ENTER to save"
        (tw, _), _ = cv2.getTextSize(hint, font, 0.45, 1)
        cv2.putText(canvas, hint, (w - tw - 10, h - 10),
                    font, 0.45, COLOR_STATUS_OK, 1, cv2.LINE_AA)


def render_frame() -> np.ndarray:
    canvas = state.frame.copy()

    for slot in state.slots:
        draw_slot(canvas, slot)

    # Draw current polygon in progress
    if state.current_points:
        pts = state.current_points

        for i, (px, py) in enumerate(pts):
            cv2.circle(canvas, (px, py), POINT_RADIUS, COLOR_POINT, -1)
            cv2.circle(canvas, (px, py), POINT_RADIUS + 2, COLOR_POINT, 1)
            if i > 0:
                cv2.line(canvas, pts[i - 1], (px, py), COLOR_LINE_PROGRESS, 2)

        last_pt = pts[-1]
        cv2.line(canvas, last_pt, (state.mouse_x, state.mouse_y),
                 COLOR_LINE_PROGRESS, 1, cv2.LINE_AA)

        if len(pts) == 3:
            cv2.line(canvas, (state.mouse_x, state.mouse_y), pts[0],
                     COLOR_LINE_PROGRESS, 1, cv2.LINE_AA)

        cv2.circle(canvas, (state.mouse_x, state.mouse_y),
                   POINT_RADIUS, COLOR_POINT_HOVER, -1)

    draw_help_panel(canvas)
    draw_status_bar(canvas)

    return canvas


def save_slots() -> bool:
    if not state.slots:
        print("  [!] No slots to save.")
        return False

    serializable_slots = []
    for slot in state.slots:
        serializable_slots.append({
            "id": slot["id"],
            "points": [list(p) for p in slot["points"]],
        })

    data = {
        "resolution": list(state.resolution),
        "slots": serializable_slots,
    }

    try:
        with open(SLOTS_FILE, "w") as f:
            json.dump(data, f, indent=2)
        print(f"\n  Saved {len(state.slots)} slot(s) to {SLOTS_FILE}")
        return True
    except Exception as e:
        print(f"\n  Failed to save: {e}")
        return False


def load_existing_slots() -> None:
    if not SLOTS_FILE.exists():
        return

    try:
        with open(SLOTS_FILE, "r") as f:
            data = json.load(f)

        saved_resolution = tuple(data.get("resolution", [0, 0]))
        saved_slots = data.get("slots", [])

        if not saved_slots:
            return

        # Rescale points if resolution differs
        if saved_resolution != state.resolution and saved_resolution[0] > 0:
            scale_x = state.resolution[0] / saved_resolution[0]
            scale_y = state.resolution[1] / saved_resolution[1]

            for slot in saved_slots:
                slot["points"] = [
                    [int(p[0] * scale_x), int(p[1] * scale_y)]
                    for p in slot["points"]
                ]

            print(f"  Rescaled slots from {saved_resolution[0]}x{saved_resolution[1]}"
                  f" -> {state.resolution[0]}x{state.resolution[1]}")

        for slot in saved_slots:
            slot["points"] = [tuple(p) for p in slot["points"]]

        state.slots = saved_slots
        print(f"  Loaded {len(saved_slots)} existing slot(s) from {SLOTS_FILE}")

    except Exception as e:
        print(f"  Could not load existing slots: {e}")


def undo_last_slot() -> None:
    if state.slots:
        removed = state.slots.pop()
        for i, slot in enumerate(state.slots):
            slot["id"] = i + 1
        print(f"  [-] Removed Slot {removed['id']}. {len(state.slots)} slot(s) remaining.")
    else:
        print("  [!] No slots to undo.")


def clear_all_slots() -> None:
    count = len(state.slots)
    state.slots.clear()
    state.current_points.clear()
    print(f"  Cleared {count} slot(s).")


def capture_frame(camera_id: int) -> bool:
    print(f"\n  Opening camera {camera_id}...")
    cap = cv2.VideoCapture(2)

    if not cap.isOpened():
        print(f"  Cannot open camera {camera_id}")
        print("   Check that your webcam is connected and not in use by another app.")
        return False

    ret, frame = cap.read()
    cap.release()

    if not ret or frame is None:
        print("  Failed to capture frame from camera.")
        return False

    state.frame = frame
    h, w = frame.shape[:2]
    state.resolution = (w, h)
    print(f"  Captured frame: {w}x{h}")

    return True


def run_setup(camera_id: int) -> None:
    print("=" * 60)
    print("  Parking Slot Configuration Tool (4-Point Polygon)")
    print("=" * 60)

    if not capture_frame(camera_id):
        sys.exit(1)

    load_existing_slots()

    cv2.namedWindow(WINDOW_NAME, cv2.WINDOW_AUTOSIZE)
    cv2.setMouseCallback(WINDOW_NAME, mouse_callback)

    print()
    print("  Click 4 corner points to define each parking slot.")
    print("  Press S or ENTER to save, Q or ESC to quit.")
    print()

    saved = False

    while True:
        canvas = render_frame()
        cv2.imshow(WINDOW_NAME, canvas)

        key = cv2.waitKey(30) & 0xFF

        if key == ord("q") or key == 27:
            if not saved and state.slots:
                print("\n  You have unsaved slots! Press S to save or Q again to discard.")
                confirm_key = cv2.waitKey(0) & 0xFF
                if confirm_key == ord("q") or confirm_key == 27:
                    print("  Discarded changes.")
                    break
                elif confirm_key == ord("s") or confirm_key == 13:
                    save_slots()
                    break
            else:
                break

        elif key == ord("s") or key == 13:
            if save_slots():
                saved = True

        elif key == ord("z"):
            undo_last_slot()

        elif key == ord("c"):
            clear_all_slots()
            saved = False

    cv2.destroyAllWindows()
    print("\n  Setup complete.\n")


def main():
    parser = argparse.ArgumentParser(
        description="Interactive parking slot configuration tool (4-point polygon)"
    )
    parser.add_argument(
        "--camera",
        type=int,
        default=0,
        help="Camera device ID (default: 0)",
    )
    args = parser.parse_args()

    run_setup(args.camera)


if __name__ == "__main__":
    main()
