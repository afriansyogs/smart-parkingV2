"""
core/alerts.py — Manages alert cooldowns, flash effects, and log entries.
"""

import time
from datetime import datetime
from config import ALERT_COOLDOWN, MAX_LOG_ENTRIES, FLASH_DURATION

class AlertManager:
    def __init__(self, cooldown: float = ALERT_COOLDOWN, max_log: int = MAX_LOG_ENTRIES):
        self.cooldown = cooldown
        self.max_log = max_log
        self.last_alert_time: dict[str, float] = {} 
        self.flash_counters: dict[str, int] = {}      
        self.log_entries: list[str] = []

    def can_alert(self, key: str) -> bool:
        now = time.time()
        last = self.last_alert_time.get(key, 0)
        return (now - last) >= self.cooldown

    def trigger_alert(self, key: str, message: str) -> None:
        now = time.time()
        self.last_alert_time[key] = now
        self.flash_counters[key] = FLASH_DURATION

        timestamp = datetime.now().strftime("%H:%M:%S")
        entry = f"[{timestamp}] {message}"
        self.log_entries.append(entry)

        # Keep only recent entries
        if len(self.log_entries) > self.max_log:
            self.log_entries = self.log_entries[-self.max_log:]

        print(f"  {entry}")

    def tick_flash(self) -> None:
        """Decrease all flash counters by 1 each frame."""
        for key in list(self.flash_counters.keys()):
            self.flash_counters[key] -= 1
            if self.flash_counters[key] <= 0:
                del self.flash_counters[key]

    def is_flashing(self, key: str) -> bool:
        return self.flash_counters.get(key, 0) > 0

    def clear(self) -> None:
        self.last_alert_time.clear()
        self.flash_counters.clear()
        self.log_entries.clear()
        print("  [R] Alert log cleared.")
