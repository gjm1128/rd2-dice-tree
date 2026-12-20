#!/usr/bin/env python3
"""decks.json → 추천덱 페이지(decks.html) 생성.

디시인사이드 랜덤 다이스 2 마이너 갤러리에서 모은 추천덱·뜨는덱 목록(decks.json)을
정적 HTML 페이지로 렌더링한다. decks.json을 고친 뒤 실행:

    python3 scripts/build_decks_page.py
"""
import html
import json
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402  (data.js 로드·CSS·page_shell 재사용)

SITE = B.SITE
DICE = {n["name"]: n for n in B.NODES if n.get("t") == "DICE"}
DC_URL = "https://gall.dcinside.com/mgallery/board/view/?id=randomdice2&no="

EXTRA_CSS = """
<style>
.deck-card{margin-top:12px}
.deck-head{display:flex;align-items:center;gap:8px;font-size:17px;font-weight:700}
.deck-head .role{font-size:12px;font-weight:600;border-radius:999px;padding:2px 8px;border:1px solid rgba(148,163,184,.4);color:#CBD5E1}
.dice-row{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.dice-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:999px;border:1px solid rgba(148,163,184,.3);color:#F1F5F9;font-size:14px;text-decoration:none}
.dice-chip:hover{text-decoration:none;border-color:#38BDF8}
.dice-chip img{width:26px;height:26px;border-radius:6px;object-fit:contain}
.deck-note{font-size:13px;color:#94A3B8;margin:6px 0}
.deck-links{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}
.deck-links .cta{margin-top:0;padding:8px 12px;font-size:13px}
.deck-src{font-size:12px;color:#94A3B8}
.deck-src a{color:#94A3B8}
.deck-cost{font-size:13px;color:#CBD5E1;margin:6px 0 0}
.deck-cost b{color:#94A3B8;font-weight:600}
.deck-fit{margin-left:6px;font-weight:700}
.deck-fit.ok{color:#34D399}
.deck-fit.lack{color:#F87171}
</style>
"""


def deck_unlock_total(ids):
    """덱의 주사위들을 0에서 해금할 때 필요한 선행 노드 포함 총비용(유니온)."""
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
    special = {}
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
        for k, v in c["special"].items():
            special[k] = special.get(k, 0) + v
    return gold, core, special, blocked


def deck_card(deck):
    chips = []
    ids = []
    for name in deck.get("dice", []):
        n = DICE.get(name)
        if not n:
            continue
        ids.append(n["id"])
        chips.append(
            f'<a class="dice-chip" href="dice/{n["id"]}.html">'
            f'<img src="icons/{n["id"]}.png" alt="" width="26" height="26" loading="lazy">'
            f'{html.escape(name)}</a>'
        )
    src = deck.get("source") or {}
    post_no = src.get("post_no", "")
    if post_no:
        meta = " · ".join(x for x in [
            src.get("date", ""),
            f'추천 {src["votes"]}' if src.get("votes") is not None else "",
            f'조회 {src["views"]:,}' if src.get("views") else "",
        ] if x)
        src_html = (
            f'<div class="deck-src">출처: <a href="{DC_URL}{html.escape(post_no)}" target="_blank" rel="noopener">'
            f'{html.escape(src.get("title", "갤러리 글"))}</a>{" (" + meta + ")" if meta else ""}</div>'
        )
    else:
        src_html = ""
    note = deck.get("note", "").strip()
    note_html = f'<p class="deck-note">{html.escape(note)}</p>' if note else ""
    deck_param = ",".join(ids)
    cta = (
        f'<a class="cta" href="./?deck={deck_param}">시뮬레이터에서 경로 계산 →</a>'
        if ids else ""
    )
    cost_html = ""
    if ids:
        gold, core, special, blocked = deck_unlock_total(ids)
        bits = [f"골드 {gold:,}", f"코어 {core:,}"]
        for k, v in special.items():
            bits.append(f"{B.SPECIAL.get(k, k)} {v:,}")
        extra = (" · 특수 해금: " + ", ".join(blocked)) if blocked else ""
        cost_html = (
            f'<div class="deck-cost" data-gold="{gold}" data-core="{core}"'
            f' data-special="{html.escape(",".join(blocked))}">'
            f'<b>0에서 전부 해금:</b> {" · ".join(bits)}{extra}</div>'
        )
    return (
        '<div class="card deck-card">'
        f'<div class="deck-head">{html.escape(deck.get("name", "덱"))}'
        f'<span class="role">{html.escape(deck.get("role", ""))}</span></div>'
        f'<div class="dice-row">{"".join(chips)}</div>'
        f'{note_html}'
        f'{cost_html}'
        f'<div class="deck-links">{cta}{src_html}</div>'
        '</div>'
    )


def main():
    data = json.loads((ROOT / "decks.json").read_text(encoding="utf-8"))
    decks = data.get("decks", [])
    updated = data.get("updated", "")
    roles = ["서폿", "딜러"]
    parts = [
        EXTRA_CSS,
        '<p class="crumb"><a href="./">시뮬레이터</a> › 추천덱</p>',
        f'<h1>랜덤다이스2 추천덱 · 뜨는덱</h1>',
        f'<p class="lead">디시인사이드 랜덤 다이스 2 마이너 갤러리에서 화제인 덱을 모았습니다 · '
        f'{html.escape(updated)} 정리 · 데이터 v{B.VERSION} 기준</p>',
        '<p class="lead" style="font-size:13px">갤러리 글에서 옮긴 것이라 패치에 따라 달라질 수 있어요. '
        '각 덱의 원문 링크를 함께 확인하세요. 매일 오전 9시·오후 1시에 갤러리를 다시 보고 갱신합니다.</p>'
        '<p class="lead" style="font-size:13px">각 덱 아래 <b>0에서 전부 해금</b> 비용은 선행 노드까지 포함한 총액이에요. '
        '시뮬레이터 상단 ‘재화’에 보유 골드·코어를 입력해 두면 내 재화로 되는지도 함께 표시돼요.</p>',
    ]
    for role in roles:
        group = [d for d in decks if d.get("role") == role]
        if not group:
            continue
        parts.append(f'<h2>{html.escape(role)} 덱 ({len(group)})</h2>')
        parts += [deck_card(d) for d in group]
    other = [d for d in decks if d.get("role") not in roles]
    if other:
        parts.append(f'<h2>기타 ({len(other)})</h2>')
        parts += [deck_card(d) for d in other]
    parts.append('<p style="margin-top:24px"><a class="cta" href="./">시뮬레이터 열기 →</a></p>')
    parts.append("""<script>
(function(){
  try{
    var b=JSON.parse(localStorage.getItem('rd2_budget')||'{}');
    var bg=(b.gold===''||b.gold==null||isNaN(+b.gold))?null:+b.gold;
    var bc=(b.core===''||b.core==null||isNaN(+b.core))?null:+b.core;
    if(bg===null&&bc===null)return;
    document.querySelectorAll('.deck-cost').forEach(function(el){
      if(el.dataset.special)return;
      var g=+el.dataset.gold,c=+el.dataset.core,lack=[];
      if(bg!==null&&g>bg)lack.push('골드 '+Math.round(g-bg).toLocaleString());
      if(bc!==null&&c>bc)lack.push('코어 '+Math.round(c-bc).toLocaleString());
      var s=document.createElement('span');
      s.className='deck-fit '+(lack.length?'lack':'ok');
      s.textContent=lack.length?('내 재화로 '+lack.join(' · ')+' 부족'):'✓ 내 재화로 가능';
      el.appendChild(s);
    });
  }catch(e){}
})();
</script>""")

    title = "랜덤다이스2 추천덱 · 뜨는덱 (디시 갤러리 정리)"
    desc = ("랜덤다이스2(랜다2) 디시인사이드 마이너 갤러리에서 화제인 추천덱·뜨는덱을 모은 목록입니다. "
            "덱별 주사위 구성과 해금 경로를 시뮬레이터에서 바로 계산합니다.")
    canonical = f"{SITE}/decks.html"
    jsonld = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": title,
        "url": canonical,
        "inLanguage": "ko",
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "decks.html").write_text(
        B.page_shell(title, desc, canonical, "\n".join(parts), jsonld, root=""), encoding="utf-8")
    print(f"decks.html: {len(decks)} decks")


if __name__ == "__main__":
    main()
