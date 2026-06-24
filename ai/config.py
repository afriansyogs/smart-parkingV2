""" Configuration parameters, paths, colors, and slot statuses. """

from pathlib import Path

# absolute paths 
BASE_DIR = Path(__file__).parent
MODEL_DIR = BASE_DIR / "model"
MODEL_PATH = MODEL_DIR / "best.pt"
DATASET_DIR = MODEL_DIR / "dataset"
SLOTS_FILE = BASE_DIR / "parking_slots.json"
SCREENSHOTS_DIR = BASE_DIR / "screenshots"


ROBOFLOW_WORKSPACE = "rifat-rachim-khatami-fasha"
ROBOFLOW_PROJECT = "hotwheels-object-detection"
ROBOFLOW_VERSION = 10
MODEL_FORMAT = "yolov8"
BASE_MODEL = "yolov8s.pt"  
DEFAULT_EPOCHS = 150       
DEFAULT_IMGSZ = 640        


CONF_THRESH = 0.70
CAMERA_ID = 2
OVERLAP_THRESH = 0.30       
FULL_IN_THRESH = 0.85
BBOX_BOTTOM_RATIO = 0.30


ALERT_COOLDOWN = 3.0        
FLASH_DURATION = 10         
MAX_LOG_ENTRIES = 5          
FPS_UPDATE_INTERVAL = 15    


COLOR_EMPTY = (0, 220, 255)         
COLOR_OK = (0, 200, 0)              
COLOR_BAD = (0, 0, 255)             
COLOR_OUTSIDE = (0, 0, 255)         
COLOR_CAR_BOX = (255, 180, 0)       
COLOR_CAR_TEXT = (255, 255, 255)    
COLOR_BANNER_BG = (0, 0, 180)       
COLOR_BANNER_TEXT = (255, 255, 255)  
COLOR_HUD_BG = (30, 30, 30)         
COLOR_HUD_TEXT = (220, 220, 220)    
COLOR_LOG_BG = (30, 30, 30)         
COLOR_LOG_TEXT = (200, 200, 200)    
COLOR_LOG_WARN = (0, 100, 255)      


STATUS_EMPTY = "empty"
STATUS_OK = "ok"
STATUS_BAD = "bad"


ALARM_DURATION = 3.0        
ALARM_FREQUENCY = 1000      

STREAM_PORT = 8001