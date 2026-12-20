# AGENTS.md — 에이전트 작업 지침

**랜덤다이스2 다이스트리 시뮬레이터** — 프레임워크 없는 정적 사이트. `main` 루트를 GitHub Pages로 배포한다. (https://gjm1128.github.io/rd2-dice-tree/)

## 절대 규칙

1. **`data.js` · `i18n-data.js` · `dice/*.html` · `start/tips/decks/updates.html`은 생성 파일.** 직접 편집하지 않는다. 원천은 `dice-tree-sim/update_pipeline.py` 또는 `scripts/build_*.py`.
2. **빌드 도구·번들러·외부 CDN을 들이지 않는다.** `index.html` 한 파일(CSS·JS 인라인) 구조 유지, 오프라인 동작.
3. **UI 문구는 4개 언어(`ko`·`en`·`ja`·`zh-tw`).** 새 문구는 `i18n.js`의 `STR` 4개 언어에 같은 키로 추가하고, HTML에는 `data-i18n="key"`로 연결한다. 루트 `<html lang="ko">` 기본값 유지. 노드 문구는 `nodeText(n)`·`branchName(b)`로만 읽는다.
4. **버전 문자열** — 데이터 갱신 시 함께 바꾼다 (`update_pipeline.py`가 처리):
   - `data.js`의 `"version"` · `i18n-data.js`
   - `index.html`의 `<title>`·`<meta name="description">` (`v1.2.4`, `258개`), `#sumNodes` 초기값 `` `5/258` ``
   - `guide.html`의 `게임 v1.2.4 기준` 문구
   - `i18n.js`의 버전 문구 · `README.md`의 `(`v1.2.4`, `258개`)`, `**v1.2.4** (258개 노드 · 270개 엣지)`
5. **`ads.txt`의 `pub-...`는 사용자 애드센스 ID로만 바꾼다.** AdSense 스크립트는 `index.html`·`guide.html`의 주석 자리.
6. **개인정보를 수집하지 않는다.** 저장은 브라우저 `localStorage`만.

## 코딩 원칙 (Andrej Karpathy)

- **Think Before Coding** — 바꿀 범위·기존 패턴·부작용을 먼저 읽고 설계한다.
- **Simplicity First** — 가장 단순한 해법. 쓰지 않는 코드·CSS·변수·키를 남기지 않는다.
- **Surgical Changes** — 요청 범위만 정확히 수정한다. 무관한 리팩토링을 섞지 않는다.
- **Goal-Driven Execution** — 완료 기준(빌드 성공, 콘솔 에러 0, 4개 언어 전환, 모바일 390px)을 정하고 검증까지 한다.

## 파일 지도

| 파일 | 역할 |
| --- | --- |
| `index.html` | 시뮬레이터 본체 (캔버스·검색·덱·재화·자동추천·환영·초기화 모달) |
| `data.js` / `i18n-data.js` | 한국어 트리 데이터 / en·ja·zh-tw 노드 텍스트 (둘 다 자동 생성) |
| `i18n.js` | 공용 i18n 런타임(`RD2I18N`) + 4개 언어 `STR` + 언어 전환 UI + `☰` 드로어 주입 |
| `icons/` | 주사위 47종 PNG (`<노드 ID>.png`) |
| `scripts/build_seo_pages.py` | 공용 헬퍼(`page_shell`·`unlock_plan`·`union_plan`·`node_cost`·포맷) + `dice/*.html`·`sitemap.xml` |
| `scripts/build_{tips,start,decks,updates}_page.py` | `tips.html` / `start.html` / `decks.html` / `updates.html` |
| `decks.json` | 추천덱 원본 |
| `decks-data.js` | 추천덱 공용 데이터 `window.RD2_DECKS` (자동 생성, `scripts/build_decks_data.py`) — `decks.html`·`index.html` 마법사가 읽음 |
| `guide.html` · `credits.html` · `privacy.html` | 수기 정적 페이지 |
| `data-src/changelog.json` | rd2-lab changelog 사본 |
| `THIRD_PARTY_NOTICES.md` · `licenses/` | 제3자 고지·라이선스 (지우지 말 것) |
| `404.html` · `sitemap.xml` · `robots.txt` · `ads.txt` · `vercel.json` | 배포·색인 설정 |

## index.html 메모

- HUD: 재화 pill(`#sumGold`·`#sumCore`·`#sumNodes`) + 버튼(`#btnOpenSearch`·`#btnDeck`·`#btnBudget`·`#btnShare`·`#btnReset`·`#btnMenu`) + 계열 칩(`#branchChips`, `data-b`) + 언어 전환(`#langSwitch`)
- 재화 분배 마법사: `#autoModal` → `renderWizard()` (① 추천덱 경로 해금 → ② 남은 재화를 모불뎀 밴드 효율 → 데미지 패시브 효율 순으로 `computeAllocation()`)
- 상태: `loadState()`/`saveRanks()`/`saveBudget()`/`saveSpecial()` — `localStorage` 키 `rd2_ranks`·`rd2_budget`·`rd2_special`·`rd2_welcome_seen`·`rd2_lang`
- 계산: `computeUnlockPlan(ids)`(선행 포함 일괄 해금, `blockedSpecial`은 노드 ID), `getAncestorPath(id)`
- 상세: `selectNode`·`renderDetail`·`focusNode` / 캔버스: `draw()` (`screenY = -y`)
- 딥링크: `?node=<id>`, `?deck=3002,4007,…`, `?t=id:rank,…&sp=…`, `?lang=ko|en|ja|zh-tw`
- 언어 전환 시 `RD2I18N.onLangChange`에서 동적 UI(상세·검색·덱·자동추천·캔버스)를 다시 그린다
- 계열 색: 1자연 `#34D399` · 2공학 `#F59E0B` · 3마법 `#A78BFA` · 4질서 `#38BDF8` · 5혼돈 `#F43F5E`
- 주사위 아이콘: `ICONS` (`icons/<id>.png`). 새 주사위는 아이콘 추가 후 페이지 재생성

## i18n 규칙

- 정적 페이지: 본문 텍스트 `data-i18n="key"`, 속성 `data-i18n-attr="attr:key"`, 노드명/설명 `data-node="id"` + `data-node-field="desc|awk|tgt|ucl"`, 계열명 `data-branch="n"`, 치환값 `data-var-x="…"` (`{x}`).
- `i18n.js`의 `STR` 4개 언어는 키·플레이스홀더가 같아야 한다. `t(key, vars)`는 `{name}` 치환.
- 노드 문구: ko는 `DATA`(한국어) 원문, en/ja/zh-tw는 `RD2_I18N_DATA[lang].nodes[id] = [name, desc, awk, tgt, ucl]`.

## 작업 후 확인

```bash
python3 -m http.server 8000
```

- 브라우저 콘솔 에러 0 · `?lang=en|ja|zh-tw`에서 콘텐츠·내비 전환 확인
- 노드 클릭 → 상세 → "경로 포함 일괄 해금" 흐름
- 모바일 390px 가로 스크롤 없음

## 데이터 갱신 후

```bash
python3 scripts/build_seo_pages.py
python3 scripts/build_tips_page.py
python3 scripts/build_start_page.py
python3 scripts/build_updates_page.py
python3 scripts/build_decks_page.py
python3 scripts/build_decks_data.py
```

## 커밋·배포

- 커밋 접두사: `feat:`, `fix:`, `data:`, `docs:`, `chore:`
- `main` push → GitHub Pages 자동 배포(30~90초). 확인: https://gjm1128.github.io/rd2-dice-tree/data.js 의 `"version"`.
