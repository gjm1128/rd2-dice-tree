# 🎲 랜덤다이스2 다이스트리 시뮬레이터

랜덤다이스2 다이스트리(주사위 트리)를 미리 계산해 보는 비공식 팬메이드 정적 웹사이트.

- 사이트: https://gjm1128.github.io/rd2-dice-tree/
- 데이터: **v1.2.4** (258개 노드 · 270개 엣지) · [rd2-lab.com](https://rd2-lab.com) 공개 JSON
- 아이콘: [rd2-wiki](https://github.com/NatsuYukiowob/rd2-wiki) `data/icons` (원저작권 111percent)
- 111percent와 무관한 비공식 팬 프로젝트.

## 주요 기능

- **전체 트리 캔버스** — 5계열(자연·공학·마법·질서·혼돈) 전체 258개 노드, 핀치 줌·팬
- **경로 자동 계산** — 노드 선택 시 선행 경로 포함 골드·코어 계산, 일괄 해금
- **덱 빠른 해금** — 주사위 최대 5개 → 최단 해금 경로·총비용
- **재화 비교·특수 해금** — 보유 골드/코어 대비 부족량, 특수 주사위 체크
- **재화 분배 마법사** — ① 목표 추천덱 경로 해금 → ② 남은 재화를 모불뎀·데미지 패시브 효율 순으로 자동 분배
- **검색** — 이름·효과·각성 검색, 딥링크 `?node=`, `?deck=`
- **저장·공유** — `localStorage` 저장(서버 없음), 🔗 링크 공유(`?t=…&sp=…`)
- **4개 언어** — 한국어·English·日本語·繁體中文 (`?lang=` 또는 상단 `KO | EN | JA | 繁中`)

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 시뮬레이터 본체 (CSS·JS 인라인, 프레임워크·CDN 없음) |
| `data.js` | 한국어 트리 데이터 `window.RD2_DATA = { nodes, edges, version }` — **자동 생성, 직접 수정 금지** |
| `i18n-data.js` | en/ja/zh-tw 노드 텍스트 `window.RD2_I18N_DATA` — **자동 생성, 직접 수정 금지** |
| `i18n.js` | 공용 i18n 런타임 + 4개 언어 UI 문구(`STR`) + 언어 전환 UI |
| `icons/` | 주사위 47종 PNG (`<노드 ID>.png`) |
| `decks.json` · `decks.html` | 추천덱 목록·페이지 (`scripts/build_decks_page.py`) |
| `decks-data.js` | 추천덱 공용 데이터 (`scripts/build_decks_data.py`) — 시뮬레이터 재화 분배 마법사용 |
| `tips.html` | 모불뎀 최적 루트 (`scripts/build_tips_page.py`) |
| `start.html` | 초보 가이드 (`scripts/build_start_page.py`) |
| `updates.html` | 업데이트 기록 (`scripts/build_updates_page.py`) |
| `dice/` | 주사위 도감 47종 + `dice/index.html` (`scripts/build_seo_pages.py`) |
| `guide.html` · `credits.html` · `privacy.html` | 가이드·출처·개인정보 (수기 정적 페이지) |
| `404.html` · `sitemap.xml` · `robots.txt` | Pages 폴백·색인 |
| `scripts/build_seo_pages.py` | 공용 헬퍼(`page_shell`, 비용 계산, 포맷) + `dice/*.html`·`sitemap.xml` 생성 |
| `scripts/build_{tips,start,decks,updates}_page.py` | 각 정적 페이지 생성 |
| `data-src/changelog.json` | rd2-lab changelog 사본 |
| `THIRD_PARTY_NOTICES.md` · `licenses/` | 제3자 고지·라이선스 전문 |
| `AGENTS.md` · `CLAUDE.md` | 코딩 에이전트 작업 지침 |
| `ads.txt` · `vercel.json` | 애드센스 자리 / Vercel 설정 |

## i18n

- 언어 결정: URL `?lang=` → `localStorage('rd2_lang')` → `ko`. 전환 시 저장·`<html lang>`·내부 링크 `?lang=` 동기화.
- `data.js`의 한국어 필드는 그대로(하위 호환). `i18n-data.js`는 `en`/`ja`/`zh-tw`의 `branches`(1~5 계열명)와 `nodes[id] = [name, desc, awk, tgt, ucl]`.
- 정적 페이지 문구는 `data-i18n="key"`(텍스트)·`data-i18n-attr="attr:key"`·`data-node="id"`·`data-branch="n"` 속성으로 표시하고 `i18n.js`가 치환.
- 문구 추가: `i18n.js`의 `STR` 4개 언어에 같은 키(플레이스홀더 동일) 추가 → HTML에 `data-i18n="key"`.

## 로컬 실행

```bash
python3 -m http.server 8000   # http://localhost:8000
```

빌드 단계 없음.

## 데이터 구조 (`data.js`)

```js
window.RD2_DATA = {
  nodes: [{ id:"3007", b:3, t:"DICE", name:"연금", desc:"…", awk:"…", tgt:"앞",
            x:0, y:0, big:false, base:false, uc:"", ucv:"", ucl:"선행 노드",
            in:["3101"], next:[], mr:1, gc:[], cc:[], ug:0, ucore:8, cr:"NODE_STONE",
            rr:[], free:false, atk:"50", spd:"1.5" /* pv·pa: 패시브 수치 */ }],
  edges: [{ from:"3101", to:"3007" }],
  version: "1.2.4"
};
```

전체 258개 노드. 좌표 `y`는 위쪽이 +.

## 데이터 갱신

작업 공간의 `dice-tree-sim/update_pipeline.py`가 rd2-lab 데이터를 받아 `tree_ko.json`·`i18n_data.json` → `data.js`·`i18n-data.js`를 다시 쓰고, 버전 표기 갱신·아이콘 추가·정적 페이지 재생성을 한다.

## 면책

비공식 팬 프로젝트입니다. 수치는 패치에 따라 다를 수 있으며 게임 권리는 111percent에 있습니다.
