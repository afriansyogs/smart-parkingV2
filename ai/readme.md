RUN Project

# setup environment
source venv/bin/activate

python download_model.py

# Setup Slot Parkir
python tools/setup_slots.py

# Run System
python main.py
python main.py --show-fps
python main.py --conf 0.5
