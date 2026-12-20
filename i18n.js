/*!
 * rd2-dice-tree 공용 i18n — ko / en / ja / zh-tw
 * - 언어 결정: URL ?lang= → localStorage('rd2_lang') → 'ko'
 * - 정적 페이지: [data-i18n] / [data-i18n-attr] / [data-node] / [data-branch] 자동 치환
 * - index.html: RD2I18N.t() · nodeText(n) · branchName(b) · onLangChange(fn)
 * - 노드 번역 본문은 i18n-data.js (window.RD2_I18N_DATA)에서 읽는다.
 */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh-tw'];
  var LABEL = { ko: 'KO', en: 'EN', ja: 'JA', 'zh-tw': '繁中' };
  var HTML_LANG = { ko: 'ko', en: 'en', ja: 'ja', 'zh-tw': 'zh-Hant' };
  var KEY = 'rd2_lang';
  // 이 스크립트가 위치한 기준 경로 ("" 또는 "../") — 드로어 링크용
  var ROOT = (function () {
    var s = document.currentScript && document.currentScript.getAttribute('src');
    return s ? s.replace(/[^/]*$/, '') : '';
  })();
  var listeners = [];
  var lang = 'ko';
  var ORIG_TITLE = document.title;
  var ORIG_DESC = (function () {
    var md = document.querySelector('meta[name="description"]');
    return md ? md.getAttribute('content') : null;
  })();

  var STR = {
    ko: {
      // 공용
      'nav.home': '← 시뮬레이터', 'nav.start': '초보 가이드', 'nav.dice': '주사위 도감', 'nav.guide': '사용법',
      'nav.decks': '추천덱', 'nav.tips': '모불뎀 팁', 'nav.updates': '업데이트', 'nav.credits': '출처', 'nav.privacy': '개인정보',
      'nav.sim': '시뮬레이터', 'nav.startShort': '초보', 'nav.diceShort': '도감', 'nav.menu': '메뉴', 'nav.menuTitle': '메뉴', 'nav.close': '닫기',
      'foot.unofficial': '비공식 팬메이드', 'foot.data': '데이터', 'foot.icons': '아이콘', 'foot.credits': '출처·라이선스', 'foot.disclaimer': '111percent 무관',
      'unit.gold': '골드', 'unit.core': '코어',
      'type.DICE': '주사위', 'type.DICE_RUNE': '룬', 'type.PLAYER_PASSIVE': '패시브', 'type.PERK': '특전',
      'special.CORE_SOLAR': '태양 코어', 'special.CORE_GEAR_SECOND': '기어 2차 코어', 'special.CORE_EXTREME': '극한의 코어',
      'special.CORE_TRANSMUTE': '연성 코어', 'special.CORE_PANIC': '대공황 코어',
      'branch.all': '전체', 'branch.1': '자연', 'branch.2': '공학', 'branch.3': '마법', 'branch.4': '질서', 'branch.5': '혼돈',
      // 시뮬레이터 HUD
      'sim.pageTitle': '랜덤다이스2 다이스트리 시뮬레이터 (v{ver})', 'sim.pageDesc': '랜덤다이스2 다이스트리 시뮬레이터 — v{ver} 기준 {n}개 전체 노드, 골드·코어 비용, 선행 경로 일괄 해금, 덱 빠른 해금',
      'sim.search': '검색', 'sim.deck': '덱', 'sim.budget': '재화', 'sim.share': '트리 공유', 'sim.shareTitle': '내 트리 공유 링크 복사',
      'sim.reset': '초기화', 'sim.zoomIn': '확대', 'sim.zoomOut': '축소', 'sim.center': '중앙으로',
      'sim.legend.dice': '■ 주사위', 'sim.legend.rune': '◆ 룬', 'sim.legend.passive': '● 패시브',
      // 검색
      'sim.search.title': '🔍 주사위 · 노드 검색', 'sim.search.ph': '이름·룬·효과·각성 검색 (예: 포식, 각성)', 'sim.search.empty': '검색 결과 없음',
      'sim.search.cost': '경로 포함 · 골드 {g} · 코어 {c}',
      // 재화
      'sim.budget.title': '보유 재화 · 특수 해금', 'sim.budget.gold': '보유 골드 (선택)', 'sim.budget.core': '보유 다이스 코어 (선택)',
      'sim.budget.phGold': '예: 150000', 'sim.budget.phCore': '예: 40', 'sim.budget.special': '특수 해금 주사위 (보유 시 체크)',
      'sim.budget.chk4008': '⚖️ 태극 (7일 임무 700)', 'sim.budget.chk5006': '🌀 탐욕 (토벌 보상 2100)', 'sim.budget.chk5008': '🌀 공허 (아레나 패스 300)',
      'sim.budget.save': '저장', 'sim.budget.auto': '✨ 재화 분배 마법사', 'sim.toast.budget': '보유 재화 저장됨',
      // 덱
      'sim.deck.title': '덱 해금 (최대 5개)', 'sim.deck.clear': '비우기', 'sim.deck.apply': '선택 덱 일괄 해금',
      'sim.deck.preview': '추가 필요: 골드 {g} · 코어 {c}', 'sim.deck.hint': '주사위 최대 5개 선택 → 최단 경로 계산', 'sim.deck.slot': '슬롯 {n}',
      'sim.toast.deckMax': '최대 5개까지 선택', 'sim.toast.deckPick': '주사위를 먼저 선택하세요', 'sim.toast.deckDone': '{n}개 주사위 경로 해금 완료',
      // 초기화
      'sim.reset.title': '트리 초기화', 'sim.reset.desc': '기본 주사위 5종·체크한 특수 주사위 외의 해금과 랭크를 모두 지웁니다.',
      'sim.reset.summary': '투자 재화: 골드 {g} · 코어 {c}', 'sim.reset.cancel': '취소', 'sim.reset.confirm': '초기화', 'sim.toast.reset': '트리 초기화 완료',
      // 환영
      'sim.welcome.title': '👋 처음 오셨나요?', 'sim.welcome.intro': '랜덤다이스2 다이스트리 시뮬레이터 — 내 트리 기준으로 계산합니다.',
      'sim.welcome.b1': '노드 탭 → 선행 경로·골드·코어 계산', 'sim.welcome.b2': '재화 입력 → 부족량·다음 추천',
      'sim.welcome.b3': '처음이면 3분 초보 가이드', 'sim.welcome.skip': '둘러보기', 'sim.welcome.guide': '초보 가이드 →',
      // 자동 추천
      // 재화 분배 마법사
      'sim.auto.title': '✨ 재화 분배 마법사',
      'sim.auto.done': '✓ 이미 열림', 'sim.auto.needSpecial': '특수 해금 필요: {names}', 'sim.auto.lack': '{lack} 부족', 'sim.auto.ok': '✓ 가능',
      'sim.wiz.step1': '① 목표 덱 선택', 'sim.wiz.step2': '② 남은 재화 분배',
      'sim.wiz.budgetGold': '보유 골드', 'sim.wiz.budgetCore': '보유 다이스 코어',
      'sim.wiz.budgetHint': '비우면 한도 없이 우선순위 상위 10개 노드까지만 보여줍니다.',
      'sim.wiz.remaining': '남은 재화: 골드 {g} · 코어 {c}', 'sim.wiz.noLimit': '한도 없음',
      'sim.wiz.pick': '목표 덱을 하나 고르세요', 'sim.wiz.starter': '초보 기어덱',
      'sim.wiz.unlockDeck': '목표 덱 경로 해금', 'sim.wiz.deckDone': '목표 덱 경로를 해금했습니다',
      'sim.wiz.deckChosen': '목표 덱: {name}', 'sim.wiz.back': '← 덱 다시 고르기',
      'sim.wiz.planLead': '모불뎀은 구간 효율 순(0.6%형 1~5 → 1.2%형 1~5 → 3.0%형 1~5 → 6~10 → …), 이후 데미지 스탯을 골드 효율 순으로 분배합니다.',
      'sim.wiz.gain.modam': '모불뎀', 'sim.wiz.gain.dmg': '계열 대미지', 'sim.wiz.gain.crit': '치명타 확률', 'sim.wiz.gain.skill': '스킬 파워', 'sim.wiz.gain.spd': '공격속도',
      'sim.wiz.estTotal': '예상 상승: {parts}', 'sim.wiz.gainFmt': '+{v}%p', 'sim.wiz.rankFmt': 'R{a} → R{b}',
      'sim.wiz.items': '분배 항목 ({n})', 'sim.wiz.apply': '추천 분배 일괄 적용', 'sim.wiz.applied': '추천 분배를 트리에 적용했습니다',
      'sim.wiz.appliedLeft': '적용 완료 · 남은 재화: 골드 {g} · 코어 {c}',
      'sim.wiz.empty': '배분할 수 있는 데미지 패시브가 없거나 남은 재화가 부족합니다.',
      'sim.wiz.specialSkip': '특수 해금이 필요한 노드는 건너뜁니다.', 'sim.wiz.specialCheckHint': '위 특수 해금 체크를 켜면 계산합니다.',
      // 상세
      'sim.detail.base': '기본 지급', 'sim.detail.special': '특수 해금', 'sim.detail.atk': '공격력', 'sim.detail.spd': '공격 간격',
      'sim.detail.tgt': '타겟', 'sim.detail.awk': '✨ 7눈 각성', 'sim.detail.prereq': '선행 조건', 'sim.detail.baseOwned': '기본 지급 (항상 해금)',
      'sim.detail.specialLine': '특수 해금 ({cond})', 'sim.detail.noCost': '재화 0', 'sim.detail.markOwned': '보유 체크 (해금)', 'sim.detail.unmarkOwned': '보유 체크 해제',
      'sim.detail.unlockCost': '해금 비용', 'sim.detail.unlockNode': '노드 해금', 'sim.detail.pathCost': '선행 경로 포함', 'sim.detail.unlockPath': '경로 포함 일괄 해금',
      'sim.detail.specialNote': '※ 특수 해금: {names} — 체크 필요', 'sim.detail.currentRank': '현재 레벨', 'sim.detail.invested': '누적 투자',
      'sim.detail.nextRank': '다음 레벨(+1)', 'sim.detail.nextCost': '골드 +{g}', 'sim.detail.nextCostBoth': '골드 +{g} · 코어 +{c}',
      'sim.detail.nextCostCore': '코어 +{c}', 'sim.detail.revokeWarn': '해제 시 하위 노드 {n}개 함께 해제', 'sim.detail.revoke': '노드 해제', 'sim.detail.revokeSub': '노드 해제 (하위 {n}개)',
      'sim.hint.lack': '보유 재화로 {lack} 부족', 'sim.hint.ok': '✓ 해금 가능 · 남음 {parts}',
      'sim.toast.pathDone': '{name} 경로 해금 완료', 'sim.toast.shareCopied': '공유 링크 복사됨', 'sim.toast.sameTree': '이미 같은 트리', 'sim.toast.treeLoaded': '공유 트리 불러옴',
      'sim.confirm.tree': '공유된 트리를 불러올까요?\n현재 트리({n}개 노드)가 이 트리로 바뀝니다.', 'sim.prompt.share': '공유 링크를 복사하세요',
      // 시작 가이드
      'start.title': '랜덤다이스2 초보 가이드 — 다이스트리 3분 요약', 'start.desc': '랜덤다이스2 초보 가이드. 다이스트리 구조, 해금 순서, 첫 덱(기어덱), 화면 조작, 자주 하는 실수를 비용과 함께 정리.',
      'start.h1': '랜덤다이스2 초보 가이드', 'start.lead': '3분 요약 · 데이터 v{ver} 기준',
      'start.sumTitle': '한 줄 요약', 'start.sumBody': '뽑기 없이 골드·코어로 다이스트리에서 주사위를 직접 해금. 범용 주사위부터 여는 게 좋아요.',
      'start.s1': '1. 다이스트리란', 'start.s1a': '전투 밖에서 골드·코어로 노드를 여는 계정 성장 트리 (해금은 영구)',
      'start.s1b': '노드 4종 — 주사위 · 룬 · 패시브 · 특전', 'start.s1c': '5계열 — 자연 · 공학 · 마법 · 질서 · 혼돈', 'start.s1d': '기본 지급 — 불 · 바람 · 얼음 · 철갑 · 전기',
      'start.s2': '2. 해금 순서', 'start.s2lead': '커뮤니티 공통 추천 순서 · 0에서 해금하는 비용',
      'start.th.step': '순서', 'start.th.goal': '목표', 'start.th.opens': '같이 열림', 'start.th.cost': '0에서 비용', 'start.th.why': '이유',
      'start.r1.step': '1단계', 'start.r1.why': '전개 핵심 · 거의 모든 덱', 'start.r2.step': '2단계', 'start.r2.why': '첫 덱 기어덱으로 이어짐',
      'start.r3.step': '3단계', 'start.r3.why': '후반 고점 딜러 · 천천히', 'start.r4.step': '선택', 'start.r4.why': '성장형 덱 필수',
      'start.r4.openNote': '= 7일 임무 보상', 'common.free': '무료',
      'start.s2note': '비용 = 선행 포함 · 기본 주사위만 보유 기준. 시뮬레이터는 내 트리 기준 추가분 계산.',
      'start.s3': '3. 첫 덱 — 기어덱', 'start.s3lead': '기어 연결 구조 · 손에 익기 쉬움', 'start.s3costLabel': '0에서 전부 해금:',
      'start.s3cta': '이 덱 경로 열기 →', 'start.s3note': '적응 길에 소환·콤보도 열림 · 다른 덱은', 'start.s3noteLink': '추천덱',
      'start.s4': '4. 화면 조작', 'start.s4a': '캔버스 — 끌어서 이동 · 핀치 확대 · 노드 탭 → 설명', 'start.s4b': '🔍 검색 — 이름·효과로 찾아 바로 이동',
      'start.s4c': '덱 — 주사위 5개 → 최단 경로·총비용', 'start.s4d': '재화 — 보유 골드·코어 입력 → 부족량·자동 추천', 'start.s4e': '🔗 공유 — 내 트리를 링크로 전달',
      'start.s5': '5. 초보 실수', 'start.s5a': '패시브 골고루 올리기 — 주사위 해금이 먼저', 'start.s5b': '목표 없이 넓게 찍기 — 한 덱 경로만',
      'start.s5c': '초기화 남발 — 씨앗 소모 · 해금 주사위도 트리 조건 필요. 새 덱 정해진 뒤에만', 'start.s5d': '노드 가격만 보기 — 선행 랭크 요구 확인',
      'start.s6': '6. 다음', 'start.next1': '추천덱 · 뜨는덱 — 갤러리 화제 덱 13개', 'start.next2': '모불뎀 최적 루트', 'start.next3': '주사위 도감 — 47종',
      'start.next4': '가이드 — 용어·FAQ', 'start.next5': '업데이트 기록', 'start.cta': '시뮬레이터 열기 →',
      // 팁
      'tips.title': '랜덤다이스2 모불뎀 최적 루트 — 효율 순서 | 다이스트리 팁', 'tips.desc': '랜덤다이스2 모불뎀(모든 주사위 불렛 대미지) 15개 노드의 구조와 골드 효율 순서를 데이터로 계산한 최적 루트.',
      'tips.h1': '모불뎀 최적 루트', 'tips.lead': '랜덤다이스2 다이스트리 팁 · 데이터 v{ver} 기준 · rd2-lab 수치 계산',
      'tips.intro': '모불뎀 = 이름이 ‘모든 주사위 대미지’인 패시브 15개(5계열×3종). 형태별 랭크·가성비가 달라요.',
      'tips.s1': '① 모불뎀 3종류', 'tips.th.form': '형태', 'tips.th.maxrank': '최대 랭크', 'tips.th.r1': '1랭크', 'tips.th.per': '랭크당',
      'tips.th.full': '만렙 합계', 'tips.th.maxgold': '만렙 총골드', 'tips.th.maxcore': '만렙 코어',
      'tips.formVal': '{x}%형', 'tips.n1': '1랭크는 0.6%형이 가장 싸고, 만렙 평균 단가는 3.0%형이 가장 쌉니다.',
      'tips.s2': '② 골드 효율 순서 (1만 골드당 %p)', 'tips.s2lead': '위에서부터 찍는 게 효율 순. 1~5랭크 구간은 해금 골드·1랭크 값 포함.',
      'tips.th.order': '순서', 'tips.th.ranks': '랭크 구간', 'tips.th.gain': '오르는 양', 'tips.th.gold': '골드', 'tips.th.core': '코어', 'tips.th.eff': '1만 골드당',
      'tips.ranksFmt': '{r}랭크', 'tips.n2': '18순위 아래: 0.6%형 26랭크+ 또는 1.2%·3.0%형 남은 구간.',
      'tips.s3': '③ 실전 순서',
      'tips.li1': '0.6%형 5개 1~5랭크 — 1만 골드당 10.6%p, 코어는 기어 5·공포 8만 (1109·2109·3109·4109·5109)',
      'tips.li2': '1.2%형 5개 1~5랭크 — 7.4%p. 탐욕(5101)은 코어 0으로 먼저',
      'tips.li3': '3.0%형 1~5랭크 — 5.7%p. 코어 16~48 필요, 여유 있을 때',
      'tips.li4': '이후는 위 표 순서대로',
      'tips.s4': '④ 노드별 1랭크 비용 (선행 포함)', 'tips.th.branch': '계열', 'tips.view': '경로 보기 →',
      'tips.n4': '아무것도 안 찍은 상태 기준. 이미 찍은 노드는 시뮬레이터에서 차감.',
      'tips.s5': '⑤ 주의', 'tips.w1': '포식 스택에는 불릿 대미지 미적용 실측 — 포식덱은 우선순위 낮춰도 됨',
      'tips.w2': '태극·탐욕·공포·공허는 특수 해금 — 미보유 시 해당 계열 모불뎀 잠김', 'tips.w3': '랭크업 시 코어 필요 — 코어 확인',
      'tips.cta': '시뮬레이터에서 내 트리로 계산 →',
      // 추천덱
      'decks.title': '랜덤다이스2 추천덱 · 뜨는덱 (디시 갤러리 정리)', 'decks.desc': '랜덤다이스2 디시인사이드 갤러리 화제 추천덱·뜨는덱. 덱별 구성과 해금 비용을 시뮬레이터에서 바로 계산.',
      'decks.h1': '추천덱 · 뜨는덱', 'decks.lead': 'DC 갤러리 화제 덱 · {updated} 정리 · 데이터 v{ver}',
      'decks.note1': '원문 링크 확인 · 패치로 달라질 수 있음', 'decks.note2': '비용은 선행 포함 0 기준 · 내 재화 가능 여부는 시뮬레이터 ‘재화’에 입력',
      'decks.role.support': '서폿', 'decks.role.dealer': '딜러', 'decks.deckWord': '덱', 'decks.h2.other': '기타',
      'decks.cost': '0에서 전부 해금:', 'decks.special': '특수 해금:', 'decks.cta': '경로 계산 →', 'decks.source': '출처:',
      'decks.votes': '추천 {n}', 'decks.views': '조회 {n}',
      'decks.fit.ok': '✓ 내 재화로 가능', 'decks.fit.lack': '내 재화로 {lack} 부족', 'decks.ctaAll': '시뮬레이터 열기 →',
      'decks.d0.name': '정공축', 'decks.d1.name': '꽃축소', 'decks.d2.name': '축탐정', 'decks.d3.name': '초월 연성덱', 'decks.d4.name': '초월 태양덱',
      'decks.d5.name': '초월 기어 세컨드덱', 'decks.d6.name': '초월 극한덱', 'decks.d7.name': '태극덱', 'decks.d8.name': '콤보덱', 'decks.d9.name': '1성 포식덱',
      'decks.d10.name': '바람 집행덱', 'decks.d11.name': '1성 철갑 공허덱', 'decks.d12.name': '치피 전기덱',
      'decks.d0.note': '공명을 7성으로 도배해 풀공을 뽑는 서폿 덱. 정렬은 4~5눈금, 축복은 2배 특성만.',
      'decks.d1.note': '꽃을 축소해 쓰는 서폿 덱. 손이 바쁘지만 딜러는 편함.',
      'decks.d2.note': '축복·탐욕·정렬 조합 서폿 덱.',
      'decks.d3.note': '초월 연성 서폿. 정렬·탐욕·공명 중 둘 선택.',
      'decks.d4.note': '부패 대신 버블을 쓰기도 함.',
     
      'decks.d6.note': '축복·부패·버블·파멸 중 둘 선택.',
      'decks.d7.note': '톱날은 버티기용 — 다른 주사위로 바꿔도 됨.',
     
      'decks.d12.note': '치명타 피해용 전기덱. 남은 한 자리 자유(공명 등).',
      // 업데이트
      'upd.title': '랜덤다이스2 업데이트 기록 — 버전별 변화 요약', 'upd.desc': '랜덤다이스2 버전별 업데이트 기록. 1.0 출시부터 v1.2.4(대공황·지옥 난이도)까지 변화 요약.',
      'upd.h1': '랜덤다이스2 업데이트 기록', 'upd.lead': 'rd2-lab 버전별 변화 요약 · 데이터 스냅샷 v{ver}',
      'upd.notice': '최신 게임 v1.2.5 · 사이트 데이터는 rd2-lab v{ver} 스냅샷',
      'upd.h2': '버전별 기록 ({n})', 'upd.badge.site': '이 사이트 데이터', 'upd.badge.new': '최신', 'upd.noticeLink': '공식 공지',
      'upd.nodes': '노드 {n}', 'upd.cta': '시뮬레이터 열기 →',
      'upd.v0_0_5': '사전예약 버전', 'upd.v1_0_0': '정식 출시', 'upd.v1_0_1': '긴급 수정(핫픽스)',
      'upd.v1_0_2': '서버 안정화·버그 수정, 노드 5개 가격 조정', 'upd.v1_0_3': '협동·아레나 개선, 신고·프레임 설정, 밸런스 조정',
      'upd.v1_1_0': '어려움 협동·균열 상점, 불→태양 초월, 14일 임무. 노드 241개',
      'upd.v1_1_1': '전술 ‘광폭화’·사후 스킬 어픽스 추가, 일부 Final로 이동', 'upd.v1_1_2': '기어 초월 각성 추가, 전 주사위 밸런스 조정. 노드 243개',
      'upd.v1_1_3': '데이터 변화 없음(클라이언트 스냅샷)',
      'upd.v1_1_4': '초월 ‘극한’·룬 ‘극한 강화’(3505·3605). 어려움 협동 1라운드 보스 균열 상점 전술 6종·보스 강화',
      'upd.v1_1_5': '4개 언어 문구와 아레나 적용 범위 수정 중심',
      'upd.v1_1_6': '노드 254개(왜곡·전용 룬 3종, 스킬 파워 패시브 등). 어려움 협동·대전 몬스터 체력 성장 조정',
      'upd.v1_2_0': '신기·각성의 항아리 추가. 협동 일반·어려움 전술 ‘포커 타임’ 제거',
      'upd.v1_2_1': '연금 초월 ‘무한 연성’·룬 ‘연성 강화’(3507·3607). 연금·태양 수치 조정',
      'upd.v1_2_2': '초월 버튼·주사위 표시 수정. 트리·밸런스 변화 없음', 'upd.v1_2_3': '버그 수정·안정성 개선',
      'upd.v1_2_4': '공포 초월 ‘대공황’(5502)·룬 ‘공황 심화’(5602). 협동 ‘지옥(Beta)’, 지옥 보스 13종, 지옥 상점 42·아레나 상점 67. ‘몬스터 폭주’·‘포커 타임’ 비활성. 노드 258개',
      // 가이드
      'guide.title': '사용 가이드 & 5계열 안내 - 랜덤다이스2 다이스트리 시뮬레이터', 'guide.desc': '랜덤다이스2 다이스트리 5계열 특징, 사용법, 용어, FAQ.',
      'guide.h1': '랜덤다이스2 다이스트리 가이드', 'guide.ver': '게임 v1.2.4 기준 (rd2-lab 스냅샷) · 최신 게임 v1.2.5',
      'guide.intro': '골드·다이스 코어로 주사위·룬·패시브·특전을 해금하는 성장 트리. 초기화 재화가 아까우니 미리 계산하세요.',
      'guide.s1': '1. 5계열', 'guide.b1': '자연 (위·초록) — 불·바람·얼음·독·가시·빛 · 안정적 초반 딜·서포트',
      'guide.b2': '공학 (왼쪽 아래·주황) — 철갑·기어·톱날·네온·원자·광산 · 배치·지속 화력',
      'guide.b3': '마법 (오른쪽 아래·보라) — 전기·마탄·소환·콤보·적응·연금 · 합성·순환',
      'guide.b4': '질서 (왼쪽 위·하늘) — 태극(7일 임무) 해금 계열 · 성장·축복·집행',
      'guide.b5': '혼돈 (오른쪽 위·빨강) — 공포·탐욕·공허 · 특수 조건·고점 포식·부패',
      'guide.s2': '2. 사용법', 'guide.u1': '경로 해금 — 노드 선택 → ‘경로 포함 일괄 해금’ (선행 포함 총비용)',
      'guide.u2': '덱 — 주사위 5개 → 최단 경로 비용', 'guide.u3': '재화 — 보유 골드·코어 입력 → 부족·잔여량', 'guide.u4': '🔗 공유 — 내 트리 링크 복사·불러오기',
      'guide.s3': '3. 용어', 'guide.t.gold': '골드 — 일반 재화 (노드 해금·랭크업)', 'guide.t.core': '다이스 코어 — 주사위 해금·랭크업 희귀 재화',
      'guide.t.special': '특수 코어 — 태양·기어세컨드·극한·연성·대공황 코어', 'guide.t.rank': '랭크 — 노드 레벨. 최대 랭크는 노드마다 다름',
      'guide.t.types': '노드 4종 — 주사위 · 룬 · 패시브 · 특전', 'guide.t.awk': '각성 — 7눈 달성 시 추가 효과',
      'guide.t.free': '특수 해금 — 태극(7일 임무)·탐욕(토벌)·공허(아레나 패스)·공포(협동 처치 900)',
      'guide.t.modam': '모불뎀 — 모든 주사위 (불렛) 대미지. 15개, 효율은 팁 페이지',
      'guide.s4': '4. FAQ', 'guide.q1': 'Q. 데이터가 게임과 다른데요?', 'guide.a1': 'rd2-lab v1.2.4 스냅샷 기준. 패치 직후 차이가 있을 수 있고, 최종 확인은 게임 내 툴팁.',
      'guide.q2': 'Q. 트리가 저장되나요?', 'guide.a2': '브라우저(localStorage) 자동 저장. 기기·브라우저를 바꾸면 🔗 공유 링크로 이동.',
      'guide.q3': 'Q. 다른 사람 트리는?', 'guide.a3': '🔗 링크를 열면 불러올지 물어봅니다. 확인하면 내 화면에 열림.',
      'guide.q4': 'Q. 특수 주사위 비용이 0인 이유?', 'guide.a4': '특수 해금 노드라 ‘재화’ 창에서 보유 체크를 해야 열립니다.',
      'guide.s5': '5. 면책', 'guide.dis1': '비공식 팬 시뮬레이터 · v1.2.4 rd2-lab 공개 데이터 기준 · 최종 수치는 게임 우선 · 출처:', 'guide.disLink': '출처·라이선스',
      // 출처
      'cred.title': '출처·라이선스 | 랜덤다이스2 다이스트리 시뮬레이터', 'cred.desc': '데이터(rd2-lab), 아이콘(rd2-wiki, MIT), 추천덱·팁(디시인사이드)의 출처와 라이선스.',
      'cred.h1': '출처·라이선스', 'cred.lead': '숫자·그림·글의 출처. 랜덤다이스2는 111 Percent Inc.의 게임이며 비공식 팬 사이트입니다.',
      'cred.th.item': '항목', 'cred.th.src': '출처', 'cred.th.lic': '권리·라이선스',
      'cred.i1': '다이스트리 데이터 (노드·비용·효과·랭크)', 'cred.i1s': 'rd2-lab.com 공개 JSON · 스냅샷 1.2.4 (2026-12-19)', 'cred.i1l': '별도 라이선스 없음(공개 API) · 원본 게임 정보 권리는 111%',
      'cred.i2': '주사위 아이콘 47종', 'cred.i2s': 'rd2-wiki (GitHub)', 'cred.i2l': '코드·구조 MIT · 게임 아이콘·문구는 111% 소유(MIT 아님)',
      'cred.i3': '추천덱·뜨는덱', 'cred.i3s': '디시인사이드 랜덤 다이스 2 마이너 갤러리', 'cred.i3l': '게시글 원문 링크 표기',
      'cred.i4': '모불뎀 효율 표', 'cred.i4s': '이 사이트에서 데이터로 계산 · DC 54855 참고', 'cred.i4l': '—',
      'cred.i5': '게임 이름·상표·아이콘·문구', 'cred.i5l': '111 Percent Inc. 및 각 권리자',
      'cred.s1': '데이터 — rd2-lab', 'cred.p1': 'rd2-lab 공개 JSON (dice_tree.json 258노드·270엣지, locales.json, game_data_metadata.json). 별도 라이선스 문서 없음 → 출처 표시 사용. 스냅샷이며 라이브 밸런스 보증이 아닙니다.',
      'cred.s2': '아이콘 — rd2-wiki (MIT)', 'cred.p2': 'icons/ PNG 47종. MIT © 2026 NatsuYuki and rd2-wiki contributors. 게임 아이콘·효과 문구는 111 Percent Inc. 소유(MIT 제외).',
      'cred.mitLink': 'MIT 라이선스 전문', 'cred.noticeLink': '게임 자산 고지',
      'cred.s3': '커뮤니티 글 — 디시인사이드', 'cred.p3': '추천덱 = 갤러리 글 52727·53501 등에서 구성 정리(원문 링크). 모불뎀 = DC 54855 표 참고 후 데이터로 재계산.',
      'cred.s4': '면책', 'cred.p4': '111 Percent Inc.와 제휴·후원·승인 없는 비공식 팬 사이트. 수치는 패치로 달라질 수 있으니 게임 내 확인. 오류는 GitHub 이슈로.',
      'cred.issue': 'GitHub 저장소 이슈',
      // 개인정보
      'priv.title': '개인정보처리방침 - 랜덤다이스2 다이스트리 시뮬레이터', 'priv.desc': '랜덤다이스2 다이스트리 시뮬레이터 개인정보처리방침.',
      'priv.h1': '개인정보처리방침',
      'priv.s1': '1. 수집·저장', 'priv.p1': '회원가입·로그인 없음 · 서버에 개인정보 미수집 · 노드 레벨·보유 재화는 브라우저 localStorage에만 저장',
      'priv.s2': '2. 쿠키·광고 (Google AdSense)', 'priv.p2': 'Google AdSense 사용 시 제3자 쿠키로 맞춤 광고 표시. Google 광고 설정 또는 aboutads.info에서 거부 가능.',
      'priv.s3': '3. 시행일', 'priv.p3': '2026년 12월 20일부터 적용',
      // 주사위 도감
      'dice.crumb': '주사위 도감', 'dice.index.title': '랜덤다이스2 주사위 도감 — 전체 {n}종', 'dice.index.desc': '랜덤다이스2 주사위 {n}종. 계열별 설명·7눈 각성·해금 비용.',
      'dice.index.h1': '랜덤다이스2 주사위 도감', 'dice.index.lead': 'v{ver} · 전체 {n}종 · 계열별',
      'dice.pageTitle': '랜덤다이스2 {name} 주사위 — 설명·각성·해금 비용 | 다이스트리 시뮬레이터',
      'dice.pageDesc': '랜덤다이스2 {name} 주사위의 설명과 7눈 각성, {branch} 계열 해금 경로·총비용(골드 {gold}, 코어 {core}).',
      'dice.s.desc': '설명', 'dice.noDesc': '설명 없음', 'dice.atk': '공격력', 'dice.spd': '공격 간격', 'dice.tgt': '타겟', 'dice.awk': '7눈 각성',
      'dice.cost': '해금 비용 · 선행 경로', 'dice.th.node': '노드', 'dice.th.type': '유형', 'dice.th.gold': '골드', 'dice.th.core': '코어',
      'dice.total': '합계', 'dice.base': '기본 지급', 'dice.special': '특수 해금',
      'dice.specialCore': '추가 특수 코어:', 'dice.blocked': '※ 특수 해금 필요:', 'dice.blockedTail': '(비용 미포함)', 'dice.branchSuffix': '계열',
      'dice.note': '아무것도 안 해금한 상태 기준 · 최대 랭크 비용은 시뮬레이터에서',
      'dice.next': '이어지는 노드', 'dice.ctaPrefix': '시뮬레이터에서', 'dice.ctaSuffix': '경로 계산 →', 'dice.alt': '주사위 아이콘'
    },

    en: {
      'nav.home': '← Simulator', 'nav.start': 'Beginner guide', 'nav.dice': 'Dice index', 'nav.guide': 'How to use',
      'nav.decks': 'Decks', 'nav.tips': 'Bullet DMG tips', 'nav.updates': 'Updates', 'nav.credits': 'Credits', 'nav.privacy': 'Privacy',
      'nav.sim': 'Simulator', 'nav.startShort': 'Basics', 'nav.diceShort': 'Index', 'nav.menu': 'Menu', 'nav.menuTitle': 'Menu', 'nav.close': 'Close',
      'foot.unofficial': 'Unofficial fan site', 'foot.data': 'Data', 'foot.icons': 'Icons', 'foot.credits': 'Credits & licenses', 'foot.disclaimer': 'not affiliated with 111percent',
      'unit.gold': 'Gold', 'unit.core': 'Cores',
      'type.DICE': 'Dice', 'type.DICE_RUNE': 'Rune', 'type.PLAYER_PASSIVE': 'Passive', 'type.PERK': 'Perk',
      'special.CORE_SOLAR': 'Solar Core', 'special.CORE_GEAR_SECOND': 'Gear 2nd Core', 'special.CORE_EXTREME': 'Extreme Core',
      'special.CORE_TRANSMUTE': 'Transmute Core', 'special.CORE_PANIC': 'Mayhem Core',
      'branch.all': 'All', 'branch.1': 'Nature', 'branch.2': 'Engineer', 'branch.3': 'Magic', 'branch.4': 'Order', 'branch.5': 'Chaos',
      'sim.pageTitle': 'Random Dice 2 Dice Tree Simulator (v{ver})', 'sim.pageDesc': 'Random Dice 2 Dice Tree Simulator — {n} nodes (v{ver}), Gold·Core costs, path unlock, quick deck unlock',
      'sim.search': 'Search', 'sim.deck': 'Deck', 'sim.budget': 'Funds', 'sim.share': 'Share tree', 'sim.shareTitle': 'Copy share link',
      'sim.reset': 'Reset', 'sim.zoomIn': 'Zoom in', 'sim.zoomOut': 'Zoom out', 'sim.center': 'Center',
      'sim.legend.dice': '■ Dice', 'sim.legend.rune': '◆ Rune', 'sim.legend.passive': '● Passive',
      'sim.search.title': '🔍 Search dice & nodes', 'sim.search.ph': 'Name, rune, effect, awakening (e.g. Predator)', 'sim.search.empty': 'No results',
      'sim.search.cost': 'With path · Gold {g} · Cores {c}',
      'sim.budget.title': 'Funds · special unlocks', 'sim.budget.gold': 'Gold held (optional)', 'sim.budget.core': 'Dice Cores held (optional)',
      'sim.budget.phGold': 'e.g. 150000', 'sim.budget.phCore': 'e.g. 40', 'sim.budget.special': 'Special dice (check if owned)',
      'sim.budget.chk4008': '⚖️ Yin-Yang (7-day mission 700)', 'sim.budget.chk5006': '🌀 Greed (bounty 2100)', 'sim.budget.chk5008': '🌀 Void (arena pass 300)',
      'sim.budget.save': 'Save', 'sim.budget.auto': '✨ Allocation wizard', 'sim.toast.budget': 'Funds saved',
      'sim.deck.title': 'Deck unlock (up to 5)', 'sim.deck.clear': 'Clear', 'sim.deck.apply': 'Unlock selected deck',
      'sim.deck.preview': 'Needs: Gold {g} · Cores {c}', 'sim.deck.hint': 'Pick up to 5 dice → shortest path', 'sim.deck.slot': 'Slot {n}',
      'sim.toast.deckMax': 'Up to 5 dice', 'sim.toast.deckPick': 'Pick dice first', 'sim.toast.deckDone': 'Unlocked path for {n} dice',
      'sim.reset.title': 'Reset tree', 'sim.reset.desc': 'Clears every unlock and rank except the 5 base dice and checked special dice.',
      'sim.reset.summary': 'Invested: Gold {g} · Cores {c}', 'sim.reset.cancel': 'Cancel', 'sim.reset.confirm': 'Reset', 'sim.toast.reset': 'Tree reset',
      'sim.welcome.title': '👋 First time here?', 'sim.welcome.intro': 'Random Dice 2 Dice Tree Simulator — calculates from your tree only.',
      'sim.welcome.b1': 'Tap a node → path · Gold · Cores', 'sim.welcome.b2': 'Enter funds → shortfall · next pick',
      'sim.welcome.b3': 'New here? 3-minute beginner guide', 'sim.welcome.skip': 'Look around', 'sim.welcome.guide': 'Beginner guide →',
      'sim.auto.title': '✨ Funds allocation wizard',
      'sim.auto.done': '✓ Already open', 'sim.auto.needSpecial': 'Special unlock needed: {names}', 'sim.auto.lack': '{lack} short', 'sim.auto.ok': '✓ OK',
      'sim.wiz.step1': '① Pick a target deck', 'sim.wiz.step2': '② Allocate the rest',
      'sim.wiz.budgetGold': 'Gold owned', 'sim.wiz.budgetCore': 'Dice Cores owned',
      'sim.wiz.budgetHint': 'Leave empty to see the top 10 priority nodes with no limit.',
      'sim.wiz.remaining': 'Left: Gold {g} · Cores {c}', 'sim.wiz.noLimit': 'No limit',
      'sim.wiz.pick': 'Pick one target deck', 'sim.wiz.starter': 'Beginner Gear deck',
      'sim.wiz.unlockDeck': 'Unlock target deck path', 'sim.wiz.deckDone': 'Target deck path unlocked',
      'sim.wiz.deckChosen': 'Target deck: {name}', 'sim.wiz.back': '← Pick another deck',
      'sim.wiz.planLead': 'Bullet DMG is spent by band efficiency (0.6% 1–5 → 1.2% 1–5 → 3.0% 1–5 → 6–10 → …), then damage stats by gold efficiency.',
      'sim.wiz.gain.modam': 'Bullet DMG', 'sim.wiz.gain.dmg': 'Branch DMG', 'sim.wiz.gain.crit': 'Crit chance', 'sim.wiz.gain.skill': 'Skill power', 'sim.wiz.gain.spd': 'Attack speed',
      'sim.wiz.estTotal': 'Expected gain: {parts}', 'sim.wiz.gainFmt': '+{v}%p', 'sim.wiz.rankFmt': 'R{a} → R{b}',
      'sim.wiz.items': 'Allocations ({n})', 'sim.wiz.apply': 'Apply allocation', 'sim.wiz.applied': 'Allocation applied to the tree',
      'sim.wiz.appliedLeft': 'Applied · left: Gold {g} · Cores {c}',
      'sim.wiz.empty': 'No affordable damage passives left to allocate.',
      'sim.wiz.specialSkip': 'Nodes that need a special unlock are skipped.', 'sim.wiz.specialCheckHint': 'Tick the special unlock above to include it.',
      'sim.detail.base': 'Base', 'sim.detail.special': 'Special unlock', 'sim.detail.atk': 'Attack', 'sim.detail.spd': 'Interval',
      'sim.detail.tgt': 'Target', 'sim.detail.awk': '✨ 7-dot awakening', 'sim.detail.prereq': 'Prerequisites', 'sim.detail.baseOwned': 'Base dice (always unlocked)',
      'sim.detail.specialLine': 'Special unlock ({cond})', 'sim.detail.noCost': 'No cost', 'sim.detail.markOwned': 'Mark owned (unlock)', 'sim.detail.unmarkOwned': 'Unmark owned',
      'sim.detail.unlockCost': 'Unlock cost', 'sim.detail.unlockNode': 'Unlock node', 'sim.detail.pathCost': 'Incl. prerequisite path', 'sim.detail.unlockPath': 'Unlock path together',
      'sim.detail.specialNote': '※ Special unlock: {names} — check it', 'sim.detail.currentRank': 'Current rank', 'sim.detail.invested': 'Invested',
      'sim.detail.nextRank': 'Next rank (+1)', 'sim.detail.nextCost': 'Gold +{g}', 'sim.detail.nextCostBoth': 'Gold +{g} · Cores +{c}',
      'sim.detail.nextCostCore': 'Cores +{c}', 'sim.detail.revokeWarn': 'Revoking also clears {n} dependent nodes', 'sim.detail.revoke': 'Revoke node', 'sim.detail.revokeSub': 'Revoke node (+{n} sub)',
      'sim.hint.lack': 'Short by {lack}', 'sim.hint.ok': '✓ Affordable · left {parts}',
      'sim.toast.pathDone': '{name} path unlocked', 'sim.toast.shareCopied': 'Share link copied', 'sim.toast.sameTree': 'Same tree already', 'sim.toast.treeLoaded': 'Shared tree loaded',
      'sim.confirm.tree': 'Load the shared tree?\nYour current tree ({n} nodes) will be replaced.', 'sim.prompt.share': 'Copy this share link',
      'start.title': 'Random Dice 2 Beginner Guide — Dice Tree in 3 Minutes', 'start.desc': 'Random Dice 2 beginner guide: dice tree structure, unlock order, first Gear deck, controls and common mistakes with costs.',
      'start.h1': 'Random Dice 2 Beginner Guide', 'start.lead': '3-minute summary · data v{ver}',
      'start.sumTitle': 'In one line', 'start.sumBody': 'No gacha: unlock dice directly on the Dice Tree with Gold and Cores. Start with dice that fit almost every deck.',
      'start.s1': '1. What is the Dice Tree', 'start.s1a': 'An account growth tree unlocked outside battle with Gold and Cores (unlocks are permanent)',
      'start.s1b': '4 node types — Dice · Rune · Passive · Perk', 'start.s1c': '5 branches — Nature · Engineer · Magic · Order · Chaos', 'start.s1d': 'Base dice — Fire · Wind · Ice · Metal · Electric',
      'start.s2': '2. Unlock order', 'start.s2lead': 'Community-recommended order · cost from zero',
      'start.th.step': 'Step', 'start.th.goal': 'Goal', 'start.th.opens': 'Also opens', 'start.th.cost': 'Cost from 0', 'start.th.why': 'Why',
      'start.r1.step': 'Step 1', 'start.r1.why': 'Core opener · almost every deck', 'start.r2.step': 'Step 2', 'start.r2.why': 'Leads to the first Gear deck',
      'start.r3.step': 'Step 3', 'start.r3.why': 'Late-game damage · take your time', 'start.r4.step': 'Optional', 'start.r4.why': 'Must-have for Growth decks',
      'start.r4.openNote': '= 7-day mission reward', 'common.free': 'Free',
      'start.s2note': 'Cost includes prerequisites, base dice only. The simulator subtracts what your tree already has.',
      'start.s3': '3. First deck — Gear', 'start.s3lead': 'Chain Gear together · easy to learn', 'start.s3costLabel': 'Unlock everything from 0:',
      'start.s3cta': 'Open this deck path →', 'start.s3note': 'Mimic also opens Summon·Combo · other decks: ', 'start.s3noteLink': 'Decks',
      'start.s4': '4. Controls', 'start.s4a': 'Canvas — drag to pan · pinch to zoom · tap node for details', 'start.s4b': '🔍 Search — jump by name or effect',
      'start.s4c': 'Deck — 5 dice → shortest path & total cost', 'start.s4d': 'Funds — enter Gold·Cores → shortfall & auto pick', 'start.s4e': '🔗 Share — send your tree as a link',
      'start.s5': '5. Common mistakes', 'start.s5a': 'Spreading passives early — unlock dice first', 'start.s5b': 'Spreading wide without a goal — follow one deck',
      'start.s5c': 'Resetting too often — costs seeds, unlocked dice still need tree conditions. Only when switching decks', 'start.s5d': 'Watching node price only — check prerequisite ranks',
      'start.s6': '6. Next', 'start.next1': 'Decks — 13 trending gallery decks', 'start.next2': 'Best Bullet DMG route', 'start.next3': 'Dice index — 47 dice',
      'start.next4': 'Guide — terms & FAQ', 'start.next5': 'Update history', 'start.cta': 'Open simulator →',
      'tips.title': 'Random Dice 2 Best Bullet DMG Route — Efficiency Order | Dice Tree Tips', 'tips.desc': 'Random Dice 2: structure and gold-efficiency order of the 15 All-Dice Bullet DMG passive nodes, computed from data.',
      'tips.h1': 'Best Bullet DMG route', 'tips.lead': 'Random Dice 2 Dice Tree tips · data v{ver} · computed from rd2-lab values',
      'tips.intro': 'Bullet DMG = the 15 passives named “All Dice Damage” (5 branches × 3). Rank curves and value differ by type.',
      'tips.s1': '① Three types', 'tips.th.form': 'Type', 'tips.th.maxrank': 'Max rank', 'tips.th.r1': 'Rank 1', 'tips.th.per': 'Per rank',
      'tips.th.full': 'Max total', 'tips.th.maxgold': 'Max gold', 'tips.th.maxcore': 'Max cores',
      'tips.formVal': '{x}% type', 'tips.n1': 'Rank 1 is cheapest for 0.6%, while max-rank average unit cost is lowest for 3.0%.',
      'tips.s2': '② Gold efficiency order (%p per 10k gold)', 'tips.s2lead': 'Buy top-down. Ranks 1–5 include unlock gold and the rank-1 value.',
      'tips.th.order': '#', 'tips.th.ranks': 'Ranks', 'tips.th.gain': 'Gain', 'tips.th.gold': 'Gold', 'tips.th.core': 'Cores', 'tips.th.eff': 'Per 10k gold',
      'tips.ranksFmt': '{r} ranks', 'tips.n2': 'Below 18: 0.6% at rank 26+ or the remaining 1.2%·3.0% bands.',
      'tips.s3': '③ Practical order',
      'tips.li1': '0.6% ×5 to ranks 1–5 — 10.6%p per 10k gold; cores only Gear 5 · Terror 8 (1109·2109·3109·4109·5109)',
      'tips.li2': '1.2% ×5 to ranks 1–5 — 7.4%p. Greed (5101) first, 0 cores',
      'tips.li3': '3.0% to ranks 1–5 — 5.7%p. Needs 16–48 cores; do it when cores allow',
      'tips.li4': 'Then follow the table above',
      'tips.s4': '④ Cost to rank 1 per node (incl. prerequisites)', 'tips.th.branch': 'Branch', 'tips.view': 'View path →',
      'tips.n4': 'From a fresh tree. Already-owned nodes are subtracted in the simulator.',
      'tips.s5': '⑤ Notes', 'tips.w1': 'Predator stacks reportedly ignore Bullet DMG — Predator decks can deprioritize it',
      'tips.w2': 'Yin-Yang·Greed·Terror·Void are special unlocks — without them that branch’s passive stays locked', 'tips.w3': 'Rank-ups need Cores — check cores',
      'tips.cta': 'Calculate on my tree in the simulator →',
      'decks.title': 'Random Dice 2 Decks — Trending & Recommended (DC Gallery)', 'decks.desc': 'Random Dice 2 community decks from DC Inside gallery. Dice setup and unlock cost calculated in the simulator.',
      'decks.h1': 'Decks · Trending', 'decks.lead': 'DC Gallery hot decks · updated {updated} · data v{ver}',
      'decks.note1': 'Check the source post · may change with patches', 'decks.note2': 'Cost from 0 incl. prerequisites · enter funds in the simulator to compare',
      'decks.role.support': 'Support', 'decks.role.dealer': 'Dealer', 'decks.deckWord': 'Decks', 'decks.h2.other': 'Other',
      'decks.cost': 'Unlock all from 0:', 'decks.special': 'Special unlock:', 'decks.cta': 'Calc path →', 'decks.source': 'Source:',
      'decks.votes': '▲{n}', 'decks.views': 'Views {n}',
      'decks.fit.ok': '✓ Affordable', 'decks.fit.lack': 'Short by {lack}', 'decks.ctaAll': 'Open simulator →',
      'decks.d0.name': 'Resonance·Order·Blessing', 'decks.d1.name': 'Flower Support', 'decks.d2.name': 'Blessing·Greed·Order', 'decks.d3.name': 'Transcend Transmutation',
      'decks.d4.name': 'Transcend Solar', 'decks.d5.name': 'Transcend Gear Second', 'decks.d6.name': 'Transcend Extreme', 'decks.d7.name': 'Yin-Yang Deck',
      'decks.d8.name': 'Combo Deck', 'decks.d9.name': '1★ Predator Deck', 'decks.d10.name': 'Wind Execution Deck', 'decks.d11.name': '1★ Metal Void Deck', 'decks.d12.name': 'Crit Electric Deck',
      'decks.d0.note': 'Spam 7-dot Resonance for full support. Alignment at 4–5 dots; Blessing needs only its double trait.',
      'decks.d1.note': 'Flower in shrink mode. Busy hands, easy for dealers.',
      'decks.d2.note': 'Support trio: Blessing·Greed·Alignment.',
      'decks.d3.note': 'Transcend Transmutation support. Pick two of Alignment·Greed·Resonance.',
      'decks.d4.note': 'Bubble can replace Decay.',
     
      'decks.d6.note': 'Pick two of Blessing·Decay·Bubble·Doom.',
      'decks.d7.note': 'Saw is just for survival — swap freely.',
     
      'decks.d12.note': 'Crit-damage Electric. Last slot free (e.g. Resonance).',
      'upd.title': 'Random Dice 2 Update History — Version Summaries', 'upd.desc': 'Random Dice 2 version history from 1.0 launch to v1.2.4 (Mayhem, Hell difficulty).',
      'upd.h1': 'Random Dice 2 update history', 'upd.lead': 'rd2-lab changelog summary · data snapshot v{ver}',
      'upd.notice': 'Latest game v1.2.5 · this site uses the rd2-lab v{ver} snapshot',
      'upd.h2': 'By version ({n})', 'upd.badge.site': 'Site data', 'upd.badge.new': 'Latest', 'upd.noticeLink': 'Official notice',
      'upd.nodes': 'Nodes {n}', 'upd.cta': 'Open simulator →',
      'upd.v0_0_5': 'Pre-registration build', 'upd.v1_0_0': 'Official launch', 'upd.v1_0_1': 'Hotfix',
      'upd.v1_0_2': 'Server stability, bug fixes, 5 node prices adjusted', 'upd.v1_0_3': 'Co-op·Arena improvements, report·frame settings, balance',
      'upd.v1_1_0': 'Hard co-op·Rift shop, Fire→Solar transcend, 14-day mission. 241 nodes',
      'upd.v1_1_1': 'Tactic mode ‘Berserk’·post-skill affixes; some moved to Final', 'upd.v1_1_2': 'Gear transcend awakening, all-dice balance. 243 nodes',
      'upd.v1_1_3': 'No data change (client snapshot)',
      'upd.v1_1_4': 'Transcend ‘Extreme’ + rune (3505·3605). Hard co-op R1 boss rift shop: 6 tactics·boss buffs',
      'upd.v1_1_5': 'Mostly 4-language text and Arena scope fixes',
      'upd.v1_1_6': '254 nodes (Distortion + 3 runes, skill power passives). Hard co-op·PvP monster HP growth tuned',
      'upd.v1_2_0': 'Artifact·Awakening Jar system. ‘Poker Time’ removed from co-op',
      'upd.v1_2_1': 'Alchemy transcend ‘Transmutation’ + rune (3507·3607). Alchemy·Solar tuned',
      'upd.v1_2_2': 'Transcend button·dice display fixes. No tree·balance change', 'upd.v1_2_3': 'Bug fixes·stability',
      'upd.v1_2_4': 'Terror transcend ‘Mayhem’(5502) + rune (5602). Co-op ‘Hell (Beta)’, 13 hell bosses, 42 hell·67 arena shop items. ‘Monster Rampage’·‘Poker Time’ disabled. 258 nodes',
      'guide.title': 'Guide & 5 Branches - Random Dice 2 Dice Tree Simulator', 'guide.desc': 'Random Dice 2 Dice Tree: 5 branches, usage, terms, FAQ.',
      'guide.h1': 'Random Dice 2 Dice Tree Guide', 'guide.ver': 'Game v1.2.4 baseline (rd2-lab snapshot) · latest game v1.2.5',
      'guide.intro': 'A growth tree unlocked with Gold and Cores. Reset items are limited — plan ahead.',
      'guide.s1': '1. 5 branches', 'guide.b1': 'Nature (top·green) — Fire·Wind·Ice·Poison·Thorn·Light · steady early damage·support',
      'guide.b2': 'Engineer (bottom left·orange) — Metal·Gear·Saw·Neon·Atomic·Mine · placement·sustained DPS',
      'guide.b3': 'Magic (bottom right·purple) — Electric·Hex Bullet·Summon·Combo·Mimic·Alchemy · merge·field cycle',
      'guide.b4': 'Order (top left·sky) — unlocked via Yin-Yang (7-day mission) · Growth·Blessing·Execution',
      'guide.b5': 'Chaos (top right·red) — Terror·Greed·Void · special conditions·high-ceiling Predator·Decay',
      'guide.s2': '2. How to use', 'guide.u1': 'Unlock path — tap node → ‘Unlock path together’ (total cost incl. prereqs)',
      'guide.u2': 'Deck — 5 dice → shortest path cost', 'guide.u3': 'Funds — enter Gold·Cores → shortfall·leftover', 'guide.u4': '🔗 Share — copy·load your tree link',
      'guide.s3': '3. Terms', 'guide.t.gold': 'Gold — common currency (unlock·rank-up)', 'guide.t.core': 'Dice Core — rare currency for dice unlocks·rank-ups',
      'guide.t.special': 'Special Core — Solar·Gear 2nd·Extreme·Transmute·Mayhem Core', 'guide.t.rank': 'Rank — node level. Max rank differs by node',
      'guide.t.types': '4 node types — Dice · Rune · Passive · Perk', 'guide.t.awk': 'Awakening — bonus effect at 7 dots',
      'guide.t.free': 'Special unlock — Yin-Yang (7-day mission)·Greed (bounty)·Void (arena pass)·Terror (900 co-op kills)',
      'guide.t.modam': 'Bullet DMG — All Dice (Bullet) Damage. 15 nodes; efficiency on the Tips page',
      'guide.s4': '4. FAQ', 'guide.q1': 'Q. Data differs from the game?', 'guide.a1': 'Based on the rd2-lab v1.2.4 snapshot. Patches may differ; the in-game tooltip is final.',
      'guide.q2': 'Q. Is my tree saved?', 'guide.a2': 'Auto-saved in browser localStorage. Moving devices or browsers? Use the 🔗 share link.',
      'guide.q3': 'Q. Someone else’s tree?', 'guide.a3': 'Open a 🔗 link and confirm to load it into your view.',
      'guide.q4': 'Q. Why is a special dice cost 0?', 'guide.a4': 'Special unlock nodes need the owned check in the ‘Funds’ modal.',
      'guide.s5': '5. Disclaimer', 'guide.dis1': 'Unofficial fan simulator · v1.2.4 rd2-lab public data · in-game values prevail · source:', 'guide.disLink': 'Credits & licenses',
      'cred.title': 'Credits & Licenses | Random Dice 2 Dice Tree Simulator', 'cred.desc': 'Sources and licenses for data (rd2-lab), icons (rd2-wiki, MIT), decks and tips (DC Inside).',
      'cred.h1': 'Credits & licenses', 'cred.lead': 'Where the numbers, images and text come from. Random Dice 2 is a game by 111 Percent Inc.; this is an unofficial fan site.',
      'cred.th.item': 'Item', 'cred.th.src': 'Source', 'cred.th.lic': 'Rights · license',
      'cred.i1': 'Dice Tree data (nodes·costs·effects·ranks)', 'cred.i1s': 'rd2-lab.com public JSON · snapshot 1.2.4 (verified 2026-12-19)', 'cred.i1l': 'No separate license (public API) · original game info © 111%',
      'cred.i2': '47 dice icons', 'cred.i2s': 'rd2-wiki (GitHub)', 'cred.i2l': 'Code·structure MIT · game icons·text owned by 111% (not MIT)',
      'cred.i3': 'Decks · trending', 'cred.i3s': 'DC Inside Random Dice 2 Minor Gallery', 'cred.i3l': 'Original post link shown',
      'cred.i4': 'Bullet DMG efficiency table', 'cred.i4s': 'Computed here from data · ref. DC 54855', 'cred.i4l': '—',
      'cred.i5': 'Game name·trademarks·icons·text', 'cred.i5l': '111 Percent Inc. and respective owners',
      'cred.s1': 'Data — rd2-lab', 'cred.p1': 'rd2-lab public JSON (dice_tree.json 258 nodes·270 edges, locales.json, game_data_metadata.json). No license document → used with attribution. A snapshot, not live balance.',
      'cred.s2': 'Icons — rd2-wiki (MIT)', 'cred.p2': '47 PNGs in icons/. MIT © 2026 NatsuYuki and rd2-wiki contributors. Game icons·effect text belong to 111 Percent Inc. (excluded from MIT).',
      'cred.mitLink': 'MIT license text', 'cred.noticeLink': 'Game asset notice',
      'cred.s3': 'Community posts — DC Inside', 'cred.p3': 'Decks = gallery posts 52727·53501 etc. (source links). Bullet DMG = DC 54855 table, recomputed from data.',
      'cred.s4': 'Disclaimer', 'cred.p4': 'Unofficial fan site, not affiliated with or endorsed by 111 Percent Inc. Values may change with patches; verify in game. Report issues on GitHub.',
      'cred.issue': 'GitHub issues',
      'priv.title': 'Privacy Policy - Random Dice 2 Dice Tree Simulator', 'priv.desc': 'Privacy policy for the Random Dice 2 Dice Tree Simulator.',
      'priv.h1': 'Privacy policy',
      'priv.s1': '1. Collection·storage', 'priv.p1': 'No sign-up·login · no personal data on servers · node ranks·funds stay in browser localStorage only',
      'priv.s2': '2. Cookies·ads (Google AdSense)', 'priv.p2': 'Google AdSense may use third-party cookies for personalized ads. Opt out via Google Ads Settings or aboutads.info.',
      'priv.s3': '3. Effective date', 'priv.p3': 'Effective December 20, 2026',
      'dice.crumb': 'Dice index', 'dice.index.title': 'Random Dice 2 Dice Index — {n} Dice', 'dice.index.desc': 'Random Dice 2: {n} dice by branch with effects, 7-dot awakening and unlock cost.',
      'dice.index.h1': 'Random Dice 2 Dice Index', 'dice.index.lead': 'v{ver} · {n} dice · by branch',
      'dice.pageTitle': 'Random Dice 2 {name} — Effect, Awakening & Unlock Cost | Dice Tree Simulator',
      'dice.pageDesc': 'Random Dice 2 {name}: effect, 7-dot awakening, {branch} unlock path and total cost (Gold {gold}, Cores {core}).',
      'dice.s.desc': 'Effect', 'dice.noDesc': 'No description', 'dice.atk': 'Attack', 'dice.spd': 'Interval', 'dice.tgt': 'Target', 'dice.awk': '7-dot awakening',
      'dice.cost': 'Unlock cost · prerequisite path', 'dice.th.node': 'Node', 'dice.th.type': 'Type', 'dice.th.gold': 'Gold', 'dice.th.core': 'Cores',
      'dice.total': 'Total', 'dice.base': 'Base', 'dice.special': 'Special unlock',
      'dice.specialCore': 'Extra special cores:', 'dice.blocked': '※ Special unlock needed:', 'dice.blockedTail': '(not included)', 'dice.branchSuffix': 'branch',
      'dice.note': 'From a fresh tree · max-rank cost in the simulator',
      'dice.next': 'Next nodes', 'dice.ctaPrefix': 'Calculate', 'dice.ctaSuffix': 'path in simulator →', 'dice.alt': 'Dice icon'
    },

    ja: {
      'nav.home': '← シミュレーター', 'nav.start': '初心者ガイド', 'nav.dice': 'ダイス図鑑', 'nav.guide': '使い方',
      'nav.decks': 'おすすめデッキ', 'nav.tips': 'ブルットDMGのコツ', 'nav.updates': '更新履歴', 'nav.credits': '出典', 'nav.privacy': 'プライバシー',
      'nav.sim': 'シミュレーター', 'nav.startShort': '初心者', 'nav.diceShort': '図鑑', 'nav.menu': 'メニュー', 'nav.menuTitle': 'メニュー', 'nav.close': '閉じる',
      'foot.unofficial': '非公式ファンサイト', 'foot.data': 'データ', 'foot.icons': 'アイコン', 'foot.credits': '出典・ライセンス', 'foot.disclaimer': '111percentとは無関係',
      'unit.gold': 'ゴールド', 'unit.core': 'コア',
      'type.DICE': 'ダイス', 'type.DICE_RUNE': 'ルーン', 'type.PLAYER_PASSIVE': 'パッシブ', 'type.PERK': '特典',
      'special.CORE_SOLAR': '太陽のコア', 'special.CORE_GEAR_SECOND': 'ギア2次コア', 'special.CORE_EXTREME': '極限のコア',
      'special.CORE_TRANSMUTE': '錬成コア', 'special.CORE_PANIC': '大恐慌コア',
      'branch.all': '全体', 'branch.1': '自然', 'branch.2': '工学', 'branch.3': '魔法', 'branch.4': '秩序', 'branch.5': 'カオス',
      'sim.pageTitle': 'ランダムダイス2 ダイスツリーシミュレーター (v{ver})', 'sim.pageDesc': 'ランダムダイス2 ダイスツリーシミュレーター — v{ver}基準 全{n}ノード、ゴールド・コア費用、前提経路の一括解放、デッキ高速解放',
      'sim.search': '検索', 'sim.deck': 'デッキ', 'sim.budget': '資源', 'sim.share': 'ツリー共有', 'sim.shareTitle': '共有リンクをコピー',
      'sim.reset': 'リセット', 'sim.zoomIn': '拡大', 'sim.zoomOut': '縮小', 'sim.center': '中央へ',
      'sim.legend.dice': '■ ダイス', 'sim.legend.rune': '◆ ルーン', 'sim.legend.passive': '● パッシブ',
      'sim.search.title': '🔍 ダイス・ノード検索', 'sim.search.ph': '名前・ルーン・効果・覚醒を検索 (例: 捕食)', 'sim.search.empty': '検索結果なし',
      'sim.search.cost': '経路込み · ゴールド {g} · コア {c}',
      'sim.budget.title': '所持資源・特殊解放', 'sim.budget.gold': '所持ゴールド (任意)', 'sim.budget.core': '所持ダイスコア (任意)',
      'sim.budget.phGold': '例: 150000', 'sim.budget.phCore': '例: 40', 'sim.budget.special': '特殊解放ダイス (所持ならチェック)',
      'sim.budget.chk4008': '⚖️ 陰陽 (7日ミッション 700)', 'sim.budget.chk5006': '🌀 貪欲 (討伐報酬 2100)', 'sim.budget.chk5008': '🌀 空虚 (アリーナパス 300)',
      'sim.budget.save': '保存', 'sim.budget.auto': '✨ 資源分配ウィザード', 'sim.toast.budget': '所持資源を保存',
      'sim.deck.title': 'デッキ解放 (最大5枚)', 'sim.deck.clear': 'クリア', 'sim.deck.apply': '選択デッキを一括解放',
      'sim.deck.preview': '追加必要: ゴールド {g} · コア {c}', 'sim.deck.hint': 'ダイス最大5枚を選択 → 最短経路を計算', 'sim.deck.slot': 'スロット {n}',
      'sim.toast.deckMax': '最大5枚まで', 'sim.toast.deckPick': '先にダイスを選択', 'sim.toast.deckDone': '{n}枚のダイス経路を解放',
      'sim.reset.title': 'ツリー初期化', 'sim.reset.desc': '基本ダイス5種とチェックした特殊ダイス以外の解放・ランクをすべて消します。',
      'sim.reset.summary': '投資済み: ゴールド {g} · コア {c}', 'sim.reset.cancel': 'キャンセル', 'sim.reset.confirm': '初期化', 'sim.toast.reset': 'ツリーを初期化',
      'sim.welcome.title': '👋 初めまして？', 'sim.welcome.intro': 'ランダムダイス2 ダイスツリーシミュレーター — 自分のツリー基準で計算します。',
      'sim.welcome.b1': 'ノードをタップ → 前提経路・ゴールド・コアを計算', 'sim.welcome.b2': '資源を入力 → 不足量・次のおすすめ',
      'sim.welcome.b3': '初めてなら3分の初心者ガイド', 'sim.welcome.skip': '見てみる', 'sim.welcome.guide': '初心者ガイド →',
      'sim.auto.title': '✨ 資源分配ウィザード',
      'sim.auto.done': '✓ 解放済み', 'sim.auto.needSpecial': '特殊解放が必要: {names}', 'sim.auto.lack': '{lack} 不足', 'sim.auto.ok': '✓ 可能',
      'sim.wiz.step1': '① 目標デッキ選択', 'sim.wiz.step2': '② 残り資源を分配',
      'sim.wiz.budgetGold': '所持ゴールド', 'sim.wiz.budgetCore': '所持ダイスコア',
      'sim.wiz.budgetHint': '空欄なら上限なしで優先順位の上位10ノードまで表示します。',
      'sim.wiz.remaining': '残り資源: ゴールド {g} · コア {c}', 'sim.wiz.noLimit': '上限なし',
      'sim.wiz.pick': '目標デッキを1つ選んでください', 'sim.wiz.starter': '初心者ギアデッキ',
      'sim.wiz.unlockDeck': '目標デッキの経路を解放', 'sim.wiz.deckDone': '目標デッキの経路を解放しました',
      'sim.wiz.deckChosen': '目標デッキ：{name}', 'sim.wiz.back': '← デッキを選び直す',
      'sim.wiz.planLead': 'ブルットDMGは帯効率順（0.6%型 1〜5 → 1.2%型 1〜5 → 3.0%型 1〜5 → 6〜10 → …）、その後ダメージステータスをゴールド効率順に分配します。',
      'sim.wiz.gain.modam': 'ブルットDMG', 'sim.wiz.gain.dmg': '系統ダメージ', 'sim.wiz.gain.crit': '会心率', 'sim.wiz.gain.skill': 'スキルパワー', 'sim.wiz.gain.spd': '攻撃速度',
      'sim.wiz.estTotal': '予想上昇：{parts}', 'sim.wiz.gainFmt': '+{v}%p', 'sim.wiz.rankFmt': 'R{a} → R{b}',
      'sim.wiz.items': '分配項目 ({n})', 'sim.wiz.apply': 'おすすめ分配を一括適用', 'sim.wiz.applied': 'おすすめ分配をツリーに適用しました',
      'sim.wiz.appliedLeft': '適用完了 · 残り: ゴールド {g} · コア {c}',
      'sim.wiz.empty': '分配できるダメージパッシブがないか、残り資源が足りません。',
      'sim.wiz.specialSkip': '特殊解放が必要なノードはスキップします。', 'sim.wiz.specialCheckHint': '上の特殊解放にチェックすると計算できます。',
      'sim.detail.base': '基本支給', 'sim.detail.special': '特殊解放', 'sim.detail.atk': '攻撃力', 'sim.detail.spd': '攻撃間隔',
      'sim.detail.tgt': '対象', 'sim.detail.awk': '✨ 7出目覚醒', 'sim.detail.prereq': '前提条件', 'sim.detail.baseOwned': '基本支給 (常に解放)',
      'sim.detail.specialLine': '特殊解放 ({cond})', 'sim.detail.noCost': '資源 0', 'sim.detail.markOwned': '所持チェック (解放)', 'sim.detail.unmarkOwned': '所持チェック解除',
      'sim.detail.unlockCost': '解放コスト', 'sim.detail.unlockNode': 'ノードを解放', 'sim.detail.pathCost': '前提経路込み', 'sim.detail.unlockPath': '経路込みで一括解放',
      'sim.detail.specialNote': '※ 特殊解放: {names} — チェックが必要', 'sim.detail.currentRank': '現在ランク', 'sim.detail.invested': '累計投資',
      'sim.detail.nextRank': '次のランク(+1)', 'sim.detail.nextCost': 'ゴールド +{g}', 'sim.detail.nextCostBoth': 'ゴールド +{g} · コア +{c}',
      'sim.detail.nextCostCore': 'コア +{c}', 'sim.detail.revokeWarn': '解除すると下位ノード{n}個も解除', 'sim.detail.revoke': 'ノード解除', 'sim.detail.revokeSub': 'ノード解除 (下位{n}個)',
      'sim.hint.lack': '所持資源が {lack} 不足', 'sim.hint.ok': '✓ 解放可能 · 残り {parts}',
      'sim.toast.pathDone': '{name} の経路を解放', 'sim.toast.shareCopied': '共有リンクをコピー', 'sim.toast.sameTree': '既に同じツリー', 'sim.toast.treeLoaded': '共有ツリーを読み込み',
      'sim.confirm.tree': '共有されたツリーを読み込みますか？\n現在のツリー({n}ノード)が置き換わります。', 'sim.prompt.share': '共有リンクをコピーしてください',
      'start.title': 'ランダムダイス2 初心者ガイド — ダイスツリー3分まとめ', 'start.desc': 'ランダムダイス2 初心者ガイド。ダイスツリーの構造、解放順、最初のデッキ(歯車)、操作、よくある失敗をコスト付きで整理。',
      'start.h1': 'ランダムダイス2 初心者ガイド', 'start.lead': '3分まとめ · データ v{ver} 基準',
      'start.sumTitle': 'ひとことで', 'start.sumBody': 'ガチャなし。ゴールドとコアでダイスツリーからダイスを直接解放。汎用ダイスから開けるのがおすすめ。',
      'start.s1': '1. ダイスツリーとは', 'start.s1a': '戦闘外でゴールド・コアを使ってノードを開くアカウント成長ツリー (解放は永続)',
      'start.s1b': 'ノード4種 — ダイス・ルーン・パッシブ・特典', 'start.s1c': '5系統 — 自然・工学・魔法・秩序・カオス', 'start.s1d': '基本支給 — 火・風・氷・鉄甲・電気',
      'start.s2': '2. 解放順', 'start.s2lead': 'コミュニティ共通のおすすめ順 · 0から解放するコスト',
      'start.th.step': '順番', 'start.th.goal': '目標', 'start.th.opens': '同時に解放', 'start.th.cost': '0からのコスト', 'start.th.why': '理由',
      'start.r1.step': '1段階', 'start.r1.why': '展開の要 · ほぼ全デッキ', 'start.r2.step': '2段階', 'start.r2.why': '最初のデッキ(歯車)へ',
      'start.r3.step': '3段階', 'start.r3.why': '終盤の高火力 · ゆっくりでOK', 'start.r4.step': '任意', 'start.r4.why': '成長型デッキの必須枠',
      'start.r4.openNote': '= 7日ミッション報酬', 'common.free': '無料',
      'start.s2note': 'コストは前提込み・基本ダイスのみ基準。シミュレーターは自分のツリー基準の追加分を計算。',
      'start.s3': '3. 最初のデッキ — 歯車', 'start.s3lead': '歯車をつなぐ構成 · 覚えやすい', 'start.s3costLabel': '0から全解放:',
      'start.s3cta': 'このデッキ経路を開く →', 'start.s3note': '適応の道で召喚・コンボも解放 · 他のデッキは', 'start.s3noteLink': 'おすすめデッキ',
      'start.s4': '4. 画面操作', 'start.s4a': 'キャンバス — ドラッグ移動・ピンチ拡大・ノードタップで説明', 'start.s4b': '🔍 検索 — 名前・効果で探して移動',
      'start.s4c': 'デッキ — ダイス5枚 → 最短経路・総コスト', 'start.s4d': '資源 — 所持ゴールド・コア入力 → 不足量・自動提案', 'start.s4e': '🔗 共有 — ツリーをリンクで渡す',
      'start.s5': '5. 初心者の失敗', 'start.s5a': 'パッシブを均等に上げる — まずダイス解放', 'start.s5b': '目標なく広く取る — 1デッキの経路だけ',
      'start.s5c': '初期化の連発 — 種を消費・解放ダイスもツリー条件が必要。新デッキが決まってから', 'start.s5d': 'ノード価格だけ見る — 前提ランク要件を確認',
      'start.s6': '6. 次', 'start.next1': 'おすすめデッキ — ギャラリー話題13個', 'start.next2': 'ブルットDMG最適ルート', 'start.next3': 'ダイス図鑑 — 47種',
      'start.next4': 'ガイド — 用語・FAQ', 'start.next5': '更新履歴', 'start.cta': 'シミュレーターを開く →',
      'tips.title': 'ランダムダイス2 ブルットDMG最適ルート — 効率順 | ダイスツリーツール', 'tips.desc': 'ランダムダイス2 ブルットDMG(全ダイス弾丸ダメージ)15ノードの構造とゴールド効率順をデータで計算。',
      'tips.h1': 'ブルットDMG最適ルート', 'tips.lead': 'ランダムダイス2 ダイスツリーのコツ · データ v{ver} 基準 · rd2-lab数値で計算',
      'tips.intro': 'ブルットDMG = 名前が「全ダイスダメージ」のパッシブ15個(5系統×3種)。型ごとにランク・コスパが違います。',
      'tips.s1': '① 3タイプ', 'tips.th.form': 'タイプ', 'tips.th.maxrank': '最大ランク', 'tips.th.r1': '1ランク', 'tips.th.per': '1ランクあたり',
      'tips.th.full': '最大合計', 'tips.th.maxgold': '最大ゴールド', 'tips.th.maxcore': '最大コア',
      'tips.formVal': '{x}%型', 'tips.n1': '1ランクは0.6%型が最安、最大ランク平均単価は3.0%型が最安。',
      'tips.s2': '② ゴールド効率順 (1万ゴールドあたり%p)', 'tips.s2lead': '上から取るのが効率的。1〜5ランク区間は解放ゴールド・1ランク値込み。',
      'tips.th.order': '順', 'tips.th.ranks': 'ランク範囲', 'tips.th.gain': '上昇量', 'tips.th.gold': 'ゴールド', 'tips.th.core': 'コア', 'tips.th.eff': '1万ゴールドあたり',
      'tips.ranksFmt': '{r}ランク', 'tips.n2': '18位以下: 0.6%型26ランク以上、または1.2%・3.0%型の残り区間。',
      'tips.s3': '③ 実践順',
      'tips.li1': '0.6%型5個を1〜5ランク — 1万ゴールドあたり10.6%p、コアはギア5・恐怖8のみ (1109・2109・3109・4109・5109)',
      'tips.li2': '1.2%型5個を1〜5ランク — 7.4%p。貪欲(5101)はコア0で先に',
      'tips.li3': '3.0%型を1〜5ランク — 5.7%p。コア16〜48必要、余裕があるときに',
      'tips.li4': '以降は上の表の順に',
      'tips.s4': '④ ノード別1ランクコスト (前提込み)', 'tips.th.branch': '系統', 'tips.view': '経路を見る →',
      'tips.n4': '何も取っていない状態基準。取得済みノードはシミュレーターで差し引けます。',
      'tips.s5': '⑤ 注意', 'tips.w1': '捕食スタックには弾丸ダメージが乗らない実測あり — 捕食デッキは優先度を下げても可',
      'tips.w2': '陰陽・貪欲・恐怖・空虚は特殊解放 — 未所持ならその系統のパッシブはロック', 'tips.w3': 'ランクアップにコアが必要 — コアを確認',
      'tips.cta': 'シミュレーターで自分のツリーで計算 →',
      'decks.title': 'ランダムダイス2 おすすめデッキ・話題デッキ (DCギャラリーまとめ)', 'decks.desc': 'ランダムダイス2 DCインサイドギャラリーの話題デッキ。構成と解放コストをシミュレーターで計算。',
      'decks.h1': 'おすすめデッキ・話題デッキ', 'decks.lead': 'DCギャラリーの話題デッキ · {updated} 整理 · データ v{ver}',
      'decks.note1': '元記事リンクを確認 · パッチで変わる場合あり', 'decks.note2': 'コストは前提込み0基準 · 所持資源との比較はシミュレーターの「資源」に入力',
      'decks.role.support': 'サポート', 'decks.role.dealer': 'アタッカー', 'decks.deckWord': 'デッキ', 'decks.h2.other': 'その他',
      'decks.cost': '0から全解放:', 'decks.special': '特殊解放:', 'decks.cta': '経路計算 →', 'decks.source': '出典:',
      'decks.votes': '推薦 {n}', 'decks.views': '閲覧 {n}',
      'decks.fit.ok': '✓ 所持資源で可能', 'decks.fit.lack': '所持資源が {lack} 不足', 'decks.ctaAll': 'シミュレーターを開く →',
      'decks.d0.name': '共鳴・秩序・祝福', 'decks.d1.name': '花サポート', 'decks.d2.name': '祝福・貪欲・秩序', 'decks.d3.name': '超越錬成デッキ',
      'decks.d4.name': '超越太陽デッキ', 'decks.d5.name': '超越ギアセカンドデッキ', 'decks.d6.name': '超越極限デッキ', 'decks.d7.name': '陰陽デッキ',
      'decks.d8.name': 'コンボデッキ', 'decks.d9.name': '1★捕食デッキ', 'decks.d10.name': '風執行デッキ', 'decks.d11.name': '1★鉄甲空虚デッキ', 'decks.d12.name': '会心電気デッキ',
      'decks.d0.note': '共鳴を7に並べてフルサポート。整列は4〜5出目、祝福は2倍特性だけ。',
      'decks.d1.note': '花を縮小して使うサポートデッキ。操作は忙しいがアタッカーは楽。',
      'decks.d2.note': '祝福・貪欲・整列の組み合わせサポート。',
      'decks.d3.note': '超越錬成サポート。整列・貪欲・共鳴のうち2枚選択。',
      'decks.d4.note': '腐敗の代わりにバブルを使うことも。',
     
      'decks.d6.note': '祝福・腐敗・バブル・破滅のうち2枚選択。',
      'decks.d7.note': 'ノコ刃は耐久用 — 他のダイスに替えても可。',
     
      'decks.d12.note': '会心ダメージ用の電気。残り1枠は自由(共鳴など)。',
      'upd.title': 'ランダムダイス2 更新履歴 — バージョン別まとめ', 'upd.desc': 'ランダムダイス2 のバージョン別更新履歴。1.0リリースからv1.2.4(大恐慌・地獄)まで。',
      'upd.h1': 'ランダムダイス2 更新履歴', 'upd.lead': 'rd2-lab バージョン別変化まとめ · データスナップショット v{ver}',
      'upd.notice': '最新ゲーム v1.2.5 · 本サイトは rd2-lab v{ver} スナップショット',
      'upd.h2': 'バージョン別記録 ({n})', 'upd.badge.site': '本サイトのデータ', 'upd.badge.new': '最新', 'upd.noticeLink': '公式告知',
      'upd.nodes': 'ノード {n}', 'upd.cta': 'シミュレーターを開く →',
      'upd.v0_0_5': '事前登録版', 'upd.v1_0_0': '正式リリース', 'upd.v1_0_1': '緊急修正(ホットフィックス)',
      'upd.v1_0_2': 'サーバー安定化・バグ修正、ノード5種の価格調整', 'upd.v1_0_3': '協力・アリーナ改善、通報・フレーム設定、バランス調整',
      'upd.v1_1_0': '高難度協力・亀裂ショップ、火→太陽超越、14日ミッション。ノード241',
      'upd.v1_1_1': '戦術「狂暴化」・事後スキルアフィックス追加、一部をFinalへ移動', 'upd.v1_1_2': 'ギア超越覚醒追加、全ダイス調整。ノード243',
      'upd.v1_1_3': 'データ変化なし(クライアントスナップショット)',
      'upd.v1_1_4': '超越「極限」・ルーン追加(3505・3605)。高難度協力1Rのボス亀裂ショップ戦術6種・ボス強化',
      'upd.v1_1_5': '4言語の文言とアリーナ適用範囲の修正中心',
      'upd.v1_1_6': 'ノード254(歪曲・専用ルーン3種、スキルパワーパッシブ等)。高難度協力・対戦のモンスターHP成長調整',
      'upd.v1_2_0': '神器・覚醒の壺を追加。協力の戦術「ポーカータイム」削除',
      'upd.v1_2_1': '錬金超越「無限錬成」・ルーン追加(3507・3607)。錬金・太陽の数値調整',
      'upd.v1_2_2': '超越ボタン・ダイス表示の修正。ツリー・バランス変化なし', 'upd.v1_2_3': 'バグ修正・安定性向上',
      'upd.v1_2_4': '恐怖超越「大恐慌」(5502)・ルーン(5602)追加。協力「地獄(Beta)」、地獄ボス13種、地獄ショップ42・アリーナショップ67。「モンスター暴走」・「ポーカータイム」無効化。ノード258',
      'guide.title': '使い方ガイド & 5系統 - ランダムダイス2 ダイスツリーシミュレーター', 'guide.desc': 'ランダムダイス2 ダイスツリーの5系統、使い方、用語、FAQ。',
      'guide.h1': 'ランダムダイス2 ダイスツリーガイド', 'guide.ver': 'ゲーム v1.2.4 基準 (rd2-labスナップショット) · 最新ゲーム v1.2.5',
      'guide.intro': 'ゴールド・ダイスコアでダイス・ルーン・パッシブ・特典を解放する成長ツリー。初期化資源がもったいないので事前に計算を。',
      'guide.s1': '1. 5系統', 'guide.b1': '自然 (上・緑) — 火・風・氷・毒・トゲ・光 · 安定した序盤ダメージ・サポート',
      'guide.b2': '工学 (左下・橙) — 鉄甲・歯車・ノコ刃・ネオン・原子・鉱山 · 配置・持続火力',
      'guide.b3': '魔法 (右下・紫) — 電気・魔弾・召喚・コンボ・適応・錬金 · 合成・循環',
      'guide.b4': '秩序 (左上・空) — 陰陽(7日ミッション)解放系統 · 成長・祝福・執行',
      'guide.b5': 'カオス (右上・赤) — 恐怖・貪欲・空虚 · 特殊条件・高火力の捕食・腐敗',
      'guide.s2': '2. 使い方', 'guide.u1': '経路解放 — ノード選択 →「経路込みで一括解放」(前提込み総コスト)',
      'guide.u2': 'デッキ — ダイス5枚 → 最短経路コスト', 'guide.u3': '資源 — 所持ゴールド・コア入力 → 不足・残り', 'guide.u4': '🔗 共有 — ツリーのリンクをコピー・読み込み',
      'guide.s3': '3. 用語', 'guide.t.gold': 'ゴールド — 一般資源 (ノード解放・ランクアップ)', 'guide.t.core': 'ダイスコア — ダイス解放・ランクアップの希少資源',
      'guide.t.special': '特殊コア — 太陽・ギア2次・極限・錬成・大恐慌コア', 'guide.t.rank': 'ランク — ノードレベル。最大ランクはノードごとに異なる',
      'guide.t.types': 'ノード4種 — ダイス・ルーン・パッシブ・特典', 'guide.t.awk': '覚醒 — 7出目達成時の追加効果',
      'guide.t.free': '特殊解放 — 陰陽(7日ミッション)・貪欲(討伐)・空虚(アリーナパス)・恐怖(協力撃破900)',
      'guide.t.modam': 'ブルットDMG — 全ダイス(弾丸)ダメージ。15個、効率はコツページへ',
      'guide.s4': '4. FAQ', 'guide.q1': 'Q. データがゲームと違う？', 'guide.a1': 'rd2-lab v1.2.4スナップショット基準。パッチ直後は差が出る場合があり、最終確認はゲーム内ツールチップ。',
      'guide.q2': 'Q. ツリーは保存される？', 'guide.a2': 'ブラウザ(localStorage)に自動保存。端末・ブラウザを変えたら🔗共有リンクで移動。',
      'guide.q3': 'Q. 他の人のツリーは？', 'guide.a3': '🔗リンクを開いて読み込むか確認すると、自分の画面に開きます。',
      'guide.q4': 'Q. 特殊ダイスのコストが0なのは？', 'guide.a4': '特殊解放ノードのため、「資源」ウィンドウで所持チェックが必要です。',
      'guide.s5': '5. 免責', 'guide.dis1': '非公式ファンシミュレーター · v1.2.4 rd2-lab公開データ基準 · 最終数値はゲーム優先 · 出典:', 'guide.disLink': '出典・ライセンス',
      'cred.title': '出典・ライセンス | ランダムダイス2 ダイスツリーシミュレーター', 'cred.desc': 'データ(rd2-lab)、アイコン(rd2-wiki, MIT)、デッキ・コツ(DCインサイド)の出典とライセンス。',
      'cred.h1': '出典・ライセンス', 'cred.lead': '数値・画像・文章の出典。ランダムダイス2は111 Percent Inc.のゲームで、本サイトは非公式ファンサイトです。',
      'cred.th.item': '項目', 'cred.th.src': '出典', 'cred.th.lic': '権利・ライセンス',
      'cred.i1': 'ダイスツリーデータ (ノード・コスト・効果・ランク)', 'cred.i1s': 'rd2-lab.com 公開JSON · スナップショット 1.2.4 (2026-12-19)', 'cred.i1l': '別ライセンスなし(公開API) · 元ゲーム情報の権利は111%',
      'cred.i2': 'ダイスアイコン47種', 'cred.i2s': 'rd2-wiki (GitHub)', 'cred.i2l': 'コード・構造はMIT · ゲームアイコン・文言は111%所有(MIT対象外)',
      'cred.i3': 'おすすめデッキ・話題デッキ', 'cred.i3s': 'DCインサイド ランダムダイス2マイナーギャラリー', 'cred.i3l': '元記事リンクを表示',
      'cred.i4': 'ブルットDMG効率表', 'cred.i4s': '本サイトでデータから計算 · DC 54855 参考', 'cred.i4l': '—',
      'cred.i5': 'ゲーム名・商標・アイコン・文言', 'cred.i5l': '111 Percent Inc. 及び各権利者',
      'cred.s1': 'データ — rd2-lab', 'cred.p1': 'rd2-lab公開JSON (dice_tree.json 258ノード・270エッジ, locales.json, game_data_metadata.json)。別ライセンス文書なし → 出典表示で使用。スナップショットでありライブバランスの保証ではありません。',
      'cred.s2': 'アイコン — rd2-wiki (MIT)', 'cred.p2': 'icons/ のPNG 47種。MIT © 2026 NatsuYuki and rd2-wiki contributors。ゲームアイコン・効果文言は111 Percent Inc.所有(MIT除外)。',
      'cred.mitLink': 'MITライセンス全文', 'cred.noticeLink': 'ゲーム資産の告知',
      'cred.s3': 'コミュニティ記事 — DCインサイド', 'cred.p3': 'デッキ = ギャラリー記事52727・53501などから構成を整理(元記事リンク)。ブルットDMG = DC 54855の表を参考にデータで再計算。',
      'cred.s4': '免責', 'cred.p4': '111 Percent Inc.との提携・後援・承認のない非公式ファンサイト。数値はパッチで変わる場合があり、ゲーム内で確認を。誤りはGitHub Issuesへ。',
      'cred.issue': 'GitHubリポジトリ Issues',
      'priv.title': 'プライバシーポリシー - ランダムダイス2 ダイスツリーシミュレーター', 'priv.desc': 'ランダムダイス2 ダイスツリーシミュレーターのプライバシーポリシー。',
      'priv.h1': 'プライバシーポリシー',
      'priv.s1': '1. 収集・保存', 'priv.p1': '会員登録・ログインなし · サーバーに個人情報を収集しない · ノードランク・所持資源はブラウザのlocalStorageのみに保存',
      'priv.s2': '2. Cookie・広告 (Google AdSense)', 'priv.p2': 'Google AdSense使用時は第三者Cookieで個別広告を表示。Google広告設定または aboutads.info で拒否可能。',
      'priv.s3': '3. 施行日', 'priv.p3': '2026年12月20日から適用',
      'dice.crumb': 'ダイス図鑑', 'dice.index.title': 'ランダムダイス2 ダイス図鑑 — 全{n}種', 'dice.index.desc': 'ランダムダイス2 ダイス{n}種。系統別の効果・7出目覚醒・解放コスト。',
      'dice.index.h1': 'ランダムダイス2 ダイス図鑑', 'dice.index.lead': 'v{ver} · 全{n}種 · 系統別',
      'dice.pageTitle': 'ランダムダイス2 {name} — 性能・覚醒・解放コスト | ダイスツリーシミュレーター',
      'dice.pageDesc': 'ランダムダイス2 {name}の性能・7出目覚醒・{branch}系統の解放経路と総コスト(ゴールド {gold}、コア {core})。',
      'dice.s.desc': '性能', 'dice.noDesc': '説明なし', 'dice.atk': '攻撃力', 'dice.spd': '攻撃間隔', 'dice.tgt': '対象', 'dice.awk': '7出目覚醒',
      'dice.cost': '解放コスト・前提経路', 'dice.th.node': 'ノード', 'dice.th.type': '種類', 'dice.th.gold': 'ゴールド', 'dice.th.core': 'コア',
      'dice.total': '合計', 'dice.base': '基本支給', 'dice.special': '特殊解放',
      'dice.specialCore': '追加の特殊コア:', 'dice.blocked': '※ 特殊解放が必要:', 'dice.blockedTail': '(コスト未算入)', 'dice.branchSuffix': '系統',
      'dice.note': '何も解放していない状態基準 · 最大ランクのコストはシミュレーターで',
      'dice.next': '続くノード', 'dice.ctaPrefix': 'シミュレーターで', 'dice.ctaSuffix': 'の経路を計算 →', 'dice.alt': 'ダイスアイコン'
    },

    'zh-tw': {
      'nav.home': '← 模擬器', 'nav.start': '新手攻略', 'nav.dice': '骰子圖鑑', 'nav.guide': '使用說明',
      'nav.decks': '推薦牌組', 'nav.tips': '彈幕傷害技巧', 'nav.updates': '更新紀錄', 'nav.credits': '來源', 'nav.privacy': '隱私',
      'nav.sim': '模擬器', 'nav.startShort': '新手', 'nav.diceShort': '圖鑑', 'nav.menu': '選單', 'nav.menuTitle': '選單', 'nav.close': '關閉',
      'foot.unofficial': '非官方粉絲網站', 'foot.data': '資料', 'foot.icons': '圖示', 'foot.credits': '來源・授權', 'foot.disclaimer': '與111percent無關',
      'unit.gold': '金幣', 'unit.core': '核心',
      'type.DICE': '骰子', 'type.DICE_RUNE': '符文', 'type.PLAYER_PASSIVE': '被動', 'type.PERK': '特權',
      'special.CORE_SOLAR': '太陽核心', 'special.CORE_GEAR_SECOND': '齒輪二階核心', 'special.CORE_EXTREME': '極限核心',
      'special.CORE_TRANSMUTE': '煉成核心', 'special.CORE_PANIC': '大恐慌核心',
      'branch.all': '全部', 'branch.1': '自然', 'branch.2': '工學', 'branch.3': '魔法', 'branch.4': '秩序', 'branch.5': '渾沌',
      'sim.pageTitle': '隨機骰子2 骰子樹模擬器 (v{ver})', 'sim.pageDesc': '隨機骰子2 骰子樹模擬器 — v{ver} 基準共 {n} 個節點、金幣・核心費用、含路徑一鍵解鎖、牌組快速解鎖',
      'sim.search': '搜尋', 'sim.deck': '牌組', 'sim.budget': '資源', 'sim.share': '分享樹', 'sim.shareTitle': '複製分享連結',
      'sim.reset': '重置', 'sim.zoomIn': '放大', 'sim.zoomOut': '縮小', 'sim.center': '置中',
      'sim.legend.dice': '■ 骰子', 'sim.legend.rune': '◆ 符文', 'sim.legend.passive': '● 被動',
      'sim.search.title': '🔍 骰子・節點搜尋', 'sim.search.ph': '名稱・符文・效果・覺醒（例：吞噬）', 'sim.search.empty': '查無結果',
      'sim.search.cost': '含路徑 · 金幣 {g} · 核心 {c}',
      'sim.budget.title': '持有資源・特殊解鎖', 'sim.budget.gold': '持有金幣（選填）', 'sim.budget.core': '持有骰子核心（選填）',
      'sim.budget.phGold': '例：150000', 'sim.budget.phCore': '例：40', 'sim.budget.special': '特殊解鎖骰子（持有請勾選）',
      'sim.budget.chk4008': '⚖️ 陰陽（七日任務 700）', 'sim.budget.chk5006': '🌀 貪婪（討伐獎勵 2100）', 'sim.budget.chk5008': '🌀 空虛（競技場通行證 300）',
      'sim.budget.save': '儲存', 'sim.budget.auto': '✨ 資源分配精靈', 'sim.toast.budget': '已儲存持有資源',
      'sim.deck.title': '牌組解鎖（最多 5 個）', 'sim.deck.clear': '清空', 'sim.deck.apply': '一鍵解鎖所選牌組',
      'sim.deck.preview': '還需：金幣 {g} · 核心 {c}', 'sim.deck.hint': '選最多 5 個骰子 → 計算最短路徑', 'sim.deck.slot': '欄位 {n}',
      'sim.toast.deckMax': '最多選 5 個', 'sim.toast.deckPick': '請先選骰子', 'sim.toast.deckDone': '已解鎖 {n} 個骰子的路徑',
      'sim.reset.title': '重置樹', 'sim.reset.desc': '清除 5 種基本骰子與已勾選特殊骰子以外的所有解鎖與等級。',
      'sim.reset.summary': '已投入：金幣 {g} · 核心 {c}', 'sim.reset.cancel': '取消', 'sim.reset.confirm': '重置', 'sim.toast.reset': '已重置樹',
      'sim.welcome.title': '👋 第一次來嗎？', 'sim.welcome.intro': '隨機骰子2 骰子樹模擬器 — 只依你的樹計算。',
      'sim.welcome.b1': '點節點 → 前置路徑・金幣・核心', 'sim.welcome.b2': '輸入資源 → 缺口・下一個推薦',
      'sim.welcome.b3': '第一次先看 3 分鐘新手攻略', 'sim.welcome.skip': '隨便逛逛', 'sim.welcome.guide': '新手攻略 →',
      'sim.auto.title': '✨ 資源分配精靈',
      'sim.auto.done': '✓ 已解鎖', 'sim.auto.needSpecial': '需特殊解鎖：{names}', 'sim.auto.lack': '缺 {lack}', 'sim.auto.ok': '✓ 可負擔',
      'sim.wiz.step1': '① 選擇目標牌組', 'sim.wiz.step2': '② 分配剩餘資源',
      'sim.wiz.budgetGold': '持有金幣', 'sim.wiz.budgetCore': '持有骰子核心',
      'sim.wiz.budgetHint': '留空則不限額，只顯示優先順序前 10 個節點。',
      'sim.wiz.remaining': '剩餘資源：金幣 {g} · 核心 {c}', 'sim.wiz.noLimit': '不限額',
      'sim.wiz.pick': '請選擇一個目標牌組', 'sim.wiz.starter': '新手齒輪牌組',
      'sim.wiz.unlockDeck': '解鎖目標牌組路徑', 'sim.wiz.deckDone': '已解鎖目標牌組路徑',
      'sim.wiz.deckChosen': '目標牌組：{name}', 'sim.wiz.back': '← 重選牌組',
      'sim.wiz.planLead': '彈幕傷害依區間效率順序（0.6%型 1~5 → 1.2%型 1~5 → 3.0%型 1~5 → 6~10 → …），之後傷害屬性依金幣效率順序分配。',
      'sim.wiz.gain.modam': '彈幕傷害', 'sim.wiz.gain.dmg': '系別傷害', 'sim.wiz.gain.crit': '暴擊率', 'sim.wiz.gain.skill': '技能威力', 'sim.wiz.gain.spd': '攻擊速度',
      'sim.wiz.estTotal': '預估提升：{parts}', 'sim.wiz.gainFmt': '+{v}%p', 'sim.wiz.rankFmt': 'R{a} → R{b}',
      'sim.wiz.items': '分配項目（{n}）', 'sim.wiz.apply': '一鍵套用推薦分配', 'sim.wiz.applied': '已將推薦分配套用到樹上',
      'sim.wiz.appliedLeft': '套用完成 · 剩餘：金幣 {g} · 核心 {c}',
      'sim.wiz.empty': '沒有可分配的傷害被動，或剩餘資源不足。',
      'sim.wiz.specialSkip': '需要特殊解鎖的節點會略過。', 'sim.wiz.specialCheckHint': '勾選上方的特殊解鎖即可計算。',
      'sim.detail.base': '基本配發', 'sim.detail.special': '特殊解鎖', 'sim.detail.atk': '攻擊力', 'sim.detail.spd': '攻擊間隔',
      'sim.detail.tgt': '目標', 'sim.detail.awk': '✨ 7 點覺醒', 'sim.detail.prereq': '前置條件', 'sim.detail.baseOwned': '基本配發（永久解鎖）',
      'sim.detail.specialLine': '特殊解鎖（{cond}）', 'sim.detail.noCost': '資源 0', 'sim.detail.markOwned': '勾選持有（解鎖）', 'sim.detail.unmarkOwned': '取消勾選持有',
      'sim.detail.unlockCost': '解鎖費用', 'sim.detail.unlockNode': '解鎖節點', 'sim.detail.pathCost': '含前置路徑', 'sim.detail.unlockPath': '含路徑一鍵解鎖',
      'sim.detail.specialNote': '※ 特殊解鎖：{names} — 需勾選', 'sim.detail.currentRank': '目前等級', 'sim.detail.invested': '累計投入',
      'sim.detail.nextRank': '下一級（+1）', 'sim.detail.nextCost': '金幣 +{g}', 'sim.detail.nextCostBoth': '金幣 +{g} · 核心 +{c}',
      'sim.detail.nextCostCore': '核心 +{c}', 'sim.detail.revokeWarn': '解除時會一併解除 {n} 個後續節點', 'sim.detail.revoke': '解除節點', 'sim.detail.revokeSub': '解除節點（含 {n} 個後續）',
      'sim.hint.lack': '持有資源缺 {lack}', 'sim.hint.ok': '✓ 可解鎖 · 剩餘 {parts}',
      'sim.toast.pathDone': '已解鎖 {name} 路徑', 'sim.toast.shareCopied': '已複製分享連結', 'sim.toast.sameTree': '已是同一棵樹', 'sim.toast.treeLoaded': '已載入分享的樹',
      'sim.confirm.tree': '要載入分享的樹嗎？\n目前這棵樹（{n} 個節點）會被替換。', 'sim.prompt.share': '請複製分享連結',
      'start.title': '隨機骰子2 新手攻略 — 3 分鐘看懂骰子樹', 'start.desc': '隨機骰子2 新手攻略：骰子樹結構、解鎖順序、首選牌組（齒輪）、操作與常見錯誤，附費用。',
      'start.h1': '隨機骰子2 新手攻略', 'start.lead': '3 分鐘總覽 · 資料 v{ver} 基準',
      'start.sumTitle': '一句話', 'start.sumBody': '沒有抽卡：用金幣與核心在骰子樹直接解鎖骰子。先解鎖通用骰子。',
      'start.s1': '1. 什麼是骰子樹', 'start.s1a': '戰鬥外投入金幣・核心解鎖節點的帳號成長樹（解鎖永久保留）',
      'start.s1b': '4 種節點 — 骰子・符文・被動・特權', 'start.s1c': '5 大系 — 自然・工學・魔法・秩序・渾沌', 'start.s1d': '基本配發 — 火・風・冰・鐵甲・電',
      'start.s2': '2. 解鎖順序', 'start.s2lead': '社群共同推薦順序 · 從 0 解鎖的費用',
      'start.th.step': '順序', 'start.th.goal': '目標', 'start.th.opens': '同時解鎖', 'start.th.cost': '從 0 費用', 'start.th.why': '理由',
      'start.r1.step': '第 1 步', 'start.r1.why': '展開核心 · 幾乎所有牌組', 'start.r2.step': '第 2 步', 'start.r2.why': '接上首選齒輪牌組',
      'start.r3.step': '第 3 步', 'start.r3.why': '後期高輸出 · 慢慢來', 'start.r4.step': '選填', 'start.r4.why': '成長型牌組必備',
      'start.r4.openNote': '= 七日任務獎勵', 'common.free': '免費',
      'start.s2note': '費用含前置・僅基本骰子基準。模擬器會扣除你已點的部分。',
      'start.s3': '3. 首選牌組 — 齒輪', 'start.s3lead': '串接齒輪 · 容易上手', 'start.s3costLabel': '從 0 全解鎖：',
      'start.s3cta': '開啟此牌組路徑 →', 'start.s3note': '適應路徑會同時解鎖召喚・連擊 · 其他牌組見', 'start.s3noteLink': '推薦牌組',
      'start.s4': '4. 操作', 'start.s4a': '畫布 — 拖曳移動・雙指縮放・點節點看說明', 'start.s4b': '🔍 搜尋 — 用名稱・效果直接跳轉',
      'start.s4c': '牌組 — 5 個骰子 → 最短路徑・總費用', 'start.s4d': '資源 — 輸入金幣・核心 → 缺口・自動推薦', 'start.s4e': '🔗 分享 — 用連結傳送你的樹',
      'start.s5': '5. 新手常見錯誤', 'start.s5a': '被動平均點 — 先解鎖骰子', 'start.s5b': '沒目標亂點 — 只走一副牌組的路',
      'start.s5c': '一直重置 — 消耗種子，已解鎖骰子仍需樹條件。確定換牌組再重置', 'start.s5d': '只看節點價格 — 確認前置等級要求',
      'start.s6': '6. 接下來', 'start.next1': '推薦牌組 — 13 組熱門牌組', 'start.next2': '彈幕傷害最佳路線', 'start.next3': '骰子圖鑑 — 47 種',
      'start.next4': '指南 — 術語・FAQ', 'start.next5': '更新紀錄', 'start.cta': '開啟模擬器 →',
      'tips.title': '隨機骰子2 彈幕傷害最佳路線 — 效率順序 | 骰子樹技巧', 'tips.desc': '隨機骰子2 彈幕傷害（所有骰子子彈傷害）15 個被動節點的結構與金幣效率順序，依資料計算。',
      'tips.h1': '彈幕傷害最佳路線', 'tips.lead': '隨機骰子2 骰子樹技巧 · 資料 v{ver} 基準 · 依 rd2-lab 數值計算',
      'tips.intro': '彈幕傷害 = 名為「所有骰子傷害」的被動 15 個（5 系 × 3 種）。各型的等級曲線與性價比不同。',
      'tips.s1': '① 三種類型', 'tips.th.form': '類型', 'tips.th.maxrank': '最高等級', 'tips.th.r1': '1 級', 'tips.th.per': '每級',
      'tips.th.full': '滿級合計', 'tips.th.maxgold': '滿級金幣', 'tips.th.maxcore': '滿級核心',
      'tips.formVal': '{x}% 型', 'tips.n1': '1 級以 0.6% 型最便宜，滿級平均單價則 3.0% 型最低。',
      'tips.s2': '② 金幣效率順序（每萬金幣 %p）', 'tips.s2lead': '由上往下點最有效率。1~5 級區間含解鎖金幣與 1 級數值。',
      'tips.th.order': '順位', 'tips.th.ranks': '等級區間', 'tips.th.gain': '提升量', 'tips.th.gold': '金幣', 'tips.th.core': '核心', 'tips.th.eff': '每萬金幣',
      'tips.ranksFmt': '{r} 級', 'tips.n2': '第 18 名以下：0.6% 型 26 級以上，或 1.2%・3.0% 型剩餘區間。',
      'tips.s3': '③ 實戰順序',
      'tips.li1': '0.6% 型 5 個升到 1~5 級 — 每萬金幣 10.6%p，核心只需齒輪 5・恐懼 8（1109・2109・3109・4109・5109）',
      'tips.li2': '1.2% 型 5 個升到 1~5 級 — 7.4%p。貪婪（5101）0 核心先點',
      'tips.li3': '3.0% 型升到 1~5 級 — 5.7%p。需核心 16~48，資源有餘再點',
      'tips.li4': '之後照上方表格順序',
      'tips.s4': '④ 各節點升到 1 級的費用（含前置）', 'tips.th.branch': '系列', 'tips.view': '查看路徑 →',
      'tips.n4': '以完全空白為準。已點節點會在模擬器中扣除。',
      'tips.s5': '⑤ 注意', 'tips.w1': '吞噬層數據實測不吃子彈傷害 — 吞噬牌組可降低優先度',
      'tips.w2': '陰陽・貪婪・恐懼・空虛為特殊解鎖 — 未持有該系被動仍鎖定', 'tips.w3': '升級需要核心 — 請確認核心',
      'tips.cta': '在模擬器用我的樹計算 →',
      'decks.title': '隨機骰子2 推薦牌組・熱門牌組（DC 畫廊整理）', 'decks.desc': '隨機骰子2 DC Inside 畫廊熱門牌組。配置與解鎖費用在模擬器直接計算。',
      'decks.h1': '推薦牌組・熱門牌組', 'decks.lead': 'DC 畫廊熱門牌組 · {updated} 整理 · 資料 v{ver}',
      'decks.note1': '請看原文連結 · 版本更新可能變動', 'decks.note2': '費用為含前置從 0 起算 · 輸入資源可比較持有量',
      'decks.role.support': '輔助', 'decks.role.dealer': '輸出', 'decks.deckWord': '牌組', 'decks.h2.other': '其他',
      'decks.cost': '從 0 全解鎖：', 'decks.special': '特殊解鎖：', 'decks.cta': '計算路徑 →', 'decks.source': '來源：',
      'decks.votes': '推薦 {n}', 'decks.views': '瀏覽 {n}',
      'decks.fit.ok': '✓ 資源足夠', 'decks.fit.lack': '資源缺 {lack}', 'decks.ctaAll': '開啟模擬器 →',
      'decks.d0.name': '共鳴・秩序・祝福', 'decks.d1.name': '花輔助', 'decks.d2.name': '祝福・貪婪・秩序', 'decks.d3.name': '超越煉成牌組',
      'decks.d4.name': '超越太陽牌組', 'decks.d5.name': '超越齒輪二階牌組', 'decks.d6.name': '超越極限牌組', 'decks.d7.name': '陰陽牌組',
      'decks.d8.name': '連擊牌組', 'decks.d9.name': '1★吞噬牌組', 'decks.d10.name': '風與執行牌組', 'decks.d11.name': '1★鐵甲空虛牌組', 'decks.d12.name': '暴傷電系牌組',
      'decks.d0.note': '共鳴鋪滿 7 點提供全輔助。排序 4~5 點即可，祝福點 2 倍特性就好。',
      'decks.d1.note': '花以縮小方式使用的輔助牌組。操作較忙，但輸出端很輕鬆。',
      'decks.d2.note': '祝福・貪婪・排序組合的輔助牌組。',
      'decks.d3.note': '超越煉成輔助。排序・貪婪・共鳴三選二。',
      'decks.d4.note': '可用泡泡代替腐敗。',
     
      'decks.d6.note': '祝福・腐敗・泡泡・破滅四選二。',
      'decks.d7.note': '鋸齒僅用於撐場 — 可換成其他骰子。',
     
      'decks.d12.note': '暴擊傷害用電系。最後一格自由（如共鳴）。',
      'upd.title': '隨機骰子2 更新紀錄 — 版本變化摘要', 'upd.desc': '隨機骰子2 版本更新紀錄。從 1.0 上市到 v1.2.4（大恐慌・地獄難度）。',
      'upd.h1': '隨機骰子2 更新紀錄', 'upd.lead': 'rd2-lab 版本變化摘要 · 資料快照 v{ver}',
      'upd.notice': '最新遊戲 v1.2.5 · 本站資料為 rd2-lab v{ver} 快照',
      'upd.h2': '版本紀錄（{n}）', 'upd.badge.site': '本站資料', 'upd.badge.new': '最新', 'upd.noticeLink': '官方公告',
      'upd.nodes': '節點 {n}', 'upd.cta': '開啟模擬器 →',
      'upd.v0_0_5': '事前預約版', 'upd.v1_0_0': '正式上市', 'upd.v1_0_1': '緊急修正（熱修）',
      'upd.v1_0_2': '伺服器穩定・錯誤修正，5 個節點價格調整', 'upd.v1_0_3': '合作・競技場改善，檢舉・幀數設定，平衡調整',
      'upd.v1_1_0': '困難合作・裂隙商店，火→太陽超越，14 天任務。節點 241',
      'upd.v1_1_1': '戰術「狂暴化」・戰後技能詞綴，部分移至 Final', 'upd.v1_1_2': '新增齒輪超越覺醒，全骰子平衡調整。節點 243',
      'upd.v1_1_3': '資料無變化（客戶端快照）',
      'upd.v1_1_4': '超越「極限」・符文（3505・3605）。困難合作第 1 輪首領裂隙商店 6 種戰術・首領強化',
      'upd.v1_1_5': '以修正 4 語言文案與競技場適用範圍為主',
      'upd.v1_1_6': '節點 254（扭曲・專用符文 3 種、技能威力被動等）。困難合作・對戰怪物血量成長調整',
      'upd.v1_2_0': '新增神器・覺醒之壺。合作移除戰術「撲克時間」',
      'upd.v1_2_1': '煉金超越「無限冶煉」・符文（3507・3607）。煉金・太陽數值調整',
      'upd.v1_2_2': '超越按鈕・骰子顯示修正。樹與平衡無變化', 'upd.v1_2_3': '錯誤修正・穩定性改善',
      'upd.v1_2_4': '恐懼超越「大恐慌」(5502)・符文 (5602)。合作「地獄(Beta)」，地獄首領 13 種，地獄商店 42・競技場商店 67。「怪物暴走」・「撲克時間」停用。節點 258',
      'guide.title': '使用指南 & 5 大系 - 隨機骰子2 骰子樹模擬器', 'guide.desc': '隨機骰子2 骰子樹 5 大系、用法、術語、FAQ。',
      'guide.h1': '隨機骰子2 骰子樹指南', 'guide.ver': '遊戲 v1.2.4 基準（rd2-lab 快照）· 最新遊戲 v1.2.5',
      'guide.intro': '用金幣・骰子核心解鎖骰子・符文・被動・特權的成長樹。重置資源有限，先算好再點。',
      'guide.s1': '1. 5 大系', 'guide.b1': '自然（上・綠）— 火・風・冰・毒・尖刺・光 · 穩定前期輸出・輔助',
      'guide.b2': '工學（左下・橘）— 鐵甲・齒輪・鋸齒・霓虹・原子・礦山 · 擺位・持續火力',
      'guide.b3': '魔法（右下・紫）— 電・魔彈・召喚・連擊・適應・煉金 · 合成・循環',
      'guide.b4': '秩序（左上・天藍）— 陰陽（七日任務）解鎖系列 · 成長・祝福・執行',
      'guide.b5': '渾沌（右上・紅）— 恐懼・貪婪・空虛 · 特殊條件・高上限吞噬・腐敗',
      'guide.s2': '2. 用法', 'guide.u1': '解鎖路徑 — 選節點 →「含路徑一鍵解鎖」（含前置總費用）',
      'guide.u2': '牌組 — 5 個骰子 → 最短路徑費用', 'guide.u3': '資源 — 輸入金幣・核心 → 缺口・剩餘', 'guide.u4': '🔗 分享 — 複製・載入你的樹連結',
      'guide.s3': '3. 術語', 'guide.t.gold': '金幣 — 一般資源（解鎖・升級）', 'guide.t.core': '骰子核心 — 解鎖骰子・升級的稀有資源',
      'guide.t.special': '特殊核心 — 太陽・齒輪二階・極限・煉成・大恐慌核心', 'guide.t.rank': '等級 — 節點等級，最高等級各節點不同',
      'guide.t.types': '4 種節點 — 骰子・符文・被動・特權', 'guide.t.awk': '覺醒 — 達到 7 點時的追加效果',
      'guide.t.free': '特殊解鎖 — 陰陽（七日任務）・貪婪（討伐）・空虛（競技場通行證）・恐懼（合作擊殺 900）',
      'guide.t.modam': '彈幕傷害 — 所有骰子（子彈）傷害。15 個，效率見技巧頁',
      'guide.s4': '4. FAQ', 'guide.q1': 'Q. 資料和遊戲不同？', 'guide.a1': '以 rd2-lab v1.2.4 快照為準。改版後可能不同，最終以遊戲內提示為準。',
      'guide.q2': 'Q. 樹會儲存嗎？', 'guide.a2': '自動存在瀏覽器 localStorage。換裝置或瀏覽器時用 🔗 分享連結。',
      'guide.q3': 'Q. 別人的樹呢？', 'guide.a3': '開啟 🔗 連結並確認即可載入到你的畫面。',
      'guide.q4': 'Q. 特殊骰子費用為何是 0？', 'guide.a4': '特殊解鎖節點，需在「資源」視窗勾選持有。',
      'guide.s5': '5. 免責', 'guide.dis1': '非官方粉絲模擬器 · v1.2.4 rd2-lab 公開資料基準 · 最終數值以遊戲為準 · 來源：', 'guide.disLink': '來源・授權',
      'cred.title': '來源・授權 | 隨機骰子2 骰子樹模擬器', 'cred.desc': '資料（rd2-lab）、圖示（rd2-wiki, MIT）、牌組・技巧（DC Inside）的來源與授權。',
      'cred.h1': '來源・授權', 'cred.lead': '數字・圖片・文字的來源。隨機骰子2 是 111 Percent Inc. 的遊戲，本站為非官方粉絲網站。',
      'cred.th.item': '項目', 'cred.th.src': '來源', 'cred.th.lic': '權利・授權',
      'cred.i1': '骰子樹資料（節點・費用・效果・等級）', 'cred.i1s': 'rd2-lab.com 公開 JSON · 快照 1.2.4（2026-12-19）', 'cred.i1l': '無獨立授權文件（公開 API）· 原始遊戲資訊權利屬 111%',
      'cred.i2': '骰子圖示 47 種', 'cred.i2s': 'rd2-wiki（GitHub）', 'cred.i2l': '程式・結構 MIT · 遊戲圖示・文案屬 111%（非 MIT）',
      'cred.i3': '推薦牌組・熱門牌組', 'cred.i3s': 'DC Inside 隨機骰子2 次畫廊', 'cred.i3l': '標示原文連結',
      'cred.i4': '彈幕傷害效率表', 'cred.i4s': '本站依資料計算 · 參考 DC 54855', 'cred.i4l': '—',
      'cred.i5': '遊戲名稱・商標・圖示・文案', 'cred.i5l': '111 Percent Inc. 及各權利人',
      'cred.s1': '資料 — rd2-lab', 'cred.p1': 'rd2-lab 公開 JSON（dice_tree.json 258 節點・270 邊、locales.json、game_data_metadata.json）。無獨立授權文件 → 標示來源使用。為快照，不保證即時平衡。',
      'cred.s2': '圖示 — rd2-wiki (MIT)', 'cred.p2': 'icons/ PNG 47 種。MIT © 2026 NatsuYuki and rd2-wiki contributors。遊戲圖示・效果文案屬 111 Percent Inc.（不含於 MIT）。',
      'cred.mitLink': 'MIT 授權全文', 'cred.noticeLink': '遊戲資產聲明',
      'cred.s3': '社群文章 — DC Inside', 'cred.p3': '牌組 = 畫廊文章 52727・53501 等整理構成（原文連結）。彈幕傷害 = 參考 DC 54855 表格後依資料重算。',
      'cred.s4': '免責', 'cred.p4': '與 111 Percent Inc. 無合作・贊助・認可的非官方粉絲網站。數值可能隨改版變動，請以遊戲內為準。錯誤請回報 GitHub Issues。',
      'cred.issue': 'GitHub 儲存庫 Issues',
      'priv.title': '隱私權政策 - 隨機骰子2 骰子樹模擬器', 'priv.desc': '隨機骰子2 骰子樹模擬器隱私權政策。',
      'priv.h1': '隱私權政策',
      'priv.s1': '1. 收集・儲存', 'priv.p1': '無註冊・登入 · 伺服器不收集個人資料 · 節點等級・持有資源只存在瀏覽器 localStorage',
      'priv.s2': '2. Cookie・廣告（Google AdSense）', 'priv.p2': '使用 Google AdSense 時可能以第三方 Cookie 顯示個人化廣告。可在 Google 廣告設定或 aboutads.info 拒絕。',
      'priv.s3': '3. 施行日', 'priv.p3': '2026 年 12 月 20 日起施行',
      'dice.crumb': '骰子圖鑑', 'dice.index.title': '隨機骰子2 骰子圖鑑 — 共 {n} 種', 'dice.index.desc': '隨機骰子2 骰子 {n} 種。各系列效果・7 點覺醒・解鎖費用。',
      'dice.index.h1': '隨機骰子2 骰子圖鑑', 'dice.index.lead': 'v{ver} · 共 {n} 種 · 依系列',
      'dice.pageTitle': '隨機骰子2 {name} 骰子 — 說明・覺醒・解鎖費用 | 骰子樹模擬器',
      'dice.pageDesc': '隨機骰子2 {name} 骰子說明、7 點覺醒、{branch} 系解鎖路徑與總費用（金幣 {gold}、核心 {core}）。',
      'dice.s.desc': '說明', 'dice.noDesc': '無說明', 'dice.atk': '攻擊力', 'dice.spd': '攻擊間隔', 'dice.tgt': '目標', 'dice.awk': '7 點覺醒',
      'dice.cost': '解鎖費用・前置路徑', 'dice.th.node': '節點', 'dice.th.type': '類型', 'dice.th.gold': '金幣', 'dice.th.core': '核心',
      'dice.total': '合計', 'dice.base': '基本配發', 'dice.special': '特殊解鎖',
      'dice.specialCore': '額外特殊核心：', 'dice.blocked': '※ 需特殊解鎖：', 'dice.blockedTail': '（未計入費用）', 'dice.branchSuffix': '系',
      'dice.note': '以完全未解鎖為準 · 滿級費用在模擬器中查看',
      'dice.next': '後續節點', 'dice.ctaPrefix': '在模擬器計算', 'dice.ctaSuffix': '路徑 →', 'dice.alt': '骰子圖示'
    }
  };

  // ── helpers ─────────────────────────────────────────────────────────────
  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function normLang(v) {
    if (!v) return null;
    v = String(v).toLowerCase();
    if (v === 'zh' || v === 'zh-tw' || v === 'zh-hant' || v === 'zh_tw') return 'zh-tw';
    if (LANGS.indexOf(v) >= 0) return v;
    return null;
  }

  function urlLang() {
    try { return normLang(new URLSearchParams(location.search).get('lang')); } catch (e) { return null; }
  }

  function detect() {
    return urlLang() || normLang(safeGet(KEY)) || 'ko';
  }

  function format(str, vars) {
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, function (m, k) {
      return (vars[k] !== undefined && vars[k] !== null) ? vars[k] : m;
    });
  }

  function t(key, vars) {
    var table = STR[lang] || STR.ko;
    var s = table[key];
    if (s === undefined) s = STR.ko[key];
    if (s === undefined) return key;
    return format(s, vars);
  }

  function getLang() { return lang; }

  function i18nNode(id) {
    if (lang === 'ko') return null;
    var d = window.RD2_I18N_DATA && window.RD2_I18N_DATA[lang];
    return d && d.nodes ? d.nodes[id] : null;
  }

  var NODE_FIELDS = ['name', 'desc', 'awk', 'tgt', 'ucl'];

  // 노드 객체(DATA)나 id를 현재 언어 텍스트로
  function nodeText(n) {
    var id = typeof n === 'string' ? n : (n && n.id);
    var ko = { name: n && n.name, desc: n && n.desc, awk: n && n.awk, tgt: n && n.tgt, ucl: n && n.ucl };
    var tr = i18nNode(id);
    if (!tr) return ko;
    return {
      name: tr[0] || ko.name || '',
      desc: tr[1] || ko.desc || '',
      awk: tr[2] || ko.awk || '',
      tgt: tr[3] || ko.tgt || '',
      ucl: tr[4] || ko.ucl || ''
    };
  }

  function branchName(b) {
    var num = Number(b);
    if (lang !== 'ko') {
      var d = window.RD2_I18N_DATA && window.RD2_I18N_DATA[lang];
      if (d && d.branches && d.branches[String(num)]) return d.branches[String(num)];
    }
    return t('branch.' + num);
  }

  // 정적 DOM: [data-i18n], [data-i18n-attr], [data-i18n-html], [data-node], [data-branch]
  function koTextOf(el, cacheKey) {
    if (el['__i18nKo_' + cacheKey] === undefined) el['__i18nKo_' + cacheKey] = el.textContent;
    return el['__i18nKo_' + cacheKey];
  }

  function elVars(el) {
    var v = {};
    if (el.dataset) {
      for (var k in el.dataset) {
        if (k.indexOf('var') === 0 && k.length > 3) {
          var name = k.charAt(3).toLowerCase() + k.slice(4);
          v[name] = el.dataset[k];
        }
      }
    }
    return v;
  }

  function apply(root) {
    root = root || document;
    // data-i18n (textContent)
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key, elVars(el));
    });
    // data-i18n-html (innerHTML)
    root.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'), elVars(el));
    });
    // data-i18n-attr="attr:key;attr2:key2"
    root.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i < 0) return;
        var attr = pair.slice(0, i).trim(), key = pair.slice(i + 1).trim();
        if (!attr || !key) return;
        if (el.tagName === 'META' && attr === 'content') {
          if (el['__i18nKoContent'] === undefined) el['__i18nKoContent'] = el.getAttribute('content') || '';
          el.setAttribute(attr, t(key, elVars(el)) || el['__i18nKoContent']);
        } else {
          if (el['__i18nKo_' + attr] === undefined) el['__i18nKo_' + attr] = el.getAttribute(attr) || '';
          el.setAttribute(attr, t(key, elVars(el)) || el['__i18nKo_' + attr]);
        }
      });
    });
    // 노드명/노드 필드
    root.querySelectorAll('[data-node]').forEach(function (el) {
      var id = el.getAttribute('data-node');
      var field = el.getAttribute('data-node-field') || 'name';
      var idx = NODE_FIELDS.indexOf(field);
      if (idx < 0) idx = 0;
      var ko = koTextOf(el, 'node');
      if (lang === 'ko') { el.textContent = ko; return; }
      var tr = i18nNode(id);
      var val = tr && tr[idx];
      el.textContent = val || ko;
    });
    // 계열명
    root.querySelectorAll('[data-branch]:not([data-i18n])').forEach(function (el) {
      var b = el.getAttribute('data-branch');
      var ko = koTextOf(el, 'branch');
      if (lang === 'ko') { el.textContent = ko; return; }
      var d = window.RD2_I18N_DATA && window.RD2_I18N_DATA[lang];
      el.textContent = (d && d.branches && d.branches[b]) || ko;
    });
    // 주사위 도감 페이지: <title>·meta description (한국어는 정적 HTML 원문 사용)
    var body = document.body;
    if (body && body.hasAttribute('data-dice-id')) {
      var md = document.querySelector('meta[name="description"]');
      if (lang === 'ko') {
        if (ORIG_TITLE) document.title = ORIG_TITLE;
        if (md && ORIG_DESC !== null) md.setAttribute('content', ORIG_DESC);
      } else {
        var tr = i18nNode(body.getAttribute('data-dice-id'));
        var dvars = {
          name: (tr && tr[0]) || '', branch: branchName(body.getAttribute('data-branch-id') || ''),
          gold: fmtNum(body.getAttribute('data-gold')), core: fmtNum(body.getAttribute('data-core'))
        };
        document.title = t('dice.pageTitle', dvars);
        if (md) md.setAttribute('content', t('dice.pageDesc', dvars));
      }
    }
  }

  function fmtNum(x) {
    var n = Number(x || 0);
    return isNaN(n) ? String(x || '') : n.toLocaleString('en-US');
  }

  // 내부 링크에 ?lang= 동기화
  function syncLinks() {
    if (!/^https?:$/.test(location.protocol)) return;
    document.querySelectorAll('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href');
      if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
      var abs;
      try { abs = new URL(raw, location.href); } catch (e) { return; }
      if (abs.origin !== location.origin) return;
      if (lang === 'ko') abs.searchParams.delete('lang'); else abs.searchParams.set('lang', lang);
      a.setAttribute('href', abs.pathname + abs.search + abs.hash);
    });
  }

  function updateUrl() {
    if (!/^https?:$/.test(location.protocol)) return;
    try {
      var url = new URL(location.href);
      if (lang === 'ko') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function mountSwitcher() {
    var boxes = document.querySelectorAll('#langSwitch, [data-lang-switch]');
    boxes.forEach(function (box) {
      box.innerHTML = '';
      LANGS.forEach(function (l) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lang-btn' + (l === lang ? ' active' : '');
        b.setAttribute('data-lang', l);
        b.textContent = LABEL[l];
        b.title = { ko: '한국어', en: 'English', ja: '日本語', 'zh-tw': '繁體中文' }[l];
        b.addEventListener('click', function () { setLang(l); });
        box.appendChild(b);
      });
    });
  }

  function refreshSwitchers() {
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
  }

  function injectStyle() {
    if (document.getElementById('rd2-i18n-style')) return;
    var s = document.createElement('style');
    s.id = 'rd2-i18n-style';
    var font = '-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans TC",sans-serif';
    s.textContent = '.lang-switch{display:inline-flex;align-items:center;gap:2px;flex-shrink:0;background:#E5E8EB;border-radius:999px;padding:3px}' +
      '.lang-btn{appearance:none;border:0;background:transparent;color:#8B95A1;font:600 11px/1 ' + font + ';' +
      'padding:5px 8px;border-radius:999px;cursor:pointer;white-space:nowrap;min-height:26px;transition:background .15s,color .15s}' +
      '.lang-btn:hover{color:#4E5968}' +
      '.lang-btn.active{background:#FFFFFF;color:#3182F6;font-weight:700;box-shadow:0 1px 3px rgba(25,31,40,.10)}' +
      'body.rd2-drawer-open{overflow:hidden}' +
      '.rd2-drawer-backdrop{position:fixed;inset:0;background:rgba(25,31,40,.42);z-index:90;opacity:0;pointer-events:none;transition:opacity .2s ease}' +
      '.rd2-drawer-backdrop.open{opacity:1;pointer-events:auto}' +
      '.rd2-drawer{position:fixed;top:0;right:0;bottom:0;width:min(304px,84vw);z-index:95;background:#FFFFFF;border-radius:24px 0 0 24px;' +
      'box-shadow:-12px 0 40px rgba(25,31,40,.16);transform:translateX(105%);transition:transform .24s cubic-bezier(.2,.8,.2,1);' +
      'display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) 12px max(18px,env(safe-area-inset-bottom))}' +
      '.rd2-drawer.open{transform:translateX(0)}' +
      '.rd2-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 10px 14px}' +
      '.rd2-drawer-title{font-size:18px;font-weight:800;letter-spacing:-.01em;color:#191F28;font-family:' + font + '}' +
      '.rd2-drawer-close{appearance:none;width:38px;height:38px;border:0;border-radius:12px;background:#F2F4F6;color:#4E5968;' +
      'font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
      '.rd2-drawer-nav{display:flex;flex-direction:column;overflow-y:auto;gap:2px}' +
      '.rd2-drawer-nav a{display:flex;align-items:center;min-height:50px;padding:0 14px;border-radius:14px;font-size:15px;font-weight:600;' +
      'color:#191F28;text-decoration:none;font-family:' + font + '}' +
      '.rd2-drawer-nav a:hover{background:#F2F4F6;text-decoration:none}' +
      '.rd2-drawer-nav a.rd2-drawer-home{color:#3182F6;font-weight:700}' +
      '.rd2-drawer-sep{height:1px;background:#F2F4F6;margin:8px 14px}';
    (document.head || document.documentElement).appendChild(s);
  }

  // ☰ 드로어 — 모든 페이지 공용 (링크는 이 스크립트 기준 경로로 만든다)
  var DRAWER_MAIN = [['start.html', 'nav.start', '초보 가이드'], ['decks.html', 'nav.decks', '추천덱'],
    ['dice/', 'nav.dice', '주사위 도감'], ['tips.html', 'nav.tips', '모불뎀 팁']];
  var DRAWER_MORE = [['updates.html', 'nav.updates', '업데이트'], ['guide.html', 'nav.guide', '사용법'],
    ['credits.html', 'nav.credits', '출처'], ['privacy.html', 'nav.privacy', '개인정보']];

  function setDrawer(open) {
    var d = document.getElementById('rd2Drawer'), bd = document.getElementById('rd2DrawerBackdrop');
    if (!d || !bd) return;
    d.classList.toggle('open', open);
    bd.classList.toggle('open', open);
    d.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.querySelectorAll('#btnMenu, [data-menu-btn]').forEach(function (b) {
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.body.classList.toggle('rd2-drawer-open', open);
  }

  function mountDrawer() {
    if (document.getElementById('rd2Drawer')) return;
    var links = '<a class="rd2-drawer-home" href="' + (ROOT || './') + '" data-i18n="nav.sim">시뮬레이터</a>';
    DRAWER_MAIN.forEach(function (it) {
      links += '<a href="' + ROOT + it[0] + '" data-i18n="' + it[1] + '">' + it[2] + '</a>';
    });
    links += '<div class="rd2-drawer-sep" role="separator"></div>';
    DRAWER_MORE.forEach(function (it) {
      links += '<a href="' + ROOT + it[0] + '" data-i18n="' + it[1] + '">' + it[2] + '</a>';
    });
    var bd = document.createElement('div');
    bd.className = 'rd2-drawer-backdrop';
    bd.id = 'rd2DrawerBackdrop';
    var d = document.createElement('aside');
    d.className = 'rd2-drawer';
    d.id = 'rd2Drawer';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-hidden', 'true');
    d.setAttribute('data-i18n-attr', 'aria-label:nav.menuTitle');
    d.innerHTML = '<div class="rd2-drawer-head"><span class="rd2-drawer-title" data-i18n="nav.menuTitle">메뉴</span>' +
      '<button type="button" class="rd2-drawer-close" data-i18n-attr="aria-label:nav.close">✕</button></div>' +
      '<nav class="rd2-drawer-nav">' + links + '</nav>';
    document.body.appendChild(bd);
    document.body.appendChild(d);
    bd.addEventListener('click', function () { setDrawer(false); });
    d.querySelector('.rd2-drawer-close').addEventListener('click', function () { setDrawer(false); });
    d.querySelectorAll('.rd2-drawer-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });
    document.querySelectorAll('#btnMenu, [data-menu-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () { setDrawer(!d.classList.contains('open')); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.classList.contains('open')) setDrawer(false);
    });
  }

  function notify() {
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) {} });
  }

  function setHtmlLang() {
    document.documentElement.lang = HTML_LANG[lang] || lang;
  }

  function setLang(next) {
    next = normLang(next) || 'ko';
    if (next === lang) { refreshSwitchers(); return; }
    lang = next;
    safeSet(KEY, lang);
    setHtmlLang();
    apply(document);
    syncLinks();
    updateUrl();
    refreshSwitchers();
    notify();
  }

  function onLangChange(fn) { if (typeof fn === 'function') listeners.push(fn); }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    injectStyle();
    mountDrawer();
    lang = detect();
    setHtmlLang();
    mountSwitcher();
    apply(document);
    syncLinks();
    refreshSwitchers();
    notify();
  }

  lang = detect();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.RD2I18N = {
    LANGS: LANGS, LABEL: LABEL,
    getLang: getLang, detect: detect, t: t, format: format,
    nodeText: nodeText, branchName: branchName, i18nNode: i18nNode,
    setLang: setLang, apply: apply, onLangChange: onLangChange, syncLinks: syncLinks
  };
})();
