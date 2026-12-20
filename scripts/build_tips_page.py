#!/usr/bin/env python3
"""data.js → 팁 페이지(tips.html) 생성 — 모불뎀(모든 주사위 불렛 대미지) 최적 루트.

사용: python3 scripts/build_tips_page.py
"""
import html
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402

SITE = B.SITE
TARGET_NAME = "모든 주사위 대미지"

EXTRA_CSS = """<style>
.tbl-note{font-size:12px;color:#94A3B8;margin:6px 0 0}
.route-list{margin:6px 0 0;padding-left:20px}
.route-list li{margin-bottom:4px}
</style>"""


def form_label(pa):
    """형태 셀: 0.6%형 / {x}%형 (i18n)."""
    return f'<td data-i18n="tips.formVal" data-var-x="{B.fnum(pa)}">{B.fnum(pa)}%형</td>'


def main():
    mods = [n for n in B.NODES if n.get("name") == TARGET_NAME and n.get("t") == "PLAYER_PASSIVE"]
    mods.sort(key=lambda n: (float(n.get("pa", 0)), n["id"]))
    if not mods:
        raise SystemExit("모불뎀 노드를 찾지 못했습니다")

    # 1) 형태별 요약 (pa 값으로 묶는다: 0.6 / 1.2 / 3.0)
    groups = {}
    for n in mods:
        groups.setdefault(float(n.get("pa", 0)), []).append(n)
    summary_rows = []
    for pa in sorted(groups):
        n = groups[pa][0]
        mr = n["mr"]
        pv = float(n.get("pv", 0))
        full = pv + pa * (mr - 1)
        summary_rows.append(
            f"<tr><td><b data-i18n=\"tips.formVal\" data-var-x=\"{B.fnum(pa)}\">{B.fnum(pa)}%형</b></td>"
            f"<td class='r'>{mr}</td><td class='r'>{B.fnum(pv)}%</td><td class='r'>+{B.fnum(pa)}%</td>"
            f"<td class='r'>+{B.fnum(round(full, 1))}%</td>"
            f"<td class='r'>{B.num(sum(n['gc']))}</td><td class='r'>{B.num(sum(n['cc']))}</td></tr>")

    # 2) 구간별 골드 효율 (형태 × 5랭크 구간). 1구간은 해금 골드·1랭크 값까지 포함.
    seen = {}
    for n in mods:
        pa = float(n.get("pa", 0))
        pv = float(n.get("pv", 0))
        mr = n["mr"]
        gc = n.get("gc") or []
        cc = n.get("cc") or []
        for b in range(1, mr // 5 + 1):
            i0, i1 = (b - 1) * 5, b * 5
            cost = sum(gc[i0:i1])
            core = sum(cc[i0:i1])
            val = (pv + pa * 4) if b == 1 else pa * 5
            eff = (val / cost * 10000) if cost else 0
            if (pa, b) not in seen:
                seen[(pa, b)] = dict(pa=pa, b=b, ranks=f"{i0 + 1}~{i1}", val=val, cost=cost, core=core, eff=eff)
    bands = sorted(seen.values(), key=lambda x: (-x["eff"], x["b"]))
    band_rows = []
    for i, r in enumerate(bands[:18], 1):
        band_rows.append(
            f"<tr><td class='r'>{i}</td>{form_label(r['pa'])}"
            f"<td class='r'><span data-i18n=\"tips.ranksFmt\" data-var-r=\"{r['ranks']}\">{r['ranks']}랭크</span></td>"
            f"<td class='r'>+{B.fnum(round(r['val'], 1))}%p</td><td class='r'>{B.num(r['cost'])}</td>"
            f"<td class='r'>{B.num(r['core'])}</td><td class='r'><b>{r['eff']:.2f}</b></td></tr>")

    # 3) 노드별 1랭크까지 비용 (선행 포함)
    nodes = []
    for n in mods:
        plan = B.unlock_plan(n["id"])
        nodes.append(dict(gold=plan["gold"], core=plan["core"], pa=float(n.get("pa", 0)),
                          pv=float(n.get("pv", 0)), b=n["b"], id=n["id"]))
    nodes.sort(key=lambda x: (x["gold"], x["core"], x["pa"]))
    first_rows = []
    for x in nodes:
        first_rows.append(
            f"<tr><td data-branch=\"{x['b']}\">{html.escape(B.BRANCH.get(x['b'], '?'))}</td>"
            f"{form_label(x['pa'])}"
            f"<td class='r'>+{B.fnum(x['pv'])}%</td><td class='r'>{B.num(x['gold'])}</td>"
            f"<td class='r'>{B.num(x['core'])}</td>"
            f"<td><a href='./?node={x['id']}' data-i18n=\"tips.view\">경로 보기 →</a></td></tr>")

    body = f"""
{EXTRA_CSS}
<p class="crumb"><a href="./" data-i18n="nav.home">← 시뮬레이터</a> › <span data-i18n="tips.crumb">팁</span></p>
<h1 data-i18n="tips.h1">모불뎀 최적 루트</h1>
<p class="lead" data-i18n="tips.lead" data-var-ver="{B.VERSION}">랜덤다이스2 다이스트리 팁 · 데이터 v{B.VERSION} 기준 · rd2-lab 수치 계산</p>
<p data-i18n="tips.intro">모불뎀 = 이름이 ‘모든 주사위 대미지’인 패시브 15개(5계열×3종). 형태별 랭크·가성비가 달라요.</p>

<h2 data-i18n="tips.s1">① 모불뎀 3종류</h2>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th data-i18n="tips.th.form">형태</th><th class="r" data-i18n="tips.th.maxrank">최대 랭크</th><th class="r" data-i18n="tips.th.r1">1랭크</th><th class="r" data-i18n="tips.th.per">랭크당</th><th class="r" data-i18n="tips.th.full">만렙 합계</th><th class="r" data-i18n="tips.th.maxgold">만렙 총골드</th><th class="r" data-i18n="tips.th.maxcore">만렙 코어</th></tr></thead>
<tbody>
{''.join(summary_rows)}
</tbody>
</table>
</div>
<p class="tbl-note" data-i18n="tips.n1">1랭크는 0.6%형이 가장 싸고, 만렙 평균 단가는 3.0%형이 가장 쌉니다.</p>

<h2 data-i18n="tips.s2">② 골드 효율 순서 (1만 골드당 %p)</h2>
<p class="tbl-note" data-i18n="tips.s2lead">위에서부터 찍는 게 효율 순. 1~5랭크 구간은 해금 골드·1랭크 값 포함.</p>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th class="r" data-i18n="tips.th.order">순서</th><th data-i18n="tips.th.form">형태</th><th class="r" data-i18n="tips.th.ranks">랭크 구간</th><th class="r" data-i18n="tips.th.gain">오르는 양</th><th class="r" data-i18n="tips.th.gold">골드</th><th class="r" data-i18n="tips.th.core">코어</th><th class="r" data-i18n="tips.th.eff">1만 골드당</th></tr></thead>
<tbody>
{''.join(band_rows)}
</tbody>
</table>
</div>
<p class="tbl-note" data-i18n="tips.n2">18순위 아래: 0.6%형 26랭크+ 또는 1.2%·3.0%형 남은 구간.</p>

<h2 data-i18n="tips.s3">③ 실전 순서</h2>
<ol class="route-list">
<li data-i18n="tips.li1">0.6%형 5개 1~5랭크 — 1만 골드당 10.6%p, 코어는 기어 5·공포 8만 (1109·2109·3109·4109·5109)</li>
<li data-i18n="tips.li2">1.2%형 5개 1~5랭크 — 7.4%p. 탐욕(5101)은 코어 0으로 먼저</li>
<li data-i18n="tips.li3">3.0%형 1~5랭크 — 5.7%p. 코어 16~48 필요, 여유 있을 때</li>
<li data-i18n="tips.li4">이후는 위 표 순서대로</li>
</ol>

<h2 data-i18n="tips.s4">④ 노드별 1랭크 비용 (선행 포함)</h2>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th data-i18n="tips.th.branch">계열</th><th data-i18n="tips.th.form">형태</th><th class="r" data-i18n="tips.th.r1">1랭크</th><th class="r" data-i18n="tips.th.gold">골드</th><th class="r" data-i18n="tips.th.core">코어</th><th></th></tr></thead>
<tbody>
{''.join(first_rows)}
</tbody>
</table>
</div>
<p class="tbl-note" data-i18n="tips.n4">아무것도 안 찍은 상태 기준. 이미 찍은 노드는 시뮬레이터에서 차감.</p>

<h2 data-i18n="tips.s5">⑤ 주의</h2>
<div class="card">
<p class="tbl-note" data-i18n="tips.w1">포식 스택에는 불릿 대미지 미적용 실측 — 포식덱은 우선순위 낮춰도 됨</p>
<p class="tbl-note" data-i18n="tips.w2">태극·탐욕·공포·공허는 특수 해금 — 미보유 시 해당 계열 모불뎀 잠김</p>
<p class="tbl-note" data-i18n="tips.w3">랭크업 시 코어 필요 — 코어 확인</p>
</div>

<p style="margin-top:22px"><a class="cta" href="./" data-i18n="tips.cta">시뮬레이터에서 내 트리로 계산 →</a></p>
"""

    title = "랜덤다이스2 모불뎀 최적 루트 — 효율 순서 | 다이스트리 팁"
    desc = "랜덤다이스2 모불뎀(모든 주사위 불렛 대미지) 15개 노드의 구조와 골드 효율 순서를 데이터로 계산한 최적 루트."
    canonical = f"{SITE}/tips.html"
    jsonld = {
        "@context": "https://schema.org", "@type": "Article",
        "headline": "랜덤다이스2 모불뎀 최적 루트", "inLanguage": "ko", "url": canonical,
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "tips.html").write_text(
        B.page_shell(title, desc, canonical, body, jsonld, root="",
                     title_key="tips.title", desc_key="tips.desc"), encoding="utf-8")
    print(f"tips.html: {len(mods)} nodes, {len(bands)} band rows")


if __name__ == "__main__":
    main()
