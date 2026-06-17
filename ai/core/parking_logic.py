"""
core/parking_logic.py — Core parking slot geometry and status evaluation.

Slots are defined as 4-point polygons (quadrilaterals).
"""

import json
import cv2
import numpy as np
from config import (
    SLOTS_FILE,
    OVERLAP_THRESH,
    FULL_IN_THRESH,
    BBOX_BOTTOM_RATIO,
    STATUS_EMPTY,
    STATUS_OK,
    STATUS_BAD
)


def load_slots(frame_w: int, frame_h: int) -> list[dict]:
    if not SLOTS_FILE.exists():
        print(f"  No slot config found: {SLOTS_FILE}")
        print("   Run 'python tools/setup_slots.py' to configure slots.")
        return []

    with open(SLOTS_FILE, "r") as f:
        data = json.load(f)

    saved_res = data.get("resolution", [0, 0])
    slots = data.get("slots", [])

    if not slots:
        print("  Slot config is empty.")
        return []

    # Rescale polygon points
    if saved_res[0] > 0 and (saved_res[0] != frame_w or saved_res[1] != frame_h):
        scale_x = frame_w / saved_res[0]
        scale_y = frame_h / saved_res[1]
        for slot in slots:
            slot["points"] = [
                [int(p[0] * scale_x), int(p[1] * scale_y)]
                for p in slot["points"]
            ]
        print(f"  Rescaled slots: {saved_res[0]}x{saved_res[1]} -> {frame_w}x{frame_h}")

    print(f"  Loaded {len(slots)} parking slot(s)")
    return slots


def _polygon_from_points(points: list) -> np.ndarray:
    return np.array(points, dtype=np.float32).reshape(-1, 2)


def _box_to_polygon(car_box: tuple) -> np.ndarray:
    x1, y1, x2, y2 = car_box
    height = y2 - y1
    cropped_y1 = y2 - int(height * BBOX_BOTTOM_RATIO)
    return np.array([
        [x1, cropped_y1],
        [x2, cropped_y1],
        [x2, y2],
        [x1, y2]
    ], dtype=np.float32)


def compute_ioca(car_box: tuple, slot: dict) -> float:
    """Compute IoCA as intersection area divided by car area."""
    car_poly = _box_to_polygon(car_box)
    slot_poly = _polygon_from_points(slot["points"])

    car_area = cv2.contourArea(car_poly)
    if car_area <= 0:
        return 0.0

    # Ensure valid convex polygons for intersectConvexConvex.
    car_hull = cv2.convexHull(car_poly)
    slot_hull = cv2.convexHull(slot_poly)

    ret, intersection_region = cv2.intersectConvexConvex(car_hull, slot_hull)

    if ret <= 0:
        return 0.0

    return ret / car_area


def evaluate_slots(cars: list[tuple], slots: list[dict]) -> tuple[dict, list[tuple]]:
    slot_status = {}
    car_assigned = set()

    for slot in slots:
        best_ioca = 0.0
        best_car_idx = -1

        for i, car_box in enumerate(cars):
            ioca = compute_ioca(car_box, slot)
            if ioca > best_ioca:
                best_ioca = ioca
                best_car_idx = i

        if best_ioca < OVERLAP_THRESH:
            slot_status[slot["id"]] = (STATUS_EMPTY, 0.0)
        elif best_ioca >= FULL_IN_THRESH:
            slot_status[slot["id"]] = (STATUS_OK, best_ioca)
            if best_car_idx >= 0:
                car_assigned.add(best_car_idx)
        else:
            slot_status[slot["id"]] = (STATUS_BAD, best_ioca)
            if best_car_idx >= 0:
                car_assigned.add(best_car_idx)

    # Find cars not assigned to any slot
    outside_cars = []
    for i, car_box in enumerate(cars):
        if i not in car_assigned:
            has_overlap = False
            for slot in slots:
                if compute_ioca(car_box, slot) >= OVERLAP_THRESH:
                    has_overlap = True
                    break
            if not has_overlap:
                outside_cars.append(car_box)

    return slot_status, outside_cars
