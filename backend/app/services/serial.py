import asyncio
import json
import logging
import serial
from concurrent.futures import ThreadPoolExecutor
from app.core.config import settings

logger = logging.getLogger(__name__)

state = {
    "hardware_connected": False,
    "latest_available_slots": {1, 2, 3}
}

on_data_received_cb = None
on_button_pressed_cb = None

def _trigger_callback():
    if on_data_received_cb:
        try:
            loop = asyncio.get_running_loop()
            if asyncio.iscoroutinefunction(on_data_received_cb):
                loop.create_task(on_data_received_cb())
            else:
                on_data_received_cb()
        except Exception as e:
            logger.error(f"Error in serial callback trigger: {e}")

# Background execution variables
_executor = ThreadPoolExecutor(max_workers=1)
_should_run = True
_listener_task = None
_ser = None

def _read_serial_line(ser: serial.Serial) -> bytes:
    try:
        return ser.readline()
    except Exception as e:
        logger.error(f"Read error: {e}")
        raise

async def start_serial_listener():
    """Asynchronous background loop to manage serial port connection and parsing."""
    global _should_run
    
    port = settings.SERIAL_PORT
    baudrate = settings.SERIAL_BAUDRATE
    logger.info(f"Initiating serial listener on port: {port} (Baudrate: {baudrate})")
    print(f"[SERIAL LOOP] Starting on port {port} at {baudrate}", flush=True)
    
    loop = asyncio.get_running_loop()
    
    while _should_run:
        ser = None
        global _ser
        _ser = None
        try:
            # Avoid blocking the event loop
            def open_serial():
                return serial.Serial(port=port, baudrate=baudrate, timeout=1.0)
                
            print(f"[SERIAL LOOP] Attempting to open {port}...", flush=True)
            ser = await loop.run_in_executor(_executor, open_serial)
            _ser = ser
            state["hardware_connected"] = True
            _trigger_callback()
            logger.info(f"Connected to USB serial port: {port}")
            print(f"[SERIAL LOOP] Successfully connected to {port}", flush=True)
            
            while _should_run and ser.is_open:
                # Read serial data without blocking the event loop
                line = await loop.run_in_executor(_executor, _read_serial_line, ser)
                if not line:
                    continue
                
                decoded_line = line.decode("utf-8", errors="ignore").strip()
                if not decoded_line:
                    continue
                
                logger.debug(f"Serial Input: {decoded_line}")
                print(f"[SERIAL LOOP] Raw input: {decoded_line}", flush=True)
                
                # Available slots payload: [1,3] or []
                if decoded_line.startswith("[") and decoded_line.endswith("]"):
                    try:
                        slots = json.loads(decoded_line)
                        if isinstance(slots, list):
                            state["latest_available_slots"] = {int(x) for x in slots}
                            _trigger_callback()
                            logger.info(f"Updated available slots from serial: {state['latest_available_slots']}")
                            print(f"[SERIAL LOOP] Updated available slots: {state['latest_available_slots']}", flush=True)
                    except Exception as e:
                        logger.error(f"Failed to parse serial slot array '{decoded_line}': {e}")
                
                # Handle button events
                elif decoded_line.startswith("{") and decoded_line.endswith("}"):
                    try:
                        data = json.loads(decoded_line)
                        if data.get("button") == 1:
                            logger.info("Serial button press event detected")
                            if on_button_pressed_cb:
                                try:
                                    if asyncio.iscoroutinefunction(on_button_pressed_cb):
                                        loop.create_task(on_button_pressed_cb())
                                    else:
                                        on_button_pressed_cb()
                                except Exception as cb_err:
                                    logger.error(f"Error in serial button press callback: {cb_err}")
                    except Exception as e:
                        logger.error(f"Failed to parse serial JSON data '{decoded_line}': {e}")
                        
        except (serial.SerialException, OSError) as e:
            state["hardware_connected"] = False
            _trigger_callback()
            logger.error(f"Serial hardware interface error on {port}: {e}")
            print(f"[SERIAL LOOP] Serial interface error on {port}: {e}", flush=True)
            if ser and ser.is_open:
                try:
                    ser.close()
                except Exception:
                    pass
            await asyncio.sleep(5)
            
        except Exception as e:
            state["hardware_connected"] = False
            _trigger_callback()
            logger.error(f"Unexpected serial service exception: {e}")
            print(f"[SERIAL LOOP] Unexpected exception: {e}", flush=True)
            if ser and ser.is_open:
                try:
                    ser.close()
                except Exception:
                    pass
            await asyncio.sleep(5)

async def send_serial_data(data: str):
    global _ser
    if _ser and _ser.is_open:
        def write_data():
            try:
                _ser.write(data.encode('utf-8'))
                _ser.flush()
                logger.info(f"Successfully sent data to serial: {data.strip()}")
            except Exception as e:
                logger.error(f"Failed to write to serial: {e}")
                
        loop = asyncio.get_running_loop()
        await loop.run_in_executor(_executor, write_data)
    else:
        logger.warning(f"Serial port is not connected or open. Cannot send: {data.strip()}")

async def stop_serial_listener():
    global _should_run
    global _ser
    logger.info("Stopping serial listener...")
    _should_run = False
    _ser = None
