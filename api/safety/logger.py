from __future__ import annotations

import json
import os
from datetime import datetime
from typing import Any, Dict


def safety_event_logger(event: Dict[str, Any]) -> None:
    os.makedirs(os.path.join(os.getcwd(), "logs"), exist_ok=True)
    path = os.path.join(os.getcwd(), "logs", "safety.jsonl")

    payload = {"timestamp": datetime.utcnow().isoformat() + "Z", **event}
    with open(path, "a", encoding="utf-8") as f:
        f.write(json.dumps(payload, ensure_ascii=False) + "\n")