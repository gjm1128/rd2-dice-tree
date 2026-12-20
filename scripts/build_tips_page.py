#!/usr/bin/env python3
"""data.js → 팁 페이지(tips.html) 생성.

"모불뎀(모든 주사위 불렛 대미지) 최적 루트"를 data.js 수치로 계산해 싣는다.
데이터를 갱신한 뒤 한 번 실행하면 수치가 새 데이터에 맞춰 다시 계산된다:

    python3 scripts/build_tips_page.py
"""
import html
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402  (data.js 로드·CSS·page_shell 재사용)

SITE = B.SITE
BRANCH = B.BRANCH
TARGET_NAME = "모든 주사위 대미지"

EXTRA_CSS = """
<style>
.tip-sec{margin-top:28px}
.tip-sec h2{font-size:20px}
.tbl-note{font-size:12px;color:#94A3B8;margin:6px 0 0}
.small-chip{display:inline-block;font-size:12px;padding:2px 8px;border-radius:999px;border:1px solid rgba(148,163,184,.3);margin:2px 4px 2px 0;color:#CBD5E1}
</style>
"""


def fmt(x):
    return f"{int(round(x)):,}"


def fnum(x):
    x = float(x)
    return f"{x:.1f}" if x == int(x) else f"{x:g}"


def main():
    mods = [n for n in B.NODES if n.get("name") == TARGET_NAME and n.get("t") == "PLAYER_PASSIVE"]
    mods.sort(key=lambda n: (float(n.get("pa", 0)), n["id"]))
    if not mods:
        raise SystemExit("모불뎀 노드를 찾지 못했습니다")
    dice_names = {n["id"]: n["name"] for n in B.NODES}

    def entry_label(n):
        plan = B.unlock_plan(n["id"])
        first = next((r["n"]["name"] for r in plan["rows"] if r["n"]["t"] == "DICE"), "")
        return f"{BRANCH.get(n['b'], '?')} · {first}"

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
            f"<tr><td><b>{fnum(pa)}%형</b></td><td class='r'>{mr}</td><td class='r'>{fnum(pv)}%</td>"
            f"<td class='r'>+{fnum(pa)}%</td><td class='r'>+{fnum(round(full, 1))}%</td>"
            f"<td class='r'>{fmt(sum(n['gc']))}</td><td class='r'>{fmt(sum(n['cc']))}</td></tr>")

    # 2) 구간별 골드 효율 (형태 × 5랭크 구간). 1구간은 첫 랭크 해금 골드까지 포함한 실비용.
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
            key = (pa, b)
            if key not in seen:
                seen[key] = dict(pa=pa, mr=mr, b=b, ranks=f"{i0 + 1}~{i1}", val=val,
                                 cost=cost, core=core, eff=eff)
    bands = sorted(seen.values(), key=lambda x: (-x["eff"], x["mr"], x["b"]))
    band_rows = []
    for i, r in enumerate(bands[:18], 1):
        band_rows.append(
            f"<tr><td class='r'>{i}</td><td>{fnum(r['pa'])}%형</td><td class='r'>{r['ranks']}랭크</td>"
            f"<td class='r'>+{fnum(round(r['val'], 1))}%p</td><td class='r'>{fmt(r['cost'])}</td>"
            f"<td class='r'>{fmt(r['core'])}</td><td class='r'><b>{r['eff']:.2f}</b></td></tr>")

    # 3) 노드별 1랭크까지 비용 (아무것도 안 찍은 상태 기준, 선행 포함)
    nodes = []
    for n in mods:
        plan = B.unlock_plan(n["id"])
        dice_entry = next((r["n"]["name"] for r in plan["rows"] if r["n"]["t"] == "DICE"), "")
        nodes.append(dict(gold=plan["gold"], core=plan["core"], pa=float(n.get("pa", 0)),
                          pv=float(n.get("pv", 0)), label=entry_label(n), id=n["id"], dice=dice_entry))
    nodes.sort(key=lambda x: (x["gold"], x["core"], x["pa"]))
    first_rows = []
    for x in nodes:
        first_rows.append(
            f"<tr><td>{html.escape(x['label'])}</td><td>{fnum(x['pa'])}%형</td>"
            f"<td class='r'>+{fnum(x['pv'])}%</td><td class='r'>{fmt(x['gold'])}</td>"
            f"<td class='r'>{fmt(x['core'])}</td>"
            f"<td><a href='../?node={x['id']}'>경로 보기</a></td></tr>")

    body = f"""
{EXTRA_CSS}
<p class="crumb"><a href="./">시뮬레이터</a> › 팁</p>
<h1>랜덤다이스2 다이스트리 팁</h1>
<p class="lead">데이터 v{B.VERSION} 기준 · 수치는 rd2-lab 데이터로 직접 계산했습니다.</p>

<div class="tip-sec" id="mobuldam">
<h2>모불뎀(모든 주사위 불렛 대미지) 최적 루트</h2>
<p>모불뎀은 이름이 <b>‘모든 주사위 대미지’</b>인 패시브 노드예요. 5계열에 3종씩, 총 <b>15개</b>가 있고, 이름은 같아도 랭크 구조와 가성비가 다릅니다. 같은 골드를 써도 어느 것부터 찍느냐에 따라 오르는 퍼센트가 몇 배 차이 나요.</p>

<h3>① 모불뎀 3종류</h3>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th>형태</th><th class="r">최대 랭크</th><th class="r">1랭크</th><th class="r">랭크당</th><th class="r">만렙 합계</th><th class="r">만렙 총골드</th><th class="r">만렙 코어</th></tr></thead>
<tbody>
{''.join(summary_rows)}
</tbody>
</table>
</div>
<p class="tbl-note">1랭크만 보면 0.6%형이 3,000골드·5%(1%당 600골드)로 가장 싸요. 다만 랭크가 올라갈수록 단가가 뛰어서 만렙까지의 평균 단가는 1%당 0.6%형 약 36,000골드 · 1.2%형 약 7,270골드 · 3.0%형 약 4,470골드로 역전됩니다.</p>

<h3>② 골드 효율 순서 (최적 루트)</h3>
<p>골드 10,000당 모불뎀이 얼마나 오르는지로 구간을 줄 세우면 아래 순서예요. 위에서부터 찍는 게 골드 효율이 가장 좋습니다. (1랭크~5랭크 구간은 첫 랭크 해금 골드와 1랭크의 큰 값까지 포함해 계산했어요.)</p>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th class="r">순서</th><th>형태</th><th class="r">랭크 구간</th><th class="r">오르는 양</th><th class="r">골드</th><th class="r">코어</th><th class="r">1만 골드당</th></tr></thead>
<tbody>
{''.join(band_rows)}
</tbody>
</table>
</div>
<p class="tbl-note">18순위 아래로는 0.6%형을 더 올리거나(26~30랭크부터 1만 골드당 0.86% 이하), 1.2%형·3.0%형의 남은 구간이 이어집니다. DC 갤러리 ‘모불뎀 효율 비교’ 글의 표와 같은 계산이에요.</p>

<h3>③ 실전 정리: 어디부터 찍나</h3>
<ol class="route-list">
<li><b>0.6%형 5개를 1~5랭크까지</b> — 1만 골드당 10.6%p로 가장 효율이 좋아요. 계열마다 3,000골드로 시작하고 코어는 기어 5 · 공포 8만 듭니다. (자연 1109 · 공학 2109 · 마법 3109 · 질서 4109 · 혼돈 5109)</li>
<li><b>1.2%형 5개를 1~5랭크까지</b> — 1만 골드당 7.4%p. 혼돈 5101(탐욕)은 코어 0으로 10%라 제일 먼저, 나머지는 선행 코어가 5~21개(자연 1102 · 마법 3101 · 질서 4101 · 공학 2102).</li>
<li><b>3.0%형을 1~5랭크까지</b> — 1만 골드당 5.7%p. 여는 길의 코어가 16~48개로 무거워서(마법 3111 16 → 자연 1111 23 → 공학 2111 38 → 혼돈 5111 42 → 질서 4111 48) 코어가 모일 때 하세요.</li>
<li><b>그다음은 위 표 순서대로</b> — 세 형태 6~10랭크(3.0) → 1.2%형 11~15(2.4) → 0.6%형·3.0%형 11~15(2.0) → 1.2%형 16~20(1.71) …</li>
</ol>

<h3>④ 노드별 1랭크까지 비용 (아무것도 안 찍은 상태 기준)</h3>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th>계열(진입 주사위)</th><th>형태</th><th class="r">1랭크</th><th class="r">골드</th><th class="r">코어</th><th></th></tr></thead>
<tbody>
{''.join(first_rows)}
</tbody>
</table>
</div>
<p class="tbl-note">선행 노드를 포함한 비용이에요. 이미 찍어 둔 노드가 있으면 시뮬레이터에서 그만큼 줄어든 금액을 볼 수 있어요.</p>

<h3>⑤ 주의할 점</h3>
<div class="card">
<p class="tbl-note" style="margin:0 0 6px">· <b>포식 스택에는 불릿 대미지가 안 붙는다</b>는 커뮤니티 실측이 있어요. 포식덱이면 모불뎀 우선순위를 낮춰도 됩니다. (아레나까지 볼 거면 150% 이상을 권한다는 글도 있어요.)</p>
<p class="tbl-note" style="margin:0 0 6px">· 태극(7일 임무) · 탐욕(토벌 보상) · 공포(협동 처치 900 + 코어 8) · 공허(아레나 패스)는 특수 해금이라, 해당 조건이 안 되어 있으면 그 계열 모불뎀은 잠겨 있어요.</p>
<p class="tbl-note" style="margin:0">· 랭크를 올리면 일정 구간마다 다이스 코어가 붙습니다(위 표의 코어 열). 골드만 보고 달리다 코어에서 막히지 않게 확인하세요.</p>
</div>
</div>

<p style="margin-top:24px"><a class="cta" href="./">시뮬레이터에서 내 트리로 계산하기 →</a></p>
"""

    title = "랜덤다이스2 모불뎀 최적 루트 — 모든 주사위 불렛 대미지 효율 순서 | 다이스트리 팁"
    desc = ("랜덤다이스2(랜다2) 모불뎀(모든 주사위 불렛 대미지) 노드 15개의 구조와 골드 효율 순서, "
            "0.6%형·1.2%형·3.0%형 구간별 최적 루트를 데이터로 계산해 정리했습니다.")
    canonical = f"{SITE}/tips.html"
    jsonld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "랜덤다이스2 모불뎀 최적 루트",
        "inLanguage": "ko",
        "url": canonical,
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "tips.html").write_text(
        B.page_shell(title, desc, canonical, body, jsonld), encoding="utf-8")
    print(f"tips.html: {len(mods)} nodes, {len(bands)} band rows")


if __name__ == "__main__":
    main()
