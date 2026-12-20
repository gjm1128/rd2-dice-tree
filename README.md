# 🎲 랜덤다이스2 다이스트리 시뮬레이터

랜덤다이스2(Random Dice 2)의 **다이스트리**(주사위 트리)를 미리 계산해 보는 비공식 팬메이드 웹 시뮬레이터입니다.

- 사이트: https://gjm1128.github.io/rd2-dice-tree/
- 게임 데이터 기준: **v1.2.4** (258개 노드 · 270개 엣지)
- 데이터 출처: [rd2-lab.com](https://rd2-lab.com) 공개 데이터셋
- 주사위 아이콘: [rd2-wiki](https://github.com/NatsuYukiowob/rd2-wiki) `data/icons` (파일명은 노드 ID, 원저작권 111percent)
- 111percent(111%)와는 무관한 비공식 팬 프로젝트입니다.

## 주요 기능

- **5계열 전체 트리** — 자연 · 공학 · 마법 · 질서 · 혼돈. 캔버스에 전체 258개 노드를 그리고 핀치 줌 · 팬으로 탐색합니다.
- **경로 자동 계산** — 노드를 고르면 선행 경로를 모두 포함한 필요 골드 · 다이스 코어를 계산하고, "경로 포함 일괄 해금"으로 한 번에 반영합니다.
- **덱 빠른 해금** — 주사위를 최대 5개 고르면 덱 전체의 최단 해금 경로와 총비용을 계산합니다.
- **보유 재화 비교 · 특수 해금** — 보유 골드/코어를 입력해 계획과 비교하고, 태양 코어 등 특수 해금 상태를 체크할 수 있습니다.
- **검색** — 주사위 · 룬 · 패시브 · 효과 · 7눈 각성까지 검색해 해당 노드로 이동합니다. 선택한 노드의 선행 경로가 금색으로 강조됩니다.
- **저장** — 진행 상태는 브라우저 `localStorage`에만 저장됩니다. (서버 없음)
- **트리 공유** — 상단 🔗 버튼을 누르면 지금 트리 상태가 담긴 링크(`?t=id:rank,...&sp=...`)가 복사되고, 링크를 열면 공유된 트리를 불러올지 물어봅니다.
- **딥링크** — `?node=3007`처럼 노드 ID를 붙이면 해당 노드로 바로 이동합니다. (주사위 도감 페이지에서 연결)

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 시뮬레이터 본체. CSS · JS 인라인, 프레임워크 · 빌드 도구 없음 |
| `data.js` | 트리 데이터 (`window.RD2_DATA = { nodes, edges, version }`). **자동 생성 파일 — 직접 수정 금지** |
| `icons/` | 주사위 47종 아이콘 PNG (파일명 = 노드 ID, rd2-wiki 아이콘 세트) |
| `decks.json` · `decks.html` | 디시인사이드 갤러리에서 모은 추천덱·뜨는덱 목록과 페이지 (`scripts/build_decks_page.py`로 생성) |
| `tips.html` | 팁 페이지 — 모불뎀(모든 주사위 불렛 대미지) 최적 루트 (`scripts/build_tips_page.py`로 생성) |
| `start.html` | 초보 가이드 — 설치한 날 보는 3분 요약 (`scripts/build_start_page.py`로 생성) |
| `updates.html` | 업데이트 기록 — 버전별 변화 요약 (`scripts/build_updates_page.py`로 생성, `data-src/changelog.json` 사용) |
| `guide.html` | 사용 가이드 · 5계열 소개 (애드센스 콘텐츠용 정적 페이지) |
| `credits.html` | 출처·라이선스 안내 페이지 |
| `404.html` | GitHub Pages 404 → 시뮬레이터 루트로 자동 이동 |
| `THIRD_PARTY_NOTICES.md` · `licenses/` | 제3자 출처 고지, rd2-wiki MIT 전문·게임 자산 고지 |
| `dice/` | 주사위 도감 정적 페이지 47종 + `dice/index.html` (SEO용, `scripts/build_seo_pages.py`로 생성) |
| `sitemap.xml` · `robots.txt` | 검색엔진 색인용 사이트맵 |
| `scripts/build_seo_pages.py` | `data.js` → `dice/*.html` · `sitemap.xml` 생성 스크립트 |
| `scripts/build_decks_page.py` | `decks.json` → `decks.html` 생성 스크립트 |
| `scripts/build_tips_page.py` | `data.js` → `tips.html` 생성 스크립트 (모불뎀 최적 루트 수치 계산) |
| `scripts/build_start_page.py` | `data.js` → `start.html` 초보 가이드 생성 (추천 루트 비용 계산) |
| `scripts/build_updates_page.py` | `data-src/changelog.json` → `updates.html` 생성 |
| `data-src/changelog.json` | rd2-lab changelog 로컬 사본 (업데이트 기록 페이지 원천) |
| `privacy.html` | 개인정보처리방침 (Google AdSense 쿠키 고지 포함) |
| `ads.txt` | 애드센스 게시자 확인 파일. `pub-XXXXXXXXXXXXXXXX` 자리를 본인 ID로 바꿔 사용 |
| `vercel.json` | Vercel로 옮길 때 쓰는 설정 (`cleanUrls`) |
| `AGENTS.md` | AI 코딩 에이전트용 작업 지침 (원본) |
| `CLAUDE.md` | Claude Code 진입점 (`@AGENTS.md` import) |

## 로컬에서 열기

```bash
python3 -m http.server 8000
# http://localhost:8000
```

별도 설치 · 빌드 단계는 없습니다.

## 데이터 구조 (`data.js`)

```js
window.RD2_DATA = {
  nodes: [
    {
      id: "3007",          // 노드 ID
      b: 3,                 // 계열: 1자연 2공학 3마법 4질서 5혼돈
      t: "DICE",           // DICE | DICE_RUNE | PLAYER_PASSIVE | PERK
      name: "연금",
      desc: "...",          // 설명 (한국어)
      awk: "...",           // 각성 효과
      tgt: "앞",            // 대상
      x: 0, y: 0,           // 트리 좌표 (y는 위쪽이 +)
      big: false, base: false,
      uc: "", ucv: "", ucl: "",  // 해금 조건
      in: ["3101"],         // 선행 노드 ID 배열
      next: [],             // 후속 노드 ID 배열
      mr: 1,                // 최대 랭크
      gc: [], cc: [],       // 랭크별 골드 · 코어 비용
      ug: 0, ucore: 8,      // 해금 골드 · 코어
      cr: "NODE_STONE",     // 비용 재화 종류
      rr: [],               // 랭크 요구사항
      free: false,
      atk: "", spd: ""
    }
  ],
  edges: [ { from: "3101", to: "3007" } ],
  version: "1.2.4"
};
```

패시브 노드에는 효과 수치 `pv`(1랭크 값) · `pa`(랭크당 증가)가 함께 들어 있습니다 (예: 1109 → `pv: "5"`, `pa: "0.6"`).

## 데이터 갱신

원천 데이터(rd2-lab.com)가 새 게임 버전으로 갱신되면 `data.js`와 버전 표기가 일괄 갱신됩니다.
데이터 갱신 스크립트는 작업 공간의 `dice-tree-sim/update_pipeline.py`이며, 다음을 한 번에 처리합니다.

1. rd2-lab.com에서 `game_data_metadata.json` · `dice_tree.json` · `locales.json` · `changelog.json` 내려받기
2. 한국어 `tree_ko.json` 재생성
3. `data.js` 다시 쓰기 (`window.RD2_DATA = ...`)
4. `index.html` 제목 · 메타 설명과 `guide.html`의 기준 버전 문구 갱신
5. `python3 scripts/build_seo_pages.py` 실행 — 주사위 도감 페이지와 `sitemap.xml` 갱신

## 면책

본 사이트는 비공식 팬 프로젝트입니다. 게임 밸런스 패치에 따라 실제 인게임 수치와 차이가 있을 수 있으며, 게임에 관한 모든 권리는 111percent에 있습니다.
