import torch
from pathlib import Path
from ultralytics import YOLO

BASE_DIR = Path(__file__).parent
DATA_YAML = BASE_DIR / "dataset" / "Find-car-and-hotwheeals-car-3" / "data.yaml"

if torch.cuda.is_available():
    DEVICE = 0 
    print(f"[INFO] Using GPU: {torch.cuda.get_device_name(0)}")
else:
    DEVICE = "cpu"
    print("[INFO] CUDA not available, using CPU")

model = YOLO("yolov8s.pt")

print(f"[INFO] Dataset config: {DATA_YAML}")
print(f"[INFO] Output directory: model/train_combined/")
print()

results = model.train(
    data=str(DATA_YAML),
    epochs=150,
    imgsz=640,
    device=DEVICE,
    project=str(BASE_DIR / "model"),
    name="train_combined",      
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
