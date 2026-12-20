# AGENTS.md — 에이전트 작업 지침

이 저장소에서 작업하는 AI 코딩 에이전트(Claude Code, Codex, Cursor 등)를 위한 안내입니다.

## 프로젝트 한 줄 요약

**랜덤다이스2 다이스트리 시뮬레이터** — 프레임워크 없는 정적 웹사이트.
`main` 브랜치 루트를 GitHub Pages로 배포한다. (https://gjm1128.github.io/rd2-dice-tree/)

## 절대 규칙

1. **`data.js`는 생성 파일이다.** 직접 편집하지 않는다. 데이터는 rd2-lab.com 공개 데이터셋에서 나오며, 갱신 스크립트(`dice-tree-sim/update_pipeline.py`, 작업 공간)로 다시 만든다.
2. **빌드 도구 · 번들러 · 외부 CDN을 새로 들이지 않는다.** `index.html` 한 파일(CSS · JS 인라인) 구조를 유지한다. 오프라인에서도 열려야 한다.
3. **UI 문구는 한국어.** 모바일(390×844) 우선으로 설계되어 있고, 루트에 `<html lang="ko" data-wide>`를 유지한다.
4. **버전 문자열은 네 곳에 있다.** 데이터 갱신 시 함께 바꾼다:
   - `data.js`의 `"version"`
   - `index.html`의 `<title>`과 `<meta name="description">` (`v1.2.4`, `258개`)
   - `guide.html`의 `게임 v1.2.4 기준` 문구
   - (표시용) `index.html`의 `#sumNodes` 초기값 `5/258`
5. **`ads.txt`의 `pub-...`는 사용자 애드센스 ID로만 바꾼다.** 임의의 값으로 채우지 않는다. AdSense 스크립트는 `index.html` · `guide.html`의 주석 자리에 있다.
6. **사용자 데이터 · 개인정보를 새로 수집하지 않는다.** 저장은 브라우저 `localStorage`만 사용한다.

## 파일 지도

| 파일 | 역할 |
| --- | --- |
| `index.html` | 시뮬레이터 본체 (약 57KB, CSS + JS 인라인). 캔버스 트리 렌더링, 검색 모달(`#searchModal`), 덱 모달(`#deckModal`), 재화 모달(`#budgetModal`), 초기화 모달(`#resetModal`) |
| `data.js` | 트리 데이터. `window.RD2_DATA = { nodes, edges, version }` |
| `icons/` | 주사위 47종 아이콘 PNG (`<노드 ID>.png`, rd2-wiki 아이콘 세트). `index.html` 캔버스·상세 시트·검색·덱과 `dice/` 페이지가 사용 |
| `credits.html` | 출처·라이선스 안내 (직접 작성한 정적 페이지) |
| `404.html` | GitHub Pages 404 폴백 — `/rd2-dice-tree/`로 이동 |
| `THIRD_PARTY_NOTICES.md` · `licenses/` | 제3자 출처 고지, rd2-wiki MIT 전문(`rd2-wiki-MIT.txt`)·게임 자산 고지(`rd2-wiki-NOTICE.md`). 지우지 말 것 |
| `guide.html` | 사용 가이드 · 5계열 소개 정적 페이지 |
| `dice/` | 주사위 도감 정적 페이지 (`dice/index.html` + `dice/<id>.html` 47종) — `scripts/build_seo_pages.py`로 생성, 직접 편집 금지 |
| `scripts/build_seo_pages.py` | `data.js` → `dice/*.html` + `sitemap.xml` 생성 |
| `decks.json` · `decks.html` | 디시 갤러리에서 모은 추천덱·뜨는덱. `decks.json`을 고치고 `python3 scripts/build_decks_page.py`로 `decks.html` 재생성 |
| `scripts/build_decks_page.py` | `decks.json` → `decks.html` 생성 |
| `tips.html` | 팁 페이지(모불뎀 최적 루트). `scripts/build_tips_page.py`로 `data.js` 수치에서 생성, 직접 편집 금지 |
| `scripts/build_tips_page.py` | `data.js` → `tips.html` 생성 (`pv`·`pa` 수치 사용) |
| `start.html` · `scripts/build_start_page.py` | 초보 가이드 (추천 루트 비용을 `data.js`에서 계산). 직접 편집 금지 |
| `updates.html` · `scripts/build_updates_page.py` | 업데이트 기록. `data-src/changelog.json`과 스크립트의 `SUMMARIES`로 생성 |
| `data-src/changelog.json` | rd2-lab changelog 로컬 사본 |
| `sitemap.xml` · `robots.txt` | 검색엔진 색인용 |
| `privacy.html` | 개인정보처리방침 (AdSense 쿠키 고지) |
| `ads.txt` | AdSense ads.txt 자리 |
| `vercel.json` | Vercel 설정 (`cleanUrls`) |

## index.html 구조 메모

- 상단 HUD: 재화 pill(`#sumGold` · `#sumCore` · `#sumNodes`) + 버튼(`#btnOpenSearch` 🔍 · `#btnDeck` 덱 · `#btnBudget` 재화 · `#btnReset` ↺) + 계열 칩(`#branchChips`)
- 캔버스: `draw()`가 `worldToScreen()`(y 뒤집기: `screenY = -y`)로 그림. `cam = {x, y, scale}`
- 상태: `loadState()` / `saveRanks()` / `saveBudget()` / `saveSpecial()` — `localStorage` 사용
- 해금 계산: `computeUnlockPlan(targetIds)` — 선행 경로 포함 일괄 해금
- 경로 강조: `getAncestorPath(targetId)` → `{nodeSet, edgeSet}` (금색 `#FBBF24` 발광)
- 딥링크: `?node=<id>`로 열면 `focusNode(id, 0.24)`로 해당 노드로 이동 (JS 마지막 부분)
- 덱 딥링크: `?deck=3002,4007,...`로 열면 덱 선택 모달에 그 주사위들이 채워진 채로 열린다 (추천덱 페이지의 "경로 계산" 버튼이 사용)
- 상세 시트: `selectNode(id)` · `renderDetail()` · `focusNode(id)` (모바일에서는 시트에 가리지 않게 카메라 오프셋)
- 계열 색: 1자연 `#34D399` · 2공학 `#F59E0B` · 3마법 `#A78BFA` · 4질서 `#38BDF8` · 5혼돈 `#F43F5E`
- 주사위 아이콘: `ICONS` 맵에 `icons/<id>.png`를 미리 불러 두고, 캔버스에서는 노드 크기가 충분할 때(짧은 변 13px 이상) 둥근 사각형 클립으로 그림. 아이콘이 있으면 이름은 노드 아래, 없으면 예전처럼 안쪽에 표시
- 주사위가 새로 추가되면 `icons/<id>.png`를 추가하고 `dice/` 페이지를 다시 생성한다

## 작업 후 확인

```bash
python3 -m http.server 8000   # 저장소 루트에서
```

- 브라우저 콘솔 에러가 없는지
- 노드 클릭 → 상세 시트 → "경로 포함 일괄 해금" 흐름이 동작하는지
- 모바일 폭(390px)에서 가로 스크롤이 생기지 않는지

## 데이터 갱신 후

`data.js` · `index.html` · `guide.html`을 갱신했으면 잊지 말고:

```bash
python3 scripts/build_seo_pages.py   # dice/*.html, dice/index.html, sitemap.xml 재생성
python3 scripts/build_tips_page.py   # tips.html 수치 재계산
python3 scripts/build_start_page.py  # start.html 초보 루트 비용 재계산
python3 scripts/build_updates_page.py  # updates.html (changelog 기준)
```

## 커밋 · 배포

- 커밋 메시지 접두사: `feat:`, `fix:`, `data:`, `docs:`, `chore:`
- `main`에 push하면 GitHub Pages가 자동 배포된다(보통 30~90초).
- 배포 확인: https://gjm1128.github.io/rd2-dice-tree/data.js 에 새 `"version"`이 들어갔는지 확인.
