"""
ui/visualizer.py — Rendering functions for HUD, slots, detections, and alerts.

Slots are drawn as 4-point polygons (quadrilaterals).
"""

from datetime import datetime
import cv2
import numpy as np

from config import (
    COLOR_EMPTY,
    COLOR_OK,
    COLOR_BAD,
    COLOR_OUTSIDE,
    COLOR_CAR_BOX,
    COLOR_CAR_TEXT,
    COLOR_BANNER_BG,
    COLOR_BANNER_TEXT,
    COLOR_HUD_BG,
    COLOR_HUD_TEXT,
    COLOR_LOG_BG,
    COLOR_LOG_TEXT,
    COLOR_LOG_WARN,
    SCREENSHOTS_DIR,
    STATUS_EMPTY,
    STATUS_OK,
    STATUS_BAD
)
from core.alerts import AlertManager


def draw_car_boxes(canvas: np.ndarray, cars: list[tuple]) -> None:
    for (x1, y1, x2, y2, conf) in cars:
        cv2.rectangle(canvas, (x1, y1), (x2, y2), COLOR_CAR_BOX, 2)

        label = f"Car {conf:.0%}"
        font = cv2.FONT_HERSHEY_SIMPLEX
        (tw, th), _ = cv2.getTextSize(label, font, 0.45, 1)

        cv2.rectangle(canvas, (x1, y1 - th - 8), (x1 + tw + 6, y1), COLOR_CAR_BOX, -1)
        cv2.putText(canvas, label, (x1 + 3, y1 - 4),
                    font, 0.45, (0, 0, 0), 1, cv2.LINE_AA)


def draw_slots(canvas: np.ndarray, slots: list[dict], slot_status: dict,
               alert_mgr: AlertManager) -> None:
    for slot in slots:
        sid = slot["id"]
        pts = np.array(slot["points"], dtype=np.int32)
        status, ioca = slot_status.get(sid, (STATUS_EMPTY, 0.0))

        if status == STATUS_OK:
            color = COLOR_OK
            label = f"Slot {sid}: OK"
        elif status == STATUS_BAD:
            color = COLOR_BAD
            label = f"Slot {sid}: SALAH"
        else:
            color = COLOR_EMPTY
            label = f"Slot {sid}: Kosong"

        # Flash effect for bad slots
        thickness = 2
        if status == STATUS_BAD and alert_mgr.is_flashing(f"slot_{sid}"):
            if alert_mgr.flash_counters.get(f"slot_{sid}", 0) % 2 == 0:
                thickness = 4

                overlay = canvas.copy()
                cv2.fillPoly(overlay, [pts], COLOR_BAD)
                cv2.addWeighted(overlay, 0.25, canvas, 0.75, 0, canvas)

        overlay = canvas.copy()
        fill_alpha = 0.10 if status == STATUS_EMPTY else 0.15
        cv2.fillPoly(overlay, [pts], color)
        cv2.addWeighted(overlay, fill_alpha, canvas, 1 - fill_alpha, 0, canvas)

        cv2.polylines(canvas, [pts], isClosed=True, color=color, thickness=thickness)

        font = cv2.FONT_HERSHEY_SIMPLEX
        (tw, th), _ = cv2.getTextSize(label, font, 0.5, 1)
        cx = int(np.mean(pts[:, 0]))
        cy = int(np.mean(pts[:, 1]))
        lx = cx - tw // 2
        ly = cy + th // 2

        cv2.rectangle(canvas, (lx - 4, ly - th - 4), (lx + tw + 4, ly + 6),
                      (0, 0, 0), -1)
        cv2.putText(canvas, label, (lx, ly), font, 0.5, color, 1, cv2.LINE_AA)


def draw_outside_cars(canvas: np.ndarray, outside_cars: list[tuple],
                      alert_mgr: AlertManager) -> None:
    for (x1, y1, x2, y2, conf) in outside_cars:
        if alert_mgr.is_flashing("outside"):
            overlay = canvas.copy()
            cv2.rectangle(overlay, (x1, y1), (x2, y2), COLOR_OUTSIDE, -1)
            cv2.addWeighted(overlay, 0.3, canvas, 0.7, 0, canvas)

        cv2.rectangle(canvas, (x1, y1), (x2, y2), COLOR_OUTSIDE, 3)

        label = "LUAR AREA"
        font = cv2.FONT_HERSHEY_SIMPLEX
        (tw, th), _ = cv2.getTextSize(label, font, 0.5, 1)
        cv2.rectangle(canvas, (x1, y2 + 2), (x1 + tw + 6, y2 + th + 10),
                      COLOR_OUTSIDE, -1)
        cv2.putText(canvas, label, (x1 + 3, y2 + th + 6),
                    font, 0.5, (255, 255, 255), 1, cv2.LINE_AA)


def draw_alert_banner(canvas: np.ndarray, messages: list[str]) -> None:
    """Draw red warning banner at the top"""
    if not messages:
        return

    h, w = canvas.shape[:2]
    banner_h = 36

    overlay = canvas.copy()
    cv2.rectangle(overlay, (0, 0), (w, banner_h), COLOR_BANNER_BG, -1)
    cv2.addWeighted(overlay, 0.9, canvas, 0.1, 0, canvas)

    font = cv2.FONT_HERSHEY_SIMPLEX
    text = f"  !! PERINGATAN: {messages[0]}"
    if len(messages) > 1:
        text += f"  (+{len(messages) - 1} lainnya)"

    cv2.putText(canvas, text, (8, 25), font, 0.55, COLOR_BANNER_TEXT, 1, cv2.LINE_AA)


def draw_alert_log(canvas: np.ndarray, log_entries: list[str]) -> None:
    if not log_entries:
        return

    h, w = canvas.shape[:2]
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = 0.4
    line_h = 18
    padding = 8
    panel_h = len(log_entries) * line_h + padding * 2
    panel_w = 380
    panel_y = h - panel_h - 10

    overlay = canvas.copy()
    cv2.rectangle(overlay, (8, panel_y), (8 + panel_w, h - 10), COLOR_LOG_BG, -1)
    cv2.addWeighted(overlay, 0.75, canvas, 0.25, 0, canvas)

    for i, entry in enumerate(log_entries):
        y = panel_y + padding + (i + 1) * line_h - 4
        color = COLOR_LOG_WARN if "keluar" in entry.lower() or "luar" in entry.lower() else COLOR_LOG_TEXT
        cv2.putText(canvas, entry, (16, y), font, font_scale, color, 1, cv2.LINE_AA)


def draw_hud(canvas: np.ndarray, fps: float, num_cars: int,
             total_slots: int, ok_slots: int, warn_slots: int) -> None:
    """Draw HUD info panel at the bottom-right."""
    h, w = canvas.shape[:2]
    font = cv2.FONT_HERSHEY_SIMPLEX

    lines = [
        f"FPS   {fps:5.1f}",
        f"Mobil {num_cars:5d}",
        f"Slot  {total_slots:5d}",
        f"OK    {ok_slots:5d}",
        f"WARN  {warn_slots:5d}",
    ]

    line_h = 20
    padding = 8
    panel_w = 130
    panel_h = len(lines) * line_h + padding * 2
    panel_x = w - panel_w - 10
    panel_y = h - panel_h - 10

    overlay = canvas.copy()
    cv2.rectangle(overlay, (panel_x, panel_y), (w - 10, h - 10), COLOR_HUD_BG, -1)
    cv2.addWeighted(overlay, 0.75, canvas, 0.25, 0, canvas)

    # Draw lines
    for i, line in enumerate(lines):
        y = panel_y + padding + (i + 1) * line_h - 4

        if line.startswith("OK"):
            color = COLOR_OK
        elif line.startswith("WARN"):
            color = COLOR_BAD
        else:
            color = COLOR_HUD_TEXT

        cv2.putText(canvas, line, (panel_x + 8, y),
                    font, 0.45, color, 1, cv2.LINE_AA)


def save_screenshot(frame: np.ndarray) -> None:
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"parking_{timestamp}.jpg"
    filepath = SCREENSHOTS_DIR / filename

    cv2.imwrite(str(filepath), frame)
    print(f"  [S] Screenshot saved: {filepath}")
