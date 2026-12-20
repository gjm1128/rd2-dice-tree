#!/usr/bin/env python3
"""data.js → 초보 가이드 페이지(start.html) 생성.

설치한 날 바로 읽어도 되도록, 커뮤니티 공략들이 공통으로 권하는 초반 루트의
비용을 data.js에서 계산해 싣는다. 데이터 갱신 뒤 실행:

    python3 scripts/build_start_page.py
"""
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402

SITE = B.SITE

EXTRA_CSS = """
<style>
.tip-sec{margin-top:26px}
.cost{font-family:var(--font-mono,ui-monospace,monospace);font-size:13px}
.plain-list li{margin-bottom:6px}
.dice-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}
.dice-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:999px;border:1px solid rgba(148,163,184,.3);color:#F1F5F9;font-size:14px;text-decoration:none}
.dice-chip img{width:26px;height:26px;border-radius:6px;object-fit:contain}
.ok{color:#34D399;font-weight:700}
.small{font-size:12px;color:#94A3B8}
</style>
"""


def union_plan(ids):
    """여러 노드를 한 번에 열 때의 선행 포함 총비용(유니온)."""
    needed = {}
    for tid in ids:
        stack = [(tid, 1)]
        while stack:
            nid, r = stack.pop()
            if needed.get(nid, 0) >= r:
                continue
            needed[nid] = r
            n = B.NODE.get(nid)
            if not n:
                continue
            for p in n.get("in", []):
                stack.append((p, 1))
            for req in n.get("rr") or []:
                stack.append((req["node_id"], req["rank"]))
    gold = core = 0
    blocked = []
    for nid, r in needed.items():
        n = B.NODE[nid]
        if n.get("base"):
            continue
        if n.get("free"):
            if n["name"] not in blocked:
                blocked.append(n["name"])
            continue
        c = B.node_cost(n, max(1, r))
        gold += c["gold"]
        core += c["core"]
    return {"gold": gold, "core": core, "blocked": blocked}


def cost_text(plan):
    bits = []
    if plan["gold"]:
        bits.append(f"골드 {plan['gold']:,}")
    if plan["core"]:
        bits.append(f"코어 {plan['core']:,}")
    if not bits:
        bits.append("무료")
    txt = " · ".join(bits)
    if plan.get("blocked"):
        txt += f" (특수 해금: {', '.join(plan['blocked'])})"
    return txt


def dice_chip(name):
    n = next((x for x in B.NODES if x.get("name") == name and x.get("t") == "DICE"), None)
    if not n:
        return name
    return (f'<a class="dice-chip" href="dice/{n["id"]}.html"><img src="icons/{n["id"]}.png" alt="" '
            f'width="26" height="26" loading="lazy">{name}</a>')


def main():
    # 커뮤니티 초반 추천 루트: (단계, 목표 노드, 제목, 같이 열리는 것, 한 줄 이유)
    routes = [
        ("1단계", ["3006"], "마법 → 적응", "소환 · 콤보", "거의 모든 덱에 들어가는 전개 주사위. 가는 길에 소환·콤보가 같이 열려요."),
        ("2단계", ["2003", "2006"], "공학 → 톱날 · 기어", "톱날 · 기어", "초보 첫 덱으로 무난한 기어덱으로 바로 이어져요."),
        ("3단계", ["5007"], "혼돈 → 포식", "공포 · 포식", "후반 고점 딜러. 급하지 않으면 천천히 열어요."),
        ("선택", ["4004"], "질서 → 태극 · 성장", "성장 (태극은 7일 임무 보상)", "태극은 7일 여정 보상으로 확정 획득. 성장은 성장형 덱의 필수 카드예요."),
    ]
    rows = []
    for step, tids, title, opens, why in routes:
        plan = union_plan(tids)
        rows.append(
            f"<tr><td><b>{step}</b></td><td><a href=\"./?node={tids[0]}\">{title}</a></td>"
            f"<td>{opens}</td><td class=\"cost\">{cost_text(plan)}</td><td>{why}</td></tr>")

    gear = ["기어", "톱날", "적응", "소환", "스위치"]
    gear_ids = []
    for name in gear:
        n = next((x for x in B.NODES if x.get("name") == name and x.get("t") == "DICE"), None)
        if n:
            gear_ids.append(n["id"])
    gear_deck_param = ",".join(gear_ids)
    chips = "".join(dice_chip(x) for x in gear)
    gear_gold, gear_core = 0, 0
    # 덱 전체 유니온 비용 (선행 포함)
    needed = {}
    for tid in gear_ids:
        stack = [(tid, 1)]
        while stack:
            nid, r = stack.pop()
            if needed.get(nid, 0) >= r:
                continue
            needed[nid] = r
            n = B.NODE.get(nid)
            if not n:
                continue
            for p in n.get("in", []):
                stack.append((p, 1))
            for req in n.get("rr") or []:
                stack.append((req["node_id"], req["rank"]))
    for nid, r in needed.items():
        n = B.NODE[nid]
        if n.get("base") or n.get("free"):
            continue
        c = B.node_cost(n, max(1, r))
        gear_gold += c["gold"]
        gear_core += c["core"]

    body = f"""
{EXTRA_CSS}
<p class="crumb"><a href="./">시뮬레이터</a> › 초보 가이드</p>
<h1>랜덤다이스2 처음 시작하는 분들을 위한 가이드</h1>
<p class="lead">설치한 날 바로 읽어도 되는 3분 요약 · 데이터 v{B.VERSION} 기준</p>

<div class="card" style="border-color:rgba(251,191,36,.35)">
<p style="margin:0"><b>한 줄 요약</b> — 랜덤다이스2는 뽑기 없이, 골드와 다이스 코어로 <b>다이스트리</b>에서 원하는 주사위를 직접 여는 게임이에요. 그래서 처음엔 <b>거의 모든 덱에 쓰는 주사위</b>부터 여는 게 좋아요.</p>
</div>

<h2>1. 다이스트리가 뭐예요?</h2>
<div class="card">
<p>전투 밖에서 골드와 다이스 코어를 투자해 노드를 여는 <b>계정 성장 트리</b>예요. 한 번 연 노드는 계속 남아요.</p>
<ul class="plain-list">
<li><b>노드 4종류</b> — 주사위(쓸 수 있는 몸통) · 룬(주사위별 강화) · 패시브(계정 공통 능력치) · 특전(규칙을 바꾸는 노드)</li>
<li><b>5계열</b> — 자연 · 공학 · 마법 · 질서 · 혼돈</li>
<li><b>기본 지급</b> — 불 · 바람 · 얼음 · 철갑 · 전기 5개는 처음부터 있어요.</li>
</ul>
</div>

<h2>2. 처음엔 뭘 먼저 여나요?</h2>
<p class="lead">커뮤니티 공략들이 공통으로 권하는 순서를, 이 사이트 데이터로 <b>0에서 해금할 때 드는 비용</b>까지 계산했어요.</p>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th>순서</th><th>목표</th><th>같이 열리는 것</th><th>0에서 비용</th><th>왜 여기부터</th></tr></thead>
<tbody>
{''.join(rows)}
</tbody>
</table>
</div>
<p class="small">비용은 기본 주사위만 있는 상태에서 선행 노드까지 포함한 금액이에요. 시뮬레이터에서 노드를 누르면 <b>지금 내 트리 기준으로 얼마가 더 필요한지</b> 계산해 줘요.</p>

<h2>3. 첫 덱은 뭐로? — 기어덱</h2>
<div class="card">
<p>가장 무난한 첫 덱은 <b>기어덱</b>이에요. 기어를 연결해서 쓰는 구조라 손에 익기 쉬워요.</p>
<div class="dice-chips">{chips}</div>
<p class="small">기어 · 톱날 · 적응 · 소환 · 스위치 · 0에서 전부 해금: 골드 {gear_gold:,} · 코어 {gear_core:,}</p>
<p><a class="cta" href="./?deck={gear_deck_param}">시뮬레이터에서 이 덱 경로 열기 →</a></p>
<p class="small">적응을 여는 길에 소환·콤보가 같이 열려서 <b>콤보덱</b>도 바로 써 볼 수 있어요. 다른 덱은 <a href="./decks.html">추천덱</a>에서 골라 보세요.</p>
</div>

<h2>4. 이 화면 어떻게 쓰나요?</h2>
<div class="card">
<ul class="plain-list">
<li><b>캔버스</b> — 끌어서 이동, 두 손가락으로 확대·축소. 노드를 탭하면 오른쪽(모바일은 아래)에 설명이 떠요.</li>
<li><b>🔍</b> 검색 — 주사위·룬·패시브 이름이나 효과로 찾아 바로 이동.</li>
<li><b>덱</b> — 주사위 5개를 고르면 덱 전체의 최단 경로와 총비용을 계산해요.</li>
<li><b>재화</b> — 보유 골드·다이스 코어를 넣으면 부족한 양을 알려 줘요. ‘자동 추천’으로 지금 열 만한 것도 볼 수 있어요.</li>
<li><b>🔗</b> 공유 — 지금 내 트리를 링크로 넘겨줄 수 있어요.</li>
</ul>
</div>

<h2>5. 초보가 자주 하는 실수</h2>
<div class="card">
<ul class="plain-list">
<li><b>능력치 노드를 골고루 올리기</b> — 초반엔 주사위 해금이 먼저예요. 덱이 정해진 뒤에 몰아서 올려요.</li>
<li><b>목표 없이 트리를 넓게 찍기</b> — 한 덱을 정하고 그 길만 따라가세요. 위 3단계가 그 예시예요.</li>
<li><b>초기화를 아무 때나 누르기</b> — 초기화에는 전용 재화(다이스트리 씨앗)가 들고, 해금했던 주사위도 트리 조건을 잃으면 전투에 못 써요. 새로 갈 덱이 정해진 뒤에만 하세요.</li>
<li><b>노드 가격만 보고 저축하기</b> — 높은 노드는 선행 노드의 <b>랭크</b>도 요구해요. 시뮬레이터는 선행 랭크까지 포함해 계산해요.</li>
</ul>
</div>

<h2>6. 다음에 볼 것</h2>
<div class="card">
<ul class="plain-list">
<li><a href="./decks.html">추천덱 · 뜨는덱</a> — 갤러리에서 화제인 덱 13개와 0에서 해금 비용</li>
<li><a href="./tips.html">모불뎀 최적 루트</a> — 모든 주사위 대미지, 어디부터 찍을까</li>
<li><a href="./dice/">주사위 도감</a> — 47종 설명·각성·해금 경로</li>
<li><a href="./guide.html">가이드</a> — 용어 정리와 FAQ</li>
<li><a href="./updates.html">업데이트 기록</a> — 버전별 바뀐 점</li>
</ul>
</div>

<p style="margin-top:24px"><a class="cta" href="./">시뮬레이터 열기 →</a></p>
"""

    title = "랜덤다이스2 처음 시작하는 분들을 위한 가이드 — 다이스트리 3분 이해"
    desc = ("랜덤다이스2를 설치한 날 바로 보는 초보 가이드. 다이스트리 구조, 처음 여는 순서(적응 → 톱날·기어 → 포식), "
            "첫 덱 기어덱, 화면 사용법, 초보가 자주 하는 실수를 데이터로 계산한 비용과 함께 정리했습니다.")
    canonical = f"{SITE}/start.html"
    jsonld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "랜덤다이스2 처음 시작하는 분들을 위한 가이드",
        "inLanguage": "ko",
        "url": canonical,
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "start.html").write_text(
        B.page_shell(title, desc, canonical, body, jsonld, root=""), encoding="utf-8")
    print(f"start.html: gear deck {gear_ids} {gear_gold}gold/{gear_core}core")


if __name__ == "__main__":
    main()
