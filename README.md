# 🚗 Smart Parking V2 — End-to-End Installation & Run Guide

Welcome to the **Smart Parking V2** system! This project is a multi-component smart parking solution combining **Internet of Things (IoT)**, **Computer Vision (AI)**, a **FastAPI Web Backend**, and a **Next.js Frontend Web Dashboard**.

---

## 🏗️ System Architecture & Data Flow

1. **IoT Firmware (ESP32)**: Manages entrance/exit servo gates, physical gate buttons, LCD status monitors, infrared slot sensors, and the alarm buzzer. Communicates bidirectionally via USB Serial with the backend.
2. **Backend API (FastAPI)**: Maintains database records, issues parking passes, tracks slot assignments, and streams WebSocket status updates. Listens to the Serial port to register hardware events and sends commands back to the hardware.
3. **AI Camera Module (YOLOv8 & OpenCV)**: Monitors parking spaces using a webcam. Checks if vehicles are parked correctly inside dynamically defined parking slot polygons (IoCA logic). If a vehicle is parked incorrectly for $\geq 0.5$ seconds, it plays an alarm sound (a pulsing tone) directly on the **laptop speaker for 3 seconds** using a non-blocking background thread. Hosts an MJPEG video feed on port `8001`.
4. **Web Client (Next.js)**: Displays live slot counters, transaction logs, digital entry ticket dispensers, and a live AI camera stream viewport.

---

## 🛠️ Prerequisites

Make sure the following tools are installed on your workstation:
- **Node.js 18+** & **npm** (for the frontend client)
- **Python 3.11+** & **pip** (for backend & AI camera)
- **PostgreSQL** (running locally on port `5432`)
- **Arduino IDE** (for flashing ESP32 firmware)
- **USB Webcam** (for YOLO object detection)

---

## Step-by-Step Setup & Run Instructions

### Step 1: Flash the IoT Device (ESP32)
1. Open **Arduino IDE**.
2. Go to **Sketch** -> **Include Library** -> **Manage Libraries...** and install:
   - `ESP32Servo`
   - `LiquidCrystal_I2C`
3. Connect your ESP32 board to your computer using a micro-USB/USB-C cable.
4. Open the firmware source file
5. Select your ESP32 board and the matching COM/TTY port under **Tools**.
6. Click **Upload** to flash the code.
7. Note down the device port (e.g., `/dev/ttyUSB0` on Linux, `/dev/tty.usbserial` on macOS, or `COM3` on Windows).

### Step 2: Run the FastAPI Backend
1. Open a new terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   - **Linux/macOS**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
   - **Windows**:
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```
3. Install python dependencies:
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```
4. Copy the environment variables template:
   ```bash
   cp .env.example .env
   ```
5. Edit the newly created `.env` file to configure your credentials:
6. Apply database migrations to create tables automatically:
   ```bash
   alembic upgrade head
   ```
7. Start the FastAPI development backend:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   *The Swagger API documentation will be available at `http://localhost:8000/docs`.*

### Step 3: Run the AI Camera Detection Module
1. Open a new terminal and navigate to the AI module folder:
   ```bash
   cd ai
   ```
2. Create and activate a Python virtual environment:
   - **Linux/macOS**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
   - **Windows**:
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Setup environment file:
   ```bash
   cp .env.example .env
   ```
   *Open `.env` and fill in your Roboflow API Key.*
5. Download the pretrained object detection model weights:
   ```bash
   python download_model.py
   ```
6. Calibrate the parking slot polygon positions:
   ```bash
   python tools/setup_slots.py --camera 0
   ```
   *This opens a GUI window showing your webcam stream. Define each parking slot by clicking its four corners in sequence. Press `Enter` or `S` to save configurations to `parking_slots.json`, and `Q` to close calibration.*
7. Start the AI detector:
   - **Headless Mode** (serves MJPEG stream to Next.js dashboard):
     ```bash
     python main.py --headless --camera 0
     ```
   - **Local Window Mode** (shows local camera feed window):
     ```bash
     python main.py --camera 0
     ```
   *The stream will be served live on `http://localhost:8001/video_feed`.*

### Step 5: Run the Next.js Frontend
1. Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js dev server:
   ```bash
   npm run dev
   ```
4. Open your web browser and navigate to:
   ```txt
   http://localhost:3000
   ```
5. Click **Scan Ticket** in the navigation bar to access the live dashboard containing the AI video stream viewport alongside the ticket gate controls.

---

## 🔬 Verifying Alarm Functionality
To test that incorrect parking correctly triggers the laptop speaker alarm:
1. Keep the AI camera module running.
2. Obstruct one of the defined slot polygons with a toy car or object halfway inside its borders.
3. The AI script detects that the vehicle is parked incorrectly (`STATUS_BAD`).
4. If it stays in this state for continuous **0.5 seconds**, the script plays a pulsing alarm sound directly on the **laptop speaker** for exactly **3 seconds**.
5. No backend/IoT API calls or buzzer triggers are issued.