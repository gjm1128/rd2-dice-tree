@AGENTS.md

# CLAUDE.md

공통 지침은 `AGENTS.md`(위 import). Claude Code 보충:

- 기능 추가 전 `index.html`의 기존 함수(`draw`, `selectNode`, `computeUnlockPlan`, `getAncestorPath`)와 모달 패턴을 먼저 읽는다.
- 캔버스 렌더링은 DOM 스냅샷에 안 잡히므로 스크린샷으로 확인한다.
- 코딩 원칙: Think Before Coding · Simplicity First · Surgical Changes · Goal-Driven Execution. 쓰지 않는 코드·키는 남기지 않는다.
- 커밋은 요청 시에만. `main` push는 곧 배포.
