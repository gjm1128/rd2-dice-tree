#!/usr/bin/env python3
"""data.js → 주사위 도감 정적 페이지(dice/) + sitemap.xml 생성.
다른 build_*.py가 함께 쓰는 공용 헬퍼(page_shell · 비용 계산 · 포맷)도 여기 있다.

사용: python3 scripts/build_seo_pages.py
"""
import html
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://gjm1128.github.io/rd2-dice-tree"
TODAY = date.today().isoformat()

raw = (ROOT / "data.js").read_text(encoding="utf-8")
m = re.search(r"window\.RD2_DATA\s*=\s*(\{.*\})\s*;?\s*$", raw, re.S)
DATA = json.loads(m.group(1))
NODES = DATA["nodes"]
VERSION = DATA.get("version", "")
NODE = {n["id"]: n for n in NODES}

BRANCH = {1: "자연", 2: "공학", 3: "마법", 4: "질서", 5: "혼돈"}
BRANCH_COLOR = {1: "#0BA36B", 2: "#E67700", 3: "#7048E8", 4: "#3182F6", 5: "#E03131"}
TYPE = {"DICE": "주사위", "DICE_RUNE": "룬", "PLAYER_PASSIVE": "패시브", "PERK": "특전"}
SPECIAL = {
    "CORE_SOLAR": "태양 코어",
    "CORE_GEAR_SECOND": "기어 2차 코어",
    "CORE_EXTREME": "극한의 코어",
    "CORE_TRANSMUTE": "연성 코어",
    "CORE_PANIC": "대공황 코어",
}

# 상단 내비게이션 (href 접미사, i18n key, 한국어 라벨, 좁은 화면 숨김)
CORE_NAV = [
    ("", "nav.sim", "시뮬레이터", False),
    ("start.html", "nav.startShort", "초보", True),
    ("decks.html", "nav.decks", "추천덱", True),
    ("dice/", "nav.diceShort", "도감", False),
]


def txt(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def esc(s):
    return html.escape(txt(s), quote=True)


def num(x):
    return f"{int(x or 0):,}"


def fnum(x):
    x = float(x)
    return f"{x:.1f}" if x == int(x) else f"{x:g}"


def node_cost(n, rank=1):
    """rank까지 올리는 데 드는 비용(골드·코어·특수 코어)."""
    if n.get("base") or n.get("free"):
        return {"gold": 0, "core": 0, "special": {}}
    gc = n.get("gc") or []
    cc = n.get("cc") or []
    gold = core = 0
    special = {}
    if not gc and not cc:
        gold = n.get("ug") or 0
        if n.get("cr") == "NODE_STONE":
            core = n.get("ucore") or 0
        elif (n.get("ucore") or 0) > 0:
            special[n.get("cr")] = n["ucore"]
    else:
        for i in range(min(rank, n.get("mr", 1))):
            gold += gc[i] if i < len(gc) else 0
            c = cc[i] if i < len(cc) else 0
            if n.get("cr") == "NODE_STONE":
                core += c
            elif c:
                special[n["cr"]] = special.get(n["cr"], 0) + c
    return {"gold": gold, "core": core, "special": special}


def _collect_needed(target_ids):
    """대상 노드들에 필요한 선행 노드 전체와 최소 랭크."""
    needed = {}
    stack = [(tid, 1) for tid in target_ids]
    while stack:
        nid, r = stack.pop()
        if needed.get(nid, 0) >= r:
            continue
        needed[nid] = r
        n = NODE.get(nid)
        if not n:
            continue
        for p in n.get("in", []):
            stack.append((p, 1))
        for req in n.get("rr") or []:
            stack.append((req["node_id"], req["rank"]))
    return needed


def union_plan(target_ids):
    """여러 노드를 한 번에 열 때의 선행 포함 총비용(유니온). blocked는 노드 ID 목록."""
    gold = core = 0
    special = {}
    blocked = []
    for nid, r in _collect_needed(target_ids).items():
        n = NODE[nid]
        if n.get("base"):
            continue
        if n.get("free"):
            if nid not in blocked:
                blocked.append(nid)
            continue
        c = node_cost(n, max(1, r))
        gold += c["gold"]
        core += c["core"]
        for k, v in c["special"].items():
            special[k] = special.get(k, 0) + v
    return {"gold": gold, "core": core, "special": special, "blocked": blocked}


def unlock_plan(target_id):
    """대상 노드 하나를 해금할 때 필요한 선행 노드 행과 총비용."""
    rows = []
    gold = core = 0
    special = {}
    blocked = []
    for nid, r in _collect_needed([target_id]).items():
        n = NODE[nid]
        if n.get("base"):
            rows.append({"n": n, "rank": 1, "gold": 0, "core": 0, "special": {}, "base": True})
            continue
        if n.get("free"):
            blocked.append(nid)
            rows.append({"n": n, "rank": 1, "gold": 0, "core": 0, "special": {}, "free": True})
            continue
        c = node_cost(n, max(1, r))
        gold += c["gold"]
        core += c["core"]
        for k, v in c["special"].items():
            special[k] = special.get(k, 0) + v
        rows.append({"n": n, "rank": max(1, r), "gold": c["gold"], "core": c["core"], "special": c["special"]})
    rows.reverse()
    return {"rows": rows, "gold": gold, "core": core, "special": special, "blocked": blocked}


CSS = """
:root{color-scheme:light}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#F2F4F6;color:#191F28;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans TC",sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:#3182F6;text-decoration:none}
a:hover{text-decoration:underline}
.topbar{position:sticky;top:0;z-index:40;background:rgba(242,244,246,.82);backdrop-filter:saturate(1.4) blur(16px);-webkit-backdrop-filter:saturate(1.4) blur(16px);border-bottom:1px solid rgba(25,31,40,.06)}
.topbar-in{max-width:760px;margin:0 auto;padding:10px 18px}
nav.top{display:flex;align-items:center;gap:2px;width:100%;min-width:0}
nav.top a.top-link{display:inline-flex;align-items:center;min-height:38px;padding:0 12px;border-radius:12px;font-size:14px;font-weight:600;color:#4E5968;white-space:nowrap}
nav.top a.top-link:hover{background:rgba(25,31,40,.05);text-decoration:none;color:#191F28}
nav.top .top-spring{flex:1;min-width:4px}
.menu-btn{appearance:none;flex-shrink:0;margin-left:8px;width:40px;height:40px;border-radius:14px;border:0;background:#FFFFFF;color:#191F28;font-size:18px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(25,31,40,.06),0 0 0 1px rgba(25,31,40,.04);transition:background .15s,transform .1s}
.menu-btn:hover{background:#F9FAFB}
.menu-btn:active{transform:scale(.95)}
.wrap{max-width:760px;margin:0 auto;padding:26px 18px 56px}
.crumb{font-size:13px;color:#8B95A1;margin:0 0 12px}
.crumb a{color:#4E5968}
h1{font-size:26px;font-weight:800;letter-spacing:-.02em;margin:0 0 6px;line-height:1.3;color:#191F28}
h1 .sub{font-size:15px;color:#8B95A1;font-weight:600}
h2{font-size:18px;font-weight:700;letter-spacing:-.01em;color:#191F28;margin:28px 0 10px}
.lead{color:#4E5968;font-size:15px;margin:0 0 16px}
.card{background:#FFFFFF;border-radius:20px;padding:20px 22px;margin-top:10px;box-shadow:0 1px 2px rgba(25,31,40,.04),0 0 0 1px rgba(25,31,40,.03)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.stat{background:#F2F4F6;border-radius:14px;padding:10px 12px}
.stat b{display:block;font-size:12px;color:#8B95A1;font-weight:600}
.stat span{font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}
table{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}
th,td{padding:10px 6px;border-bottom:1px solid #F2F4F6;text-align:left;vertical-align:top}
th{font-size:12px;color:#8B95A1;font-weight:600;border-bottom:1px solid #E5E8EB}
tbody tr:last-child td{border-bottom:none}
td.r,th.r{text-align:right;font-variant-numeric:tabular-nums}
.total{font-weight:700;color:#191F28}
.total td{border-top:1px solid #E5E8EB}
.tag{display:inline-block;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:#F2F4F6;color:#4E5968;margin:0 6px 6px 0}
.cta{display:inline-flex;align-items:center;gap:6px;margin-top:18px;padding:12px 18px;border-radius:14px;background:#3182F6;color:#FFFFFF;font-size:15px;font-weight:700}
.cta:hover{background:#1B64DA;text-decoration:none}
.post{background:#FFFFFF;border-radius:16px;padding:14px 16px;margin-top:8px;box-shadow:0 1px 2px rgba(25,31,40,.04),0 0 0 1px rgba(25,31,40,.03)}
.post .nm{font-weight:700;color:#191F28}
.post .nm img{width:28px;height:28px;border-radius:8px;object-fit:contain;vertical-align:-7px;margin-right:8px}
.post .ds{font-size:13px;color:#4E5968;margin-top:4px}
.dice-art{float:right;width:88px;height:88px;border-radius:20px;background:#F2F4F6;object-fit:contain;margin:0 0 8px 14px}
.desc{margin:0;white-space:pre-line}
.note{font-size:12px;color:#8B95A1;margin:10px 0 0}
.note-gold{font-size:13px;font-weight:600;color:#1B64DA;margin:10px 0 0}
.small{font-size:13px;color:#8B95A1}
footer{margin-top:40px;font-size:12px;color:#8B95A1;line-height:1.8}
footer a{color:#8B95A1}
footer a:hover{color:#4E5968}
@media (max-width:640px){
  nav.top a.opt-wide{display:none}
  .topbar-in{padding:8px 12px}
  .wrap{padding:20px 16px 48px}
  .card{padding:18px 16px;border-radius:18px}
  h1{font-size:23px}
}
"""


def nav_html(root=""):
    home = root or "./"
    links = []
    for href, key, label, opt in CORE_NAV:
        url = home if href == "" else root + href
        cls = "top-link opt-wide" if opt else "top-link"
        links.append(f'<a class="{cls}" href="{url}" data-i18n="{key}">{label}</a>')
    return ('<header class="topbar"><div class="topbar-in"><nav class="top" aria-label="Main">'
            + "".join(links)
            + '<span class="top-spring"></span>'
            + '<span class="lang-switch" id="langSwitch" role="group" aria-label="Language"></span>'
            + '<button type="button" class="menu-btn" id="btnMenu" aria-label="메뉴" aria-expanded="false"'
              ' aria-controls="rd2Drawer" data-i18n-attr="aria-label:nav.menu">☰</button>'
            + '</nav></div></header>')


def foot_html(root=""):
    return (f'<footer><span data-i18n="foot.unofficial">비공식 팬메이드</span> · '
            f'<span data-i18n="foot.data">데이터</span> 랜덤다이스2 v{VERSION} '
            f'(<a href="https://rd2-lab.com" rel="noopener">rd2-lab.com</a>) · '
            f'<span data-i18n="foot.icons">아이콘</span> '
            f'<a href="https://github.com/NatsuYukiowob/rd2-wiki" rel="noopener">rd2-wiki</a> (MIT) · '
            f'<a href="{root}credits.html" data-i18n="foot.credits">출처·라이선스</a> · '
            f'<span data-i18n="foot.disclaimer">111percent 무관</span></footer>')


def page_shell(title, desc, canonical, body, jsonld=None, og_image=None, root="", body_attr="",
               title_key=None, desc_key=None, title_vars=""):
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>\n' if jsonld else ""
    og_img = f'<meta property="og:image" content="{esc(og_image)}">\n' if og_image else ""
    t_attr = f' data-i18n="{title_key}"{title_vars}' if title_key else ""
    d_attr = f' data-i18n-attr="content:{desc_key}"' if desc_key else ""
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title{t_attr}>{esc(title)}</title>
<meta name="description" content="{esc(desc)}"{d_attr}{title_vars}>
<link rel="canonical" href="{canonical}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="article">
<meta property="og:site_name" content="랜덤다이스2 다이스트리 시뮬레이터">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{canonical}">
{og_img}<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary">
{ld}<style>{CSS}</style>
</head>
<body{body_attr}>
{nav_html(root)}
<div class="wrap">
{body}
{foot_html(root)}
</div>
<script src="{root}i18n-data.js"></script>
<script src="{root}i18n.js"></script>
</body>
</html>
"""


def _type_cell(n):
    return f'<span data-i18n="type.{n["t"]}">{TYPE.get(n["t"], n["t"])}</span>'


def dice_page(n):
    nid = n["id"]
    plan = unlock_plan(nid)
    ko_name = esc(n["name"])
    bcolor = BRANCH_COLOR.get(n["b"], "#4E5968")
    title = f"랜덤다이스2 {txt(n['name'])} 주사위 — 설명·각성·해금 비용 | 다이스트리 시뮬레이터"
    meta_desc = (f"랜덤다이스2(랜다2) {txt(n['name'])} 주사위의 설명과 7눈 각성, "
                 f"{BRANCH.get(n['b'], '?')} 계열 해금 경로와 총비용(골드 {num(plan['gold'])}, 코어 {num(plan['core'])}).")
    canonical = f"{SITE}/dice/{nid}.html"

    desc_html = (f'<p class="desc" data-node="{nid}" data-node-field="desc">{esc(n["desc"])}</p>'
                 if txt(n.get("desc")) else '<p class="desc" data-i18n="dice.noDesc">설명 없음</p>')
    stats = ""
    if n.get("t") == "DICE":
        stats = f"""
<div class="stats">
  <div class="stat"><b data-i18n="dice.atk">공격력</b><span>{esc(n.get('atk') or '-')}</span></div>
  <div class="stat"><b data-i18n="dice.spd">공격 간격</b><span>{esc(n.get('spd') or '-')}{'s' if n.get('spd') else ''}</span></div>
  <div class="stat"><b data-i18n="dice.tgt">타겟</b><span data-node="{nid}" data-node-field="tgt">{esc(n.get('tgt') or '-')}</span></div>
</div>"""
    awk_html = (f'<h2 data-i18n="dice.awk">7눈 각성</h2><div class="card">'
                f'<p class="desc" data-node="{nid}" data-node-field="awk">{esc(n["awk"])}</p></div>') if txt(n.get("awk")) else ""

    rows = []
    for r in plan["rows"]:
        rn = r["n"]
        rname = f'<span data-node="{rn["id"]}">{esc(rn["name"])}</span>'
        if r.get("base"):
            rows.append(f'<tr><td>{rname}</td><td data-i18n="dice.base">기본 지급</td><td class="r">0</td><td class="r">0</td></tr>')
        elif r.get("free"):
            rows.append(f'<tr><td>{rname}</td><td data-i18n="dice.special">특수 해금</td><td class="r">-</td><td class="r">-</td></tr>')
        else:
            rank_txt = f" · Lv.{r['rank']}" if r["rank"] > 1 else " · 1"
            rows.append(f'<tr><td>{rname}</td><td>{_type_cell(rn)}{rank_txt}</td>'
                        f'<td class="r">{num(r["gold"])}</td><td class="r">{num(r["core"])}</td></tr>')
    special_txt = ""
    if plan["special"]:
        parts = " · ".join(f'<span data-i18n="special.{k}">{SPECIAL.get(k, k)}</span> {num(v)}' for k, v in plan["special"].items())
        special_txt = f'<p class="note-gold"><span data-i18n="dice.specialCore">추가 특수 코어:</span> {parts}</p>'
    blocked_txt = ""
    if plan["blocked"]:
        names = " · ".join(f'<span data-node="{bid}">{esc(NODE[bid]["name"])}</span>' for bid in plan["blocked"])
        blocked_txt = (f'<p class="note-gold"><span data-i18n="dice.blocked">※ 특수 해금 필요:</span> '
                       f'{names} <span data-i18n="dice.blockedTail">(비용 미포함)</span></p>')

    next_links = []
    for nid2 in n.get("next", []) or []:
        nn = NODE.get(nid2)
        if not nn:
            continue
        label = f'<span data-node="{nn["id"]}">{esc(nn["name"])}</span>'
        if nn.get("t") == "DICE":
            next_links.append(f'<a class="tag" href="{nn["id"]}.html">{label}</a>')
        else:
            next_links.append(f'<span class="tag">{label}</span>')
    next_html = f'<h2 data-i18n="dice.next">이어지는 노드</h2><div class="card">{"".join(next_links)}</div>' if next_links else ""

    body = f"""<p class="crumb"><a href="../" data-i18n="nav.home">← 시뮬레이터</a> › <a href="./" data-i18n="dice.crumb">주사위 도감</a> › <span data-node="{nid}">{ko_name}</span></p>
<img class="dice-art" src="../icons/{nid}.png" alt="주사위 아이콘" data-i18n-attr="alt:dice.alt" width="88" height="88" loading="lazy">
<h1><span data-node="{nid}">{ko_name}</span> <span class="sub" data-i18n="type.DICE">주사위</span></h1>
<p class="lead"><span style="color:{bcolor};font-weight:700" data-branch="{n["b"]}">{BRANCH.get(n["b"], "?")}</span> · v{VERSION}</p>
<h2 data-i18n="dice.s.desc">설명</h2>
<div class="card">{desc_html}{stats}</div>
{awk_html}
<h2 data-i18n="dice.cost">해금 비용 · 선행 경로</h2>
<div class="card" style="overflow-x:auto">
<table>
<thead><tr><th data-i18n="dice.th.node">노드</th><th data-i18n="dice.th.type">유형</th><th class="r" data-i18n="dice.th.gold">골드</th><th class="r" data-i18n="dice.th.core">코어</th></tr></thead>
<tbody>
{''.join(rows)}
<tr class="total"><td colspan="2" data-i18n="dice.total">합계</td><td class="r">{num(plan['gold'])}</td><td class="r">{num(plan['core'])}</td></tr>
</tbody>
</table>
{special_txt}{blocked_txt}
<p class="note" data-i18n="dice.note">아무것도 안 해금한 상태 기준 · 최대 랭크 비용은 시뮬레이터에서</p>
</div>
{next_html}
<a class="cta" href="../?node={nid}"><span data-i18n="dice.ctaPrefix">시뮬레이터에서</span> <span data-node="{nid}">{ko_name}</span> <span data-i18n="dice.ctaSuffix">경로 계산 →</span></a>"""

    jsonld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "랜덤다이스2 다이스트리 시뮬레이터", "item": f"{SITE}/"},
            {"@type": "ListItem", "position": 2, "name": "주사위 도감", "item": f"{SITE}/dice/"},
            {"@type": "ListItem", "position": 3, "name": txt(n["name"]), "item": canonical},
        ],
    }
    body_attr = f' data-dice-id="{nid}" data-branch-id="{n["b"]}" data-gold="{plan["gold"]}" data-core="{plan["core"]}"'
    return page_shell(title, meta_desc, canonical, body, jsonld, og_image=f"{SITE}/icons/{nid}.png", root="../", body_attr=body_attr)


def dice_index_page(dice):
    total = len(dice)
    title = f"랜덤다이스2 주사위 도감 — 전체 {total}종"
    desc = f"랜덤다이스2 주사위 {total}종. 계열별 설명·7눈 각성·해금 비용."
    canonical = f"{SITE}/dice/"
    parts = ['<h1 data-i18n="dice.index.h1">랜덤다이스2 주사위 도감</h1>',
             f'<p class="lead" data-i18n="dice.index.lead" data-var-ver="{VERSION}" data-var-n="{total}">v{VERSION} · 전체 {total}종 · 계열별</p>']
    for b in [1, 2, 3, 4, 5]:
        arr = [n for n in dice if n["b"] == b]
        if not arr:
            continue
        cards = []
        for n in arr:
            p = unlock_plan(n["id"])
            cards.append(
                f'<div class="post"><a class="nm" href="{n["id"]}.html"><img src="../icons/{n["id"]}.png" alt="" width="26" height="26" loading="lazy">'
                f'<span data-node="{n["id"]}">{esc(n["name"])}</span></a>'
                f'<span class="tag" style="margin-left:6px"><span data-i18n="unit.gold">골드</span> {num(p["gold"])} · <span data-i18n="unit.core">코어</span> {num(p["core"])}</span>'
                f'<div class="ds" data-node="{n["id"]}" data-node-field="desc">{esc(n["desc"])}</div></div>')
        parts.append(f'<h2 style="color:{BRANCH_COLOR[b]}"><span data-branch="{b}">{BRANCH[b]}</span> '
                     f'<span data-i18n="dice.branchSuffix">계열</span> ({len(arr)})</h2>' + "".join(cards))
    parts.append('<p style="margin-top:22px"><a class="cta" href="../" data-i18n="decks.ctaAll">시뮬레이터 열기 →</a></p>')

    jsonld = {
        "@context": "https://schema.org", "@type": "CollectionPage", "name": title, "url": canonical,
        "inLanguage": "ko",
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    return page_shell(title, desc, canonical, "\n".join(parts), jsonld, root="../",
                      title_key="dice.index.title", desc_key="dice.index.desc", title_vars=f' data-var-n="{total}"')


def main():
    dice = [n for n in NODES if n.get("t") == "DICE"]
    out = ROOT / "dice"
    out.mkdir(exist_ok=True)
    for n in dice:
        (out / f"{n['id']}.html").write_text(dice_page(n), encoding="utf-8")
    (out / "index.html").write_text(dice_index_page(dice), encoding="utf-8")

    urls = [f"{SITE}/", f"{SITE}/start.html", f"{SITE}/guide.html", f"{SITE}/dice/", f"{SITE}/decks.html",
            f"{SITE}/tips.html", f"{SITE}/updates.html", f"{SITE}/credits.html"]
    urls += [f"{SITE}/dice/{n['id']}.html" for n in dice]
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        pri = "1.0" if u == f"{SITE}/" else ("0.8" if u.endswith("/dice/") else "0.7")
        lines.append(f"  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{pri}</priority></url>")
    lines.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")

    (ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: " + f"{SITE}/sitemap.xml\n", encoding="utf-8")
    print(f"dice pages: {len(dice)} + index, sitemap urls: {len(urls)}")


if __name__ == "__main__":
    main()
