#!/usr/bin/env python3
"""
Download Hotwheels dataset from Roboflow and train YOLOv8 model.

Usage:
    python download_model.py                  # Uses API key from .env
    python download_model.py --api-key KEY    # Uses provided API key directly
    python download_model.py --epochs 30      # Custom number of training epochs
    python download_model.py --validate-only  # Only validate existing model
"""

import argparse
import os
import sys
import shutil
from pathlib import Path

from dotenv import load_dotenv

from config import (
    ROBOFLOW_WORKSPACE,
    ROBOFLOW_PROJECT,
    ROBOFLOW_VERSION,
    MODEL_FORMAT,
    BASE_MODEL,
    DEFAULT_EPOCHS,
    DEFAULT_IMGSZ,
    MODEL_DIR,
    MODEL_PATH,
    DATASET_DIR
)


def get_api_key(cli_key: str | None = None) -> str:
    if cli_key:
        return cli_key

    env_path = Path(__file__).parent / ".env"
    load_dotenv(env_path)
    api_key = os.getenv("ROBOFLOW_API_KEY")

    if api_key and api_key != "your_roboflow_api_key_here":
        return api_key

    print("=" * 60)
    print("  ERROR: Roboflow API key not found!")
    print("=" * 60)
    print()
    print("  Please provide your API key using one of these methods:")
    print()
    print("  1. Edit the .env file:")
    print(f"     File: {env_path}")
    print("     Set:  ROBOFLOW_API_KEY=your_actual_key_here")
    print()
    print("  2. Pass via command line:")
    print("     python download_model.py --api-key YOUR_KEY")
    print()
    print("  Get your API key at: https://app.roboflow.com/settings/api")
    print("=" * 60)
    sys.exit(1)


def download_dataset(api_key: str) -> Path:
    print()
    print(f"Workspace: {ROBOFLOW_WORKSPACE}")
    print(f"Project: {ROBOFLOW_PROJECT}")
    print(f"Version: {ROBOFLOW_VERSION}")
    print(f"Format: {MODEL_FORMAT}")
    print()
    print("Connecting to Roboflow...")

    from roboflow import Roboflow

    rf = Roboflow(api_key=api_key)
    print("Connected to Roboflow")

    project = rf.workspace(ROBOFLOW_WORKSPACE).project(ROBOFLOW_PROJECT)
    print(f"Found project: {ROBOFLOW_PROJECT}")

    version = project.version(ROBOFLOW_VERSION)
    print(f"Found version: {ROBOFLOW_VERSION}")

    print()
    print("  Downloading dataset (this may take a moment)...")
    dataset = version.download(MODEL_FORMAT, location=str(DATASET_DIR))
    print("Dataset downloaded")

    yaml_path = DATASET_DIR / "data.yaml"
    if not yaml_path.exists():
        for f in DATASET_DIR.rglob("data.yaml"):
            yaml_path = f
            break

    if not yaml_path.exists():
        print("data.yaml not found in dataset!")
        sys.exit(1)

    print(f"Dataset config: {yaml_path}")
    return yaml_path


def train_model(data_yaml: Path, epochs: int, imgsz: int) -> None:
    import torch
    from ultralytics import YOLO

    print()
    print("─" * 60)
    print("  TRAINING YOLOv8 MODEL")
    print("─" * 60)
    print()

    if torch.cuda.is_available():
        device = "0"
        gpu_name = torch.cuda.get_device_name(0)
        print(f"Device: GPU ({gpu_name})")
    else:
        device = "cpu"
        print("Device: CPU")

    print(f"Base model: {BASE_MODEL}")
    print(f"Epochs: {epochs}")
    print(f"Image size: {imgsz}")
    print(f"Dataset: {data_yaml}")
    print()
    print("Training started... (this may take a while)")
    print()

    model = YOLO(BASE_MODEL)

    results = model.train(
        data=str(data_yaml),
        epochs=epochs,
        imgsz=imgsz,
        device=device,
        project=str(MODEL_DIR),
        name="train",
        exist_ok=True,
        verbose=True,
        patience=50,
        batch=16,
        val=True,
        save=True,
        save_period=-1,
        optimizer="AdamW",
        lr0=0.001,
        lrf=0.01,
        weight_decay=0.0005,
        warmup_epochs=3.0,
        cos_lr=True,
        label_smoothing=0.0,
        dropout=0.0,
        mosaic=1.0,
        close_mosaic=15,
        degrees=5.0,
        translate=0.1,
        scale=0.4,
        shear=0.0,
        perspective=0.0,
        flipud=0.0,
        fliplr=0.5,
        hsv_h=0.015,
        hsv_s=0.7,
        hsv_v=0.4,
        mixup=0.0,
        copy_paste=0.0,
        rect=False,
        multi_scale=False,
    )

    train_best = MODEL_DIR / "train" / "weights" / "best.pt"

    if not train_best.exists():
        print("Training completed but best.pt not found!")
        print("Checking alternative locations...")
        for f in MODEL_DIR.rglob("best.pt"):
            train_best = f
            print(f"Found: {f}")
            break

    if not train_best.exists():
        print("Could not find trained model weights!")
        sys.exit(1)

    shutil.copy2(str(train_best), str(MODEL_PATH))
    print()
    print(f"Trained model saved to: {MODEL_PATH}")

    # Clean up training artifacts
    train_dir = MODEL_DIR / "train"
    if train_dir.exists():
        for item in train_dir.iterdir():
            if item.name != "weights":
                if item.is_dir():
                    shutil.rmtree(item, ignore_errors=True)
                else:
                    item.unlink(missing_ok=True)


def validate_model() -> None:
    print()
    print("Validating model...")

    if not MODEL_PATH.exists():
        print("Model file not found!")
        sys.exit(1)

    size_bytes = MODEL_PATH.stat().st_size
    size_mb = size_bytes / (1024 * 1024)

    if size_bytes < 1024:
        print(f"Model file is too small ({size_bytes} bytes). Likely corrupted.")
        sys.exit(1)

    print(f"File size: {size_mb:.1f} MB")

    try:
        from ultralytics import YOLO

        model = YOLO(str(MODEL_PATH))
        print(f"Model loaded successfully with ultralytics")

        metrics_path = MODEL_DIR / "train" / "results.csv"
        if metrics_path.exists():
            import csv
            with open(metrics_path) as f:
                rows = list(csv.DictReader(f))
            if rows:
                last = rows[-1]
                map50 = last.get("metrics/mAP50(B)", "N/A")
                map50_95 = last.get("metrics/mAP50-95(B)", "N/A")
                precision = last.get("metrics/precision(B)", "N/A")
                recall = last.get("metrics/recall(B)", "N/A")
                print()
                print(f"Final mAP50:     {map50}")
                print(f"Final mAP50-95:  {map50_95}")
                print(f"Final Precision: {precision}")
                print(f"Final Recall:    {recall}")
    except Exception as e:
        print(f"Could not validate with ultralytics: {e}")
        print("The file exists but may not be a valid YOLO model.")

    print()
    print("=" * 60)
    print("Model is ready!")
    print(f"Path: {MODEL_PATH}")
    print("=" * 60)


def main():
    parser = argparse.ArgumentParser(
        description="Download Hotwheels dataset from Roboflow and train YOLOv8 model"
    )
    parser.add_argument(
        "--api-key",
        type=str,
        default=None,
        help="Roboflow API key (overrides .env file)",
    )
    parser.add_argument(
        "--epochs",
        type=int,
        default=DEFAULT_EPOCHS,
        help=f"Number of training epochs (default: {DEFAULT_EPOCHS})",
    )
    parser.add_argument(
        "--imgsz",
        type=int,
        default=DEFAULT_IMGSZ,
        help=f"Training image size (default: {DEFAULT_IMGSZ})",
    )
    parser.add_argument(
        "--validate-only",
        action="store_true",
        help="Only validate existing model without downloading/training",
    )
    args = parser.parse_args()

    if args.validate_only:
        validate_model()
        return

    print("=" * 60)
    print("Hotwheels Object Detection — Model Setup")
    print("=" * 60)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    if MODEL_PATH.exists():
        size_mb = MODEL_PATH.stat().st_size / (1024 * 1024)
        print(f"Model already exists: {MODEL_PATH}")
        print(f"Size: {size_mb:.1f} MB")
        print()
        response = input("Retrain? (y/N): ").strip().lower()
        if response != "y":
            print("Using existing model.")
            validate_model()
            return

    api_key = get_api_key(args.api_key)

    try:
        data_yaml = download_dataset(api_key)
        train_model(data_yaml, args.epochs, args.imgsz)
        validate_model()

        print("\n Cleaning up dataset files...")
        if DATASET_DIR.exists():
            shutil.rmtree(DATASET_DIR, ignore_errors=True)
            print("Dataset cleaned up")

    except KeyboardInterrupt:
        print("\n\n Interrupted by user.")
        sys.exit(1)
    except Exception as e:
        print(f"\nFailed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
