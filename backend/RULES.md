# System Context & Core Tech Stack Matrix
- Language: Python 3.11+ (Latest Stable)
- Web Framework: FastAPI (Asynchronous execution model)
- Database: PostgreSQL (Relational Database)
- Database Driver: asyncpg (Asynchronous PostgreSQL driver)
- ORM: SQLAlchemy 2.0+ (Using modern Mapped and mapped_column declarations)
- Database Migrations: Alembic (Configured for Async running mode)
- Hardware Interface: pyserial (Executed within non-blocking asyncio background tasks)
- Configuration: python-dotenv (For strict environment isolation)

---

# Strict Development & Architecture Rules

### 1. High Security & Zero Hardcoding
- NEVER hardcode any sensitive values, database credentials, encryption algorithms, API keys, secrets, or ports inside the source code.
- All configuration variables must be fetched dynamically using `os.getenv` via a centralized configuration file located at `app/core/config.py`.
- Implement a **Fail-Fast Guardrail**: During the application startup lifecycle, the system MUST perform strict environment validation. If any critical environment variable (e.g., `DATABASE_URL`, `SECRET_KEY`, `PORT`) is missing or null, raise an explicit `ValueError` stating the exact missing variables and terminate the process instantly.

### 2. Mandatory & Detailed API Documentation (OpenAPI/Swagger)
- Whenever creating, modifying, or adding API endpoints (HTTP or WebSockets), you MUST completely generate the corresponding API documentation structures.
- Use explicit Pydantic schemas (v2+) for all Request Bodies, Response Models, and Query Parameters. Ensure each field has descriptive types and validation constraints.
- Provide clear FastAPI docstrings, `summary`, `description`, and explicit HTTP status codes (`status_code=status.HTTP_201_CREATED`, etc.) for every router function so that the built-in `/docs` Swagger UI is completely documented without any placeholders.

### 3. Anti-Crash Hardware Resiliency (Wired USB Connection)
- The ESP32 microcontroller is wired directly to the host machine via a USB/Serial cable.
- All serial communications (`pyserial`) and image capture loops (`opencv-python`) MUST run asynchronously using `asyncio.create_task` or dedicated background worker loops.
- You must prevent any I/O blocking. If the USB cable is disconnected, unplugged, or unavailable, catch the `serial.SerialException` gracefully. 
- Under NO circumstance should a hardware disconnection cause the FastAPI web server to crash or stop serving HTTP/WebSocket requests. The system must degrade gracefully, update a global health state variable (`hardware_connected = False`), log the error in plain text, and attempt reconnection periodically.

---

# Database & ERD Mapping Specifications

### Table: `users`
- `id`: String, Primary Key.
- `username`: String(255), Non-nullable.
- `email`: String, Unique, Non-nullable.
- `password`: String(64), Non-nullable (Stores hashed secrets).
- `role`: Enum ('admin', 'staff'), Non-nullable.
- `created_at`: DateTime, defaults to UTC now.
- `updated_at`: DateTime, defaults to UTC now, updates on row modification.
- Relationships: One-to-Many relationship with `tickets` table (`back_populates="user"`).

### Table: `tickets`
- `id`: String, Primary Key.
- `user_id`: String, ForeignKey to `users.id`, Nullable (Satisfies the 0..1 to * optional relationship for anonymous/guest tickets).
- `slot_parking`: Integer, Non-nullable.
- `entry_time`: DateTime, Non-nullable.
- `exit_time`: DateTime, Nullable.
- `duration_parking`: Numeric/Decimal, Nullable.
- `price`: Integer, Nullable.
- `status`: Enum ('PENDING', 'PAID'), Defaults to 'PENDING', Non-nullable.
- `created_at`: DateTime, defaults to UTC now.
- `updated_at`: DateTime, defaults to UTC now, updates on row modification.
- Relationships: Many-to-One relationship back to `users` table (`back_populates="tickets"`).

---

# Rigid Directory Structure
All newly generated files, modules, or routers must be placed exactly according to this architectural hierarchy:

```text
backend/
├── alembic.ini                 # Main migration configuration file
├── alembic/                    # Migration environment and version scripts
├── app/                        # Main Application Package
│   ├── __init__.py
│   ├── main.py                 # Core entrypoint, CORS setup, and lifecycles
│   ├── core/
│   │   └── config.py           # Environment variable validation engine
│   ├── db/
│   │   ├── base.py             # Global model metadata collection point
│   │   └── session.py          # Async engine and session maker definitions
│   ├── models/
│   │   └── parking.py          # SQLAlchemy 2.0 Database Models
│   ├── services/
│   │   ├── cv_service.py       # YOLO Inference and Polygon logic
│   │   └── serial.py           # Non-blocking USB/Serial driver loop
│   └── api/
│       ├── deps.py             # API Dependencies and Guards
│       └── v1/                 # API Version 1
│           ├── router.py       # Central router registry for all API endpoints
│           └── endpoints/      # API Endpoints
│               ├── auth.py     # Authentication endpoints
│               ├── ticket.py   # Ticket endpoints
│               └── user.py     # User endpoints
│           
├── .env                        # Local git-ignored variables
├── .gitignore
└── requirements.txt