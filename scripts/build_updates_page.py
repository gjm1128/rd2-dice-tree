#!/usr/bin/env python3
"""data-src/changelog.json → 업데이트 기록 페이지(updates.html) 생성.

rd2-lab의 changelog.json(버전별 데이터 변화 기록)을 읽어 한국어 요약과 함께
버전 타임라인을 만든다. 새 버전이 올라오면 changelog.json을 갱신하고 다시 실행:

    python3 scripts/build_updates_page.py

changelog.json이 없으면 rd2-lab에서 받아 온다.
"""
import html
import json
import sys
import urllib.request
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402

SITE = B.SITE
SRC = ROOT / "data-src" / "changelog.json"
SRC_URL = "https://rd2-lab.com/data/changelog.json"

# 버전별 한국어 한 줄 요약 (rd2-lab changelog의 notes_zh를 옮겨 정리)
SUMMARIES = {
    "0.0.5": "사전예약 버전.",
    "1.0.0": "정식 출시.",
    "1.0.1": "긴급 수정(핫픽스). 세부 내용은 비공개.",
    "1.0.2": "서버 안정화·버그 수정, 다이스트리 노드 5개 가격 조정.",
    "1.0.3": "협동·아레나 개선, 신고·프레임 설정 추가, 주사위 밸런스 조정.",
    "1.1.0": "어려움 협동·균열 상점 추가, 불 → 태양 초월 주사위와 14일 임무. 노드 241개.",
    "1.1.1": "전술 모드에 '광폭화'·사후 스킬 어픽스 추가, 일부를 Final 단계로 이동.",
    "1.1.2": "기어 초월 각성 추가, 전 주사위 밸런스 조정. 노드 243개.",
    "1.1.3": "데이터 변화 없음(클라이언트 스냅샷).",
    "1.1.4": "초월 주사위 '극한'과 전용 룬 '극한 강화' 추가(노드 3505·3605). 어려움 협동 1라운드에 보스 균열 상점 전술 6종·보스 강화.",
    "1.1.5": "4개 언어 문구와 아레나 적용 범위 수정 중심.",
    "1.1.6": "노드 254개로 확장(왜곡 주사위·전용 룬 3종, 스킬 파워 패시브 등). 어려움 협동·대전 몬스터 체력 성장 조정.",
    "1.2.0": "신기·각성의 항아리 시스템 추가. 협동 일반·어려움에서 전술 '포커 타임' 제거.",
    "1.2.1": "연금 초월 '무한 연성'과 룬 '연성 강화' 추가(노드 3507·3607). 연금·태양 수치 조정.",
    "1.2.2": "초월 버튼·주사위 표시 수정. 트리·밸런스 변화 없음.",
    "1.2.3": "버그 수정·안정성 개선.",
    "1.2.4": "공포 초월 '대공황'(5502)과 룬 '공황 심화'(5602) 추가. 협동 '지옥(Beta)' 난이도와 지옥 보스 13종, 지옥 상점 42종·아레나 상점 67종. '몬스터 폭주'·'포커 타임' 비활성화. 노드 258개.",
}


def load_changelog():
    if not SRC.exists():
        SRC.parent.mkdir(exist_ok=True)
        req = urllib.request.Request(SRC_URL, headers={"User-Agent": "rd2-dice-tree/1.0"})
        with urllib.request.urlopen(req, timeout=20) as r:
            SRC.write_bytes(r.read())
    return json.loads(SRC.read_text(encoding="utf-8"))


def main():
    data = load_changelog()
    entries = sorted(data.get("entries", []), key=lambda e: (e.get("date", ""), e.get("version", "")))
    rows = []
    for e in reversed(entries):
        ver = e.get("version", "")
        date = e.get("date", "")
        summ = SUMMARIES.get(ver)
        if not summ:
            notes = e.get("notes") or []
            summ = notes[0] if notes else "상세 기록 없음"
        topo = e.get("topology") or {}
        nodes = topo.get("nodes") or ""
        badge = ""
        if ver == str(data.get("canonical_version", "")):
            badge = ' <span class="badge">이 사이트 데이터</span>'
        if ver == "1.2.5":
            badge = ' <span class="badge new">최신</span>'
        notice = e.get("official_notice_url") or ""
        link = (f' <a class="src" href="{html.escape(notice)}" target="_blank" rel="noopener">공식 공지</a>'
                if notice else "")
        node_txt = f'<div class="nodes">노드 {html.escape(nodes)}</div>' if nodes else ""
        rows.append(
            f'<div class="upd"><div class="upd-head"><b>v{html.escape(ver)}</b>{badge}'
            f'<span class="date">{html.escape(date)}</span></div>'
            f'<div class="upd-body">{html.escape(summ)}{link}</div>{node_txt}</div>')

    body = f"""
<style>
.upd{{background:#121A2B;border:1px solid rgba(148,163,184,.18);border-radius:12px;padding:12px 14px;margin-top:10px}}
.upd-head{{display:flex;align-items:center;gap:8px;flex-wrap:wrap}}
.upd-head b{{font-size:16px}}
.date{{font-size:12px;color:#94A3B8;margin-left:auto}}
.badge{{font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:rgba(52,211,153,.15);color:#34D399;border:1px solid rgba(52,211,153,.4)}}
.badge.new{{background:rgba(251,191,36,.15);color:#FBBF24;border-color:rgba(251,191,36,.4)}}
.upd-body{{font-size:14px;margin-top:4px;color:#CBD5E1}}
.nodes{{font-size:12px;color:#94A3B8;margin-top:2px}}
.src{{font-size:12px;margin-left:4px}}
</style>
<p class="crumb"><a href="./">시뮬레이터</a> › 업데이트 기록</p>
<h1>랜덤다이스2 업데이트 기록</h1>
<p class="lead">rd2-lab의 버전별 데이터 변화 기록(changelog)을 한국어로 요약했습니다 · 데이터 스냅샷 v{B.VERSION} 기준</p>

<div class="card" style="border-color:rgba(251,191,36,.35)">
<p style="margin:0;font-size:14px"><b style="color:#FBBF24">버전 안내</b> — 게임 최신 버전은 <b>v1.2.5</b>(2026-12-19)이지만, 이 사이트가 쓰는 rd2-lab 데이터 스냅샷은 <b>v1.2.4</b>까지예요. rd2-lab에 v1.2.5 데이터가 올라오면 이 기록과 시뮬레이터도 함께 갱신됩니다.</p>
</div>

<h2>버전별 기록 ({len(entries)}개)</h2>
{''.join(rows)}
<p class="small" style="font-size:12px;color:#94A3B8;margin-top:14px">출처: <a href="https://rd2-lab.com/data/changelog.json" target="_blank" rel="noopener">rd2-lab changelog.json</a> · 원문 요약은 게임 공식 공지와 데이터 표 비교에서 나온 것입니다. 자세한 내용은 각 버전의 공식 공지를 확인하세요.</p>
<p style="margin-top:20px"><a class="cta" href="./">시뮬레이터 열기 →</a></p>
"""

    title = "랜덤다이스2 업데이트 기록 — 버전별 패치·밸런스 변화 요약"
    desc = ("랜덤다이스2 버전별 업데이트 기록을 한국어로 요약했습니다. 1.0 출시부터 v1.2.4(대공황·지옥 난이도)까지 "
            "새 주사위, 노드 수 변화, 밸런스 조정을 한눈에 확인하세요.")
    canonical = f"{SITE}/updates.html"
    jsonld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "랜덤다이스2 업데이트 기록",
        "inLanguage": "ko",
        "url": canonical,
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "updates.html").write_text(
        B.page_shell(title, desc, canonical, body, jsonld, root=""), encoding="utf-8")
    print(f"updates.html: {len(entries)} entries")


if __name__ == "__main__":
    main()
