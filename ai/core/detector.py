"""
core/detector.py — Functions for loading the YOLO model and detecting cars.
"""

import sys
import numpy as np
import torch
from ultralytics import YOLO
from config import MODEL_PATH

def load_model():
    if not MODEL_PATH.exists():
        print(f"  Model not found: {MODEL_PATH}")
        print("   Run 'python download_model.py' first to download/train the model.")
        sys.exit(1)

    model = YOLO(str(MODEL_PATH))

    if torch.cuda.is_available():
        device = "cuda:0"
        gpu_name = torch.cuda.get_device_name(0)
        print(f"  Device: GPU ({gpu_name})")
    else:
        device = "cpu"
        print("  Device: CPU")

    model.to(device)
    print(f"  Model loaded: {MODEL_PATH.name}")
    return model


def detect_cars(model, frame: np.ndarray, conf: float) -> list[tuple]:
    results = model(frame, conf=conf, verbose=False)

    cars = []
    for result in results:
        for box in result.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            confidence = float(box.conf[0])
            cars.append((x1, y1, x2, y2, confidence))

    return cars
