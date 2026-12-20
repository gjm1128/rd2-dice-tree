#!/usr/bin/env python3
"""data-src/changelog.json → 업데이트 기록 페이지(updates.html) 생성.

사용: python3 scripts/build_updates_page.py (changelog.json이 없으면 rd2-lab에서 받아 온다)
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

# 버전별 한국어 한 줄 요약 (i18n.js의 upd.v{ver} 키와 같은 문구)
SUMMARIES = {
    "0.0.5": "사전예약 버전", "1.0.0": "정식 출시", "1.0.1": "긴급 수정(핫픽스)",
    "1.0.2": "서버 안정화·버그 수정, 노드 5개 가격 조정", "1.0.3": "협동·아레나 개선, 신고·프레임 설정, 밸런스 조정",
    "1.1.0": "어려움 협동·균열 상점, 불→태양 초월, 14일 임무. 노드 241개",
    "1.1.1": "전술 ‘광폭화’·사후 스킬 어픽스 추가, 일부 Final로 이동", "1.1.2": "기어 초월 각성 추가, 전 주사위 밸런스 조정. 노드 243개",
    "1.1.3": "데이터 변화 없음(클라이언트 스냅샷)",
    "1.1.4": "초월 ‘극한’·룬 ‘극한 강화’(3505·3605). 어려움 협동 1라운드 보스 균열 상점 전술 6종·보스 강화",
    "1.1.5": "4개 언어 문구와 아레나 적용 범위 수정 중심",
    "1.1.6": "노드 254개(왜곡·전용 룬 3종, 스킬 파워 패시브 등). 어려움 협동·대전 몬스터 체력 성장 조정",
    "1.2.0": "신기·각성의 항아리 추가. 협동 일반·어려움 전술 ‘포커 타임’ 제거",
    "1.2.1": "연금 초월 ‘무한 연성’·룬 ‘연성 강화’(3507·3607). 연금·태양 수치 조정",
    "1.2.2": "초월 버튼·주사위 표시 수정. 트리·밸런스 변화 없음", "1.2.3": "버그 수정·안정성 개선",
    "1.2.4": "공포 초월 ‘대공황’(5502)·룬 ‘공황 심화’(5602). 협동 ‘지옥(Beta)’, 지옥 보스 13종, 지옥 상점 42·아레나 상점 67. ‘몬스터 폭주’·‘포커 타임’ 비활성. 노드 258개",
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
        i18n_attr = f' data-i18n="upd.v{ver.replace(".", "_")}"' if summ else ""
        if not summ:
            notes = e.get("notes") or []
            summ = notes[0] if notes else "상세 기록 없음"
        topo = e.get("topology") or {}
        nodes = topo.get("nodes") or ""
        badge = ""
        if ver == str(data.get("canonical_version", "")):
            badge = ' <span class="badge" data-i18n="upd.badge.site">이 사이트 데이터</span>'
        if ver == "1.2.5":
            badge = ' <span class="badge new" data-i18n="upd.badge.new">최신</span>'
        notice = e.get("official_notice_url") or ""
        link = (f' <a class="src" href="{html.escape(notice)}" target="_blank" rel="noopener" data-i18n="upd.noticeLink">공식 공지</a>'
                if notice else "")
        node_txt = (f'<div class="nodes" data-i18n="upd.nodes" data-var-n="{html.escape(nodes)}">노드 {html.escape(nodes)}</div>'
                    if nodes else "")
        rows.append(
            f'<div class="upd"><div class="upd-head"><b>v{html.escape(ver)}</b>{badge}'
            f'<span class="date">{html.escape(date)}</span></div>'
            f'<div class="upd-body"><span{i18n_attr}>{html.escape(summ)}</span>{link}</div>{node_txt}</div>')

    body = f"""
<style>
.upd{{background:#121A2B;border:1px solid rgba(148,163,184,.18);border-radius:12px;padding:11px 14px;margin-top:8px}}
.upd-head{{display:flex;align-items:center;gap:8px;flex-wrap:wrap}}
.upd-head b{{font-size:16px}}
.date{{font-size:12px;color:#94A3B8;margin-left:auto}}
.badge{{font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:rgba(52,211,153,.15);color:#34D399;border:1px solid rgba(52,211,153,.4)}}
.badge.new{{background:rgba(251,191,36,.15);color:#FBBF24;border-color:rgba(251,191,36,.4)}}
.upd-body{{font-size:14px;margin-top:3px;color:#CBD5E1}}
.nodes{{font-size:12px;color:#94A3B8;margin-top:2px}}
.src{{font-size:12px;margin-left:4px}}
</style>
<p class="crumb"><a href="./" data-i18n="nav.home">← 시뮬레이터</a> › <span data-i18n="upd.crumb">업데이트 기록</span></p>
<h1 data-i18n="upd.h1">랜덤다이스2 업데이트 기록</h1>
<p class="lead" data-i18n="upd.lead" data-var-ver="{B.VERSION}">rd2-lab 버전별 변화 요약 · 데이터 스냅샷 v{B.VERSION}</p>

<div class="card" style="border-color:rgba(251,191,36,.35)">
<p style="margin:0;font-size:14px" data-i18n="upd.notice" data-var-ver="{B.VERSION}">최신 게임 v1.2.5 · 사이트 데이터는 rd2-lab v{B.VERSION} 스냅샷</p>
</div>

<h2 data-i18n="upd.h2" data-var-n="{len(entries)}">버전별 기록 ({len(entries)})</h2>
{''.join(rows)}
<p class="small" style="margin-top:12px"><span data-i18n="decks.source">출처:</span> <a href="https://rd2-lab.com/data/changelog.json" target="_blank" rel="noopener">rd2-lab changelog.json</a></p>
<p style="margin-top:18px"><a class="cta" href="./" data-i18n="upd.cta">시뮬레이터 열기 →</a></p>
"""

    title = "랜덤다이스2 업데이트 기록 — 버전별 변화 요약"
    desc = "랜덤다이스2 버전별 업데이트 기록. 1.0 출시부터 v1.2.4(대공황·지옥 난이도)까지 변화 요약."
    canonical = f"{SITE}/updates.html"
    jsonld = {
        "@context": "https://schema.org", "@type": "Article",
        "headline": "랜덤다이스2 업데이트 기록", "inLanguage": "ko", "url": canonical,
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "updates.html").write_text(
        B.page_shell(title, desc, canonical, body, jsonld, root="",
                     title_key="upd.title", desc_key="upd.desc"), encoding="utf-8")
    print(f"updates.html: {len(entries)} entries")


if __name__ == "__main__":
    main()
