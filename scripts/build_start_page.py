#!/usr/bin/env python3
"""data.js → 초보 가이드 페이지(start.html) 생성.

사용: python3 scripts/build_start_page.py
"""
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402

SITE = B.SITE

EXTRA_CSS = """<style>
.plain-list{margin:0;padding-left:18px}
.plain-list li{margin-bottom:4px}
.dice-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.dice-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 5px;border-radius:999px;border:1px solid rgba(148,163,184,.3);color:#F1F5F9;font-size:14px}
.dice-chip:hover{text-decoration:none;border-color:#38BDF8}
.dice-chip img{width:26px;height:26px;border-radius:6px;object-fit:contain}
</style>"""

# (단계 key, 단계 한글, 목표 HTML, 같이 열림 HTML, 비용 계산 대상 노드, 이유 key, 이유 한글)
ROUTES = [
    ("start.r1.step", "1단계",
     '<span data-branch="3">마법</span> → <span data-node="3006">적응</span>',
     '<span data-node="3004">소환</span> · <span data-node="3005">콤보</span>',
     ["3006"], "start.r1.why", "전개 핵심 · 거의 모든 덱"),
    ("start.r2.step", "2단계",
     '<span data-branch="2">공학</span> → <span data-node="2006">톱날</span> · <span data-node="2003">기어</span>',
     '<span data-node="2006">톱날</span> · <span data-node="2003">기어</span>',
     ["2003", "2006"], "start.r2.why", "첫 덱 기어덱으로 이어짐"),
    ("start.r3.step", "3단계",
     '<span data-branch="5">혼돈</span> → <span data-node="5007">포식</span>',
     '<span data-node="5002">공포</span> · <span data-node="5007">포식</span>',
     ["5007"], "start.r3.why", "후반 고점 딜러 · 천천히"),
    ("start.r4.step", "선택",
     '<span data-branch="4">질서</span> → <span data-node="4008">태극</span> · <span data-node="4004">성장</span>',
     '<span data-node="4004">성장</span> (<span data-node="4008">태극</span> <span data-i18n="start.r4.openNote">= 7일 임무 보상</span>)',
     ["4004"], "start.r4.why", "성장형 덱 필수"),
]

GEAR_DECK = ["기어", "톱날", "적응", "소환", "스위치"]


def node_id(name):
    n = next((x for x in B.NODES if x.get("name") == name and x.get("t") == "DICE"), None)
    return n["id"] if n else None


def dice_chip(name):
    nid = node_id(name)
    if not nid:
        return name
    return (f'<a class="dice-chip" href="dice/{nid}.html"><img src="icons/{nid}.png" alt="" width="26" height="26" loading="lazy">'
            f'<span data-node="{nid}">{B.esc(name)}</span></a>')


def cost_html(plan):
    bits = []
    if plan["gold"]:
        bits.append(f'<span data-i18n="unit.gold">골드</span> {plan["gold"]:,}')
    if plan["core"]:
        bits.append(f'<span data-i18n="unit.core">코어</span> {plan["core"]:,}')
    if not bits:
        bits.append('<span data-i18n="common.free">무료</span>')
    out = " · ".join(bits)
    if plan.get("blocked"):
        names = ", ".join(f'<span data-node="{bid}">{B.esc(B.NODE[bid]["name"])}</span>' for bid in plan["blocked"])
        out += f' (<span data-i18n="decks.special">특수 해금:</span> {names})'
    return out


def main():
    rows = []
    for step_key, step_ko, goal_html, opens_html, tids, why_key, why_ko in ROUTES:
        plan = B.union_plan(tids)
        rows.append(
            f'<tr><td><b data-i18n="{step_key}">{step_ko}</b></td>'
            f'<td><a href="./?node={tids[0]}">{goal_html}</a></td>'
            f'<td>{opens_html}</td><td>{cost_html(plan)}</td>'
            f'<td data-i18n="{why_key}">{why_ko}</td></tr>')

    gear_ids = [node_id(x) for x in GEAR_DECK if node_id(x)]
    gear_plan = B.union_plan(gear_ids)
    chips = "".join(dice_chip(x) for x in GEAR_DECK)

    body = f"""
{EXTRA_CSS}
<p class="crumb"><a href="./" data-i18n="nav.home">← 시뮬레이터</a> › <span data-i18n="start.crumb">초보 가이드</span></p>
<h1 data-i18n="start.h1">랜덤다이스2 초보 가이드</h1>
<p class="lead" data-i18n="start.lead" data-var-ver="{B.VERSION}">3분 요약 · 데이터 v{B.VERSION} 기준</p>

<div class="card" style="border-color:rgba(251,191,36,.35)">
<p style="margin:0"><b data-i18n="start.sumTitle">한 줄 요약</b> — <span data-i18n="start.sumBody">뽑기 없이 골드·코어로 다이스트리에서 주사위를 직접 해금. 범용 주사위부터 여는 게 좋아요.</span></p>
</div>

<h2 data-i18n="start.s1">1. 다이스트리란</h2>
<div class="card"><ul class="plain-list">
<li data-i18n="start.s1a">전투 밖에서 골드·코어로 노드를 여는 계정 성장 트리 (해금은 영구)</li>
<li data-i18n="start.s1b">노드 4종 — 주사위 · 룬 · 패시브 · 특전</li>
<li data-i18n="start.s1c">5계열 — 자연 · 공학 · 마법 · 질서 · 혼돈</li>
<li data-i18n="start.s1d">기본 지급 — 불 · 바람 · 얼음 · 철갑 · 전기</li>
</ul></div>

<h2 data-i18n="start.s2">2. 해금 순서</h2>
<p class="lead" data-i18n="start.s2lead">커뮤니티 공통 추천 순서 · 0에서 해금하는 비용</p>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th data-i18n="start.th.step">순서</th><th data-i18n="start.th.goal">목표</th><th data-i18n="start.th.opens">같이 열림</th><th data-i18n="start.th.cost">0에서 비용</th><th data-i18n="start.th.why">이유</th></tr></thead>
<tbody>
{''.join(rows)}
</tbody>
</table>
</div>
<p class="small" data-i18n="start.s2note">비용 = 선행 포함 · 기본 주사위만 보유 기준. 시뮬레이터는 내 트리 기준 추가분 계산.</p>

<h2 data-i18n="start.s3">3. 첫 덱 — 기어덱</h2>
<div class="card">
<p data-i18n="start.s3lead">기어 연결 구조 · 손에 익기 쉬움</p>
<div class="dice-chips">{chips}</div>
<p class="small"><span data-i18n="start.s3costLabel">0에서 전부 해금:</span> <span data-i18n="unit.gold">골드</span> {gear_plan['gold']:,} · <span data-i18n="unit.core">코어</span> {gear_plan['core']:,}</p>
<p><a class="cta" href="./?deck={','.join(gear_ids)}" data-i18n="start.s3cta">이 덱 경로 열기 →</a></p>
<p class="small"><span data-i18n="start.s3note">적응 길에 소환·콤보도 열림 · 다른 덱은</span> <a href="./decks.html" data-i18n="start.s3noteLink">추천덱</a></p>
</div>

<h2 data-i18n="start.s4">4. 화면 조작</h2>
<div class="card"><ul class="plain-list">
<li data-i18n="start.s4a">캔버스 — 끌어서 이동 · 핀치 확대 · 노드 탭 → 설명</li>
<li data-i18n="start.s4b">🔍 검색 — 이름·효과로 찾아 바로 이동</li>
<li data-i18n="start.s4c">덱 — 주사위 5개 → 최단 경로·총비용</li>
<li data-i18n="start.s4d">재화 — 보유 골드·코어 입력 → 부족량·자동 추천</li>
<li data-i18n="start.s4e">🔗 공유 — 내 트리를 링크로 전달</li>
</ul></div>

<h2 data-i18n="start.s5">5. 초보 실수</h2>
<div class="card"><ul class="plain-list">
<li data-i18n="start.s5a">패시브 골고루 올리기 — 주사위 해금이 먼저</li>
<li data-i18n="start.s5b">목표 없이 넓게 찍기 — 한 덱 경로만</li>
<li data-i18n="start.s5c">초기화 남발 — 씨앗 소모 · 해금 주사위도 트리 조건 필요. 새 덱 정해진 뒤에만</li>
<li data-i18n="start.s5d">노드 가격만 보기 — 선행 랭크 요구 확인</li>
</ul></div>

<h2 data-i18n="start.s6">6. 다음</h2>
<div class="card"><ul class="plain-list">
<li><a href="./decks.html" data-i18n="start.next1">추천덱 · 뜨는덱 — 갤러리 화제 덱 13개</a></li>
<li><a href="./tips.html" data-i18n="start.next2">모불뎀 최적 루트</a></li>
<li><a href="./dice/" data-i18n="start.next3">주사위 도감 — 47종</a></li>
<li><a href="./guide.html" data-i18n="start.next4">가이드 — 용어·FAQ</a></li>
<li><a href="./updates.html" data-i18n="start.next5">업데이트 기록</a></li>
</ul></div>

<p style="margin-top:22px"><a class="cta" href="./" data-i18n="start.cta">시뮬레이터 열기 →</a></p>
"""

    title = "랜덤다이스2 초보 가이드 — 다이스트리 3분 요약"
    desc = "랜덤다이스2 초보 가이드. 다이스트리 구조, 해금 순서, 첫 덱(기어덱), 화면 조작, 자주 하는 실수를 비용과 함께 정리."
    canonical = f"{SITE}/start.html"
    jsonld = {
        "@context": "https://schema.org", "@type": "Article",
        "headline": "랜덤다이스2 초보 가이드", "inLanguage": "ko", "url": canonical,
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "start.html").write_text(
        B.page_shell(title, desc, canonical, body, jsonld, root="",
                     title_key="start.title", desc_key="start.desc"), encoding="utf-8")
    print(f"start.html: gear deck {gear_ids} {gear_plan['gold']}gold/{gear_plan['core']}core")


if __name__ == "__main__":
    main()
