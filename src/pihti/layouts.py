"""The installed vacuum layout is one recorded annotation in Vacuum history."""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

from pihti.plumbing import load_plumbing


LAYOUT_CONTROL = "mizuno-station"


def layout_name(state: dict) -> str:
    return "mizuno" if state.get(LAYOUT_CONTROL) in ("active", True) else "standard"


class VacuumLayouts:
    def __init__(self, static: Path, controls: list):
        standard = load_plumbing(static)
        addition = json.loads((static / "mizuno" / "station.json").read_text(encoding="utf-8"))
        mizuno = deepcopy(standard)
        mizuno["layout"] = "mizuno"
        for volume, elements in addition["extend"].items():
            mizuno["volumes"][volume]["elements"].extend(elements)
        mizuno["volumes"].update(addition["volumes"])
        for field in ("valves", "pumps", "gauges"):
            mizuno[field].extend(addition[field])
        state = addition["state"]
        hv_end = next(i for i, role in enumerate(mizuno["states"]) if role["id"] == "downstream-high-vacuum")
        mizuno["states"].insert(hv_end + 1, state)
        mizuno["dark_theme"]["states"][state["id"]] = addition["dark_color"]
        mizuno["dark_theme"]["surfaces"].update(addition["dark_surfaces"])
        self.maps = {"standard": standard, "mizuno": mizuno}
        self.controls = {"standard": controls, "mizuno": controls + addition["controls"]}
        self.extra_names = {item["id"]: item["label"] for item in addition["controls"]}
        self.extra_names[LAYOUT_CONTROL] = "Mizuno three-vessel layout"
        self.ids = {key: {item["id"] for item in items} for key, items in self.controls.items()}

    def map_for(self, state: dict) -> dict:
        return self.maps[layout_name(state)]
