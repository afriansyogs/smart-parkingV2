"""
download_model.py — Download pretrained YOLOv8 model weights from Roboflow.
"""

import argparse
import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from roboflow import Roboflow

from config import (
    ROBOFLOW_WORKSPACE,
    ROBOFLOW_PROJECT,
    ROBOFLOW_VERSION,
    MODEL_DIR,
    MODEL_PATH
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

def main():
    parser = argparse.ArgumentParser(
        description="Download pretrained YOLOv8 model weights from Roboflow"
    )
    parser.add_argument(
        "--api-key",
        type=str,
        default=None,
        help="Roboflow API key (overrides .env file)",
    )
    args = parser.parse_args()

    api_key = get_api_key(args.api_key)

    print("=" * 60)
    print("Downloading Pretrained Model Weights")
    print("=" * 60)
    print(f"Workspace: {ROBOFLOW_WORKSPACE}")
    print(f"Project:   {ROBOFLOW_PROJECT}")
    print(f"Version:   {ROBOFLOW_VERSION}")
    print()

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    try:
        rf = Roboflow(api_key=api_key)
        project = rf.workspace(ROBOFLOW_WORKSPACE).project(ROBOFLOW_PROJECT)
        version = project.version(ROBOFLOW_VERSION)
        
        if version.model is None:
            print(f"Error: Version {ROBOFLOW_VERSION} does not have a deployed model in Roboflow.")
            sys.exit(1)

        print(f"Downloading model weights for version {ROBOFLOW_VERSION}...")

        version.model.download(format="pt", location=str(MODEL_DIR))
        
        downloaded_file = MODEL_DIR / "weights.pt"
        if downloaded_file.exists():
            if MODEL_PATH.exists():
                MODEL_PATH.unlink()
            downloaded_file.rename(MODEL_PATH)
            print()
            print("=" * 60)
            print("Success! Pretrained model weights downloaded.")
            print(f"Saved to: {MODEL_PATH}")
            print("=" * 60)
        else:
            print(f"Error: Weights file was not found at {downloaded_file} after download.")
            sys.exit(1)

    except KeyboardInterrupt:
        print("\n\nInterrupted by user.")
        sys.exit(1)
    except Exception as e:
        print(f"\nFailed to download model weights: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
