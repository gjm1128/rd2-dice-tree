#!/usr/bin/env python3
"""decks.json → decks-data.js 생성 — index.html 재화 분배 마법사가 추천덱 목록을 읽는다.

사용: python3 scripts/build_decks_data.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# 초보 가이드(start.html)의 첫 덱 — 덱 목록에 없어서 여기서 앞에 붙인다
STARTER = ["기어", "톱날", "적응", "소환", "스위치"]


def main():
    data = json.loads((ROOT / "decks.json").read_text(encoding="utf-8"))
    decks = [{"i": i, "role": d.get("role", ""), "name": d.get("name", ""), "dice": d.get("dice", [])}
             for i, d in enumerate(data.get("decks", []))]
    out = {"updated": data.get("updated", ""), "starter": STARTER, "decks": decks}
    (ROOT / "decks-data.js").write_text(
        "// 자동 생성: scripts/build_decks_data.py ← decks.json (직접 편집 금지)\n"
        "window.RD2_DECKS = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8")
    print(f"decks-data.js: {len(decks)} decks + starter")


if __name__ == "__main__":
    main()
