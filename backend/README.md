# 🚀 Smart Parking V2 — Backend Installation Guide

Welcome to the backend setup for **Smart Parking V2** — an IoT, Computer Vision, and Web-based Smart Parking System.

---

# 📦 Prerequisites

Before starting, make sure the following tools are installed on your device:

- Python 3.11+
- pip
- PostgreSQL
- Git
- Virtual Environment (venv)

Check installation:

```bash
python --version
pip --version
git --version
```

---

# 🖥️ Installation

## 🍎 MacOS & 🐧 Linux

```bash
# Clone repository
git clone <url-repository>

# Move to backend folder
cd SmartParkingV2/backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Upgrade pip
pip install --upgrade pip

# Install dependencies
pip install -r requirements.txt

# Copy environment configuration
cp .env.example .env

# Edit .env file and configure your database
open project folder/backend/ and edit .env file

# Run database migration
alembic upgrade head

# Start development server
uvicorn app.main:app --reload
```

---

## 🪟 Windows

```bash
# Clone repository
git clone <url-repository>

# Move to backend folder
cd SmartParkingV2/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Upgrade pip
pip install --upgrade pip

# Install dependencies
pip install -r requirements.txt

# Copy environment configuration
copy .env.example .env

# Edit .env file and configure your database
open project folder/backend/ and edit .env file

# Run database migration
alembic upgrade head

# Start development server
uvicorn app.main:app --reload
```

---

# 🗄️ Database Migration

Run migration to create all tables automatically:

```bash
alembic upgrade head
```

If migration succeeds, your database is ready to use.

---

# 🚀 Run Development Server

Start the backend server:

```bash
uvicorn app.main:app --reload
```

Default server URL:

```txt
http://127.0.0.1:8000
```

Swagger API Documentation:

```txt
http://127.0.0.1:8000/docs
```

ReDoc Documentation:

```txt
http://127.0.0.1:8000/redoc
```