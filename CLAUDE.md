@AGENTS.md

# CLAUDE.md — Claude Code 메모

이 저장소의 공통 작업 지침은 `AGENTS.md`에 있습니다(위 import로 자동 로드). 아래는 Claude Code에서만 해당하는 짧은 보충입니다.

- 새 기능을 붙이기 전에 `index.html`의 기존 함수(`draw`, `selectNode`, `computeUnlockPlan`, `getAncestorPath`)와 모달 패턴을 먼저 읽고 같은 방식으로 맞춘다.
- 화면 확인은 `python3 -m http.server 8000` 후 브라우저로. 캔버스 렌더링은 DOM 스냅샷에 안 잡히므로 스크린샷으로 확인한다.
- 커밋은 사용자가 요청할 때만 한다. push는 `main`에 하면 곧바로 배포된다.
