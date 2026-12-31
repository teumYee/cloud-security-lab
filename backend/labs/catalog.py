import json
from pathlib import Path

DATA = json.loads(Path(__file__).with_name("demo_data.json").read_text(encoding="utf-8"))
TEMPLATES = {item["name"]: item for item in DATA["templates"]}
SCENARIOS = {item["id"]: item for item in DATA["scenarios"]}
FINDINGS = DATA["findingsByScenario"]
REGIONS = {"ap-northeast-2", "us-east-1"}
