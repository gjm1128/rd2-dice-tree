#!/usr/bin/env python3
"""decks.json → 추천덱 페이지(decks.html) 생성.

사용: python3 scripts/build_decks_page.py
"""
import html
import json
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

import build_seo_pages as B  # noqa: E402

SITE = B.SITE
DICE = {n["name"]: n for n in B.NODES if n.get("t") == "DICE"}
DC_URL = "https://gall.dcinside.com/mgallery/board/view/?id=randomdice2&no="
ROLE_KEY = {"서폿": "decks.role.support", "딜러": "decks.role.dealer"}

EXTRA_CSS = """<style>
.deck-head{display:flex;align-items:center;gap:8px;font-size:17px;font-weight:700}
.deck-head .role{font-size:12px;font-weight:600;border-radius:999px;padding:2px 8px;border:1px solid rgba(148,163,184,.4);color:#CBD5E1}
.dice-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}
.dice-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 5px;border-radius:999px;border:1px solid rgba(148,163,184,.3);color:#F1F5F9;font-size:14px}
.dice-chip:hover{text-decoration:none;border-color:#38BDF8}
.dice-chip img{width:26px;height:26px;border-radius:6px;object-fit:contain}
.deck-note{font-size:13px;color:#94A3B8;margin:6px 0}
.deck-links{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}
.deck-links .cta{margin-top:0;padding:7px 12px;font-size:13px}
.deck-src{font-size:12px;color:#94A3B8}
.deck-src a{color:#94A3B8}
.deck-cost{font-size:13px;color:#CBD5E1;margin:6px 0 0}
.deck-cost b{color:#94A3B8;font-weight:600}
.deck-fit{margin-left:6px;font-weight:700}
.deck-fit.ok{color:#34D399}
.deck-fit.lack{color:#F87171}
</style>"""


def deck_card(i, deck):
    chips, ids = [], []
    for name in deck.get("dice", []):
        n = DICE.get(name)
        if not n:
            continue
        ids.append(n["id"])
        chips.append(
            f'<a class="dice-chip" href="dice/{n["id"]}.html">'
            f'<img src="icons/{n["id"]}.png" alt="" width="26" height="26" loading="lazy">'
            f'<span data-node="{n["id"]}">{html.escape(name)}</span></a>')
    src = deck.get("source") or {}
    post_no = src.get("post_no", "")
    src_html = ""
    if post_no:
        meta = [src.get("date", "")]
        if src.get("votes") is not None:
            meta.append(f'<span data-i18n="decks.votes" data-var-n="{src["votes"]}">추천 {src["votes"]}</span>')
        if src.get("views"):
            meta.append(f'<span data-i18n="decks.views" data-var-n="{src["views"]:,}">조회 {src["views"]:,}</span>')
        meta_txt = " · ".join(x for x in meta if x)
        src_html = (f'<div class="deck-src"><span data-i18n="decks.source">출처:</span> '
                    f'<a href="{DC_URL}{html.escape(post_no)}" target="_blank" rel="noopener">'
                    f'{html.escape(src.get("title", "갤러리 글"))}</a>'
                    f'{" (" + meta_txt + ")" if meta_txt else ""}</div>')

    note = deck.get("note", "").strip()
    note_html = f'<p class="deck-note" data-i18n="decks.d{i}.note">{html.escape(note)}</p>' if note else ""
    cta = f'<a class="cta" href="./?deck={",".join(ids)}" data-i18n="decks.cta">경로 계산 →</a>' if ids else ""

    cost_html = ""
    if ids:
        plan = B.union_plan(ids)
        cost_html = (
            f'<div class="deck-cost" data-gold="{plan["gold"]}" data-core="{plan["core"]}"'
            f' data-special="{html.escape(",".join(plan["blocked"]))}">'
            f'<b data-i18n="decks.cost">0에서 전부 해금:</b> '
            f'<span data-i18n="unit.gold">골드</span> {plan["gold"]:,} · <span data-i18n="unit.core">코어</span> {plan["core"]:,}'
            + "".join(f' · <span data-i18n="special.{k}">{B.SPECIAL.get(k, k)}</span> {v:,}' for k, v in plan["special"].items())
            + ("".join(f' · <span data-node="{bid}">{html.escape(B.NODE[bid]["name"])}</span>' for bid in plan["blocked"]))
            + "</div>")

    role = deck.get("role", "")
    role_key = ROLE_KEY.get(role)
    role_attr = f' data-i18n="{role_key}"' if role_key else ""
    return (
        '<div class="card">'
        f'<div class="deck-head"><span data-i18n="decks.d{i}.name">{html.escape(deck.get("name", "덱"))}</span>'
        f'<span class="role"{role_attr}>{html.escape(role)}</span></div>'
        f'<div class="dice-row">{"".join(chips)}</div>'
        f'{note_html}{cost_html}'
        f'<div class="deck-links">{cta}{src_html}</div>'
        '</div>')


def main():
    data = json.loads((ROOT / "decks.json").read_text(encoding="utf-8"))
    decks = data.get("decks", [])
    updated = data.get("updated", "")
    parts = [
        EXTRA_CSS,
        '<p class="crumb"><a href="./" data-i18n="nav.home">← 시뮬레이터</a> › <span data-i18n="decks.crumb">추천덱</span></p>',
        '<h1 data-i18n="decks.h1">추천덱 · 뜨는덱</h1>',
        f'<p class="lead" data-i18n="decks.lead" data-var-updated="{html.escape(updated)}" data-var-ver="{B.VERSION}">'
        f'DC 갤러리 화제 덱 · {html.escape(updated)} 정리 · 데이터 v{B.VERSION}</p>',
        '<p class="small" data-i18n="decks.note1">원문 링크 확인 · 패치로 달라질 수 있음</p>',
        '<p class="small" style="margin-top:0" data-i18n="decks.note2">비용은 선행 포함 0 기준 · 내 재화 가능 여부는 시뮬레이터 ‘재화’에 입력</p>',
    ]
    indexed = list(enumerate(decks))
    for role, role_ko in [("서폿", "서폿"), ("딜러", "딜러")]:
        group = [(i, d) for i, d in indexed if d.get("role") == role]
        if not group:
            continue
        parts.append(f'<h2><span data-i18n="{ROLE_KEY[role]}">{role_ko}</span> '
                     f'<span data-i18n="decks.deckWord">덱</span> ({len(group)})</h2>')
        parts += [deck_card(i, d) for i, d in group]
    other = [(i, d) for i, d in indexed if d.get("role") not in ("서폿", "딜러")]
    if other:
        parts.append(f'<h2><span data-i18n="decks.h2.other">기타</span> ({len(other)})</h2>')
        parts += [deck_card(i, d) for i, d in other]
    parts.append('<p style="margin-top:22px"><a class="cta" href="./" data-i18n="decks.ctaAll">시뮬레이터 열기 →</a></p>')
    parts.append("""<script>
(function(){
  function applyFit(){
    try{
      var b=JSON.parse(localStorage.getItem('rd2_budget')||'{}');
      var bg=(b.gold===''||b.gold==null||isNaN(+b.gold))?null:+b.gold;
      var bc=(b.core===''||b.core==null||isNaN(+b.core))?null:+b.core;
      document.querySelectorAll('.deck-fit').forEach(function(el){el.remove();});
      if(bg===null&&bc===null)return;
      document.querySelectorAll('.deck-cost').forEach(function(el){
        if(el.dataset.special)return;
        var g=+el.dataset.gold,c=+el.dataset.core,lack=[];
        if(bg!==null&&g>bg)lack.push(RD2I18N.t('unit.gold')+' '+Math.round(g-bg).toLocaleString('en-US'));
        if(bc!==null&&c>bc)lack.push(RD2I18N.t('unit.core')+' '+Math.round(c-bc).toLocaleString('en-US'));
        var s=document.createElement('span');
        s.className='deck-fit '+(lack.length?'lack':'ok');
        s.textContent=lack.length?RD2I18N.t('decks.fit.lack',{lack:lack.join(' · ')}):RD2I18N.t('decks.fit.ok');
        el.appendChild(s);
      });
    }catch(e){}
  }
  RD2I18N.onLangChange(applyFit);
  applyFit();
})();
</script>""")

    title = "랜덤다이스2 추천덱 · 뜨는덱 (디시 갤러리 정리)"
    desc = "랜덤다이스2 디시인사이드 갤러리 화제 추천덱·뜨는덱. 덱별 구성과 해금 비용을 시뮬레이터에서 바로 계산."
    canonical = f"{SITE}/decks.html"
    jsonld = {
        "@context": "https://schema.org", "@type": "CollectionPage", "name": title, "url": canonical,
        "inLanguage": "ko",
        "isPartOf": {"@type": "WebSite", "name": "랜덤다이스2 다이스트리 시뮬레이터", "url": f"{SITE}/"},
    }
    (ROOT / "decks.html").write_text(
        B.page_shell(title, desc, canonical, "\n".join(parts), jsonld, root="",
                     title_key="decks.title", desc_key="decks.desc"), encoding="utf-8")
    print(f"decks.html: {len(decks)} decks")


if __name__ == "__main__":
    main()
