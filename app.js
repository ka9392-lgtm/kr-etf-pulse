/* =========================================================
   KR ETF Pulse — app.js
   Vanilla JS, no dependencies, ES2017-compatible.
   Sections: data · i18n · table · comparison · simulator · prompt studio
   ========================================================= */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Sample dataset
     Expense ratios and distribution yields are approximate reference
     values for demonstration, not live quotes. Replace this array (or
     hydrate it from data.go.kr) before relying on any number.
     ------------------------------------------------------------------ */
  var ETFS = [
    { code: '069500', name: { en: 'KODEX 200', ko: 'KODEX 200' }, market: 'KR', cat: 'broad', ter: 0.15, yld: 1.4 },
    { code: '102110', name: { en: 'TIGER 200', ko: 'TIGER 200' }, market: 'KR', cat: 'broad', ter: 0.05, yld: 1.5 },
    { code: '278530', name: { en: 'KODEX 200 Total Return', ko: 'KODEX 200 TR' }, market: 'KR', cat: 'broad', ter: 0.05, yld: 0 },
    { code: '379800', name: { en: 'KODEX US S&P500 TR', ko: 'KODEX 미국S&P500 TR' }, market: 'KR', cat: 'broad', ter: 0.07, yld: 0 },
    { code: '133690', name: { en: 'TIGER US Nasdaq 100', ko: 'TIGER 미국나스닥100' }, market: 'KR', cat: 'growth', ter: 0.07, yld: 0.2 },
    { code: '279530', name: { en: 'KODEX High Dividend', ko: 'KODEX 고배당' }, market: 'KR', cat: 'dividend', ter: 0.30, yld: 3.2 },
    { code: '211560', name: { en: 'TIGER Dividend Growth', ko: 'TIGER 배당성장' }, market: 'KR', cat: 'dividend', ter: 0.29, yld: 2.1 },
    { code: '458730', name: { en: 'TIGER US Dividend Dow Jones', ko: 'TIGER 미국배당다우존스' }, market: 'KR', cat: 'dividend', ter: 0.09, yld: 3.4 },
    { code: '148070', name: { en: 'KODEX Korea 10Y Treasury', ko: 'KODEX 국고채10년' }, market: 'KR', cat: 'bond', ter: 0.15, yld: 2.6 },
    { code: '305080', name: { en: 'TIGER US 10Y Treasury Futures', ko: 'TIGER 미국채10년선물' }, market: 'KR', cat: 'bond', ter: 0.10, yld: 3.0 },
    { code: '091160', name: { en: 'KODEX Semiconductor', ko: 'KODEX 반도체' }, market: 'KR', cat: 'sector', ter: 0.45, yld: 0.8 },
    { code: 'VOO', name: { en: 'Vanguard S&P 500 ETF', ko: '뱅가드 S&P500' }, market: 'US', cat: 'broad', ter: 0.03, yld: 1.2 },
    { code: 'SPY', name: { en: 'SPDR S&P 500 ETF Trust', ko: 'SPDR S&P500' }, market: 'US', cat: 'broad', ter: 0.0945, yld: 1.2 },
    { code: 'QQQ', name: { en: 'Invesco QQQ Trust', ko: '인베스코 QQQ' }, market: 'US', cat: 'growth', ter: 0.20, yld: 0.6 },
    { code: 'SCHD', name: { en: 'Schwab US Dividend Equity ETF', ko: '찰스슈왑 미국배당주' }, market: 'US', cat: 'dividend', ter: 0.06, yld: 3.6 },
    { code: 'VYM', name: { en: 'Vanguard High Dividend Yield ETF', ko: '뱅가드 고배당' }, market: 'US', cat: 'dividend', ter: 0.06, yld: 2.9 },
    { code: 'BND', name: { en: 'Vanguard Total Bond Market ETF', ko: '뱅가드 미국종합채권' }, market: 'US', cat: 'bond', ter: 0.03, yld: 3.9 },
    { code: 'JEPI', name: { en: 'JPMorgan Equity Premium Income ETF', ko: 'JP모건 커버드콜 인컴' }, market: 'US', cat: 'income', ter: 0.35, yld: 7.4 }
  ];

  var CATS = ['broad', 'dividend', 'growth', 'bond', 'income', 'sector'];

  var FOCUS = [
    { id: 'cost', en: 'Total cost of ownership — TER, spreads, brokerage, FX conversion', ko: '총비용 — 총보수, 스프레드, 수수료, 환전 비용' },
    { id: 'yield', en: 'Distribution quality — is the yield sustainable, and what pays for it', ko: '분배 지속성 — 배당수익률이 지속 가능한지, 재원은 무엇인지' },
    { id: 'tax', en: 'Korean tax treatment for this account — withholding, capital gains, ISA/pension deferral', ko: '한국 과세 — 원천징수, 양도차익, ISA·연금 과세이연' },
    { id: 'fx', en: 'Currency exposure — hedged vs unhedged, and what a KRW/USD move does', ko: '환율 노출 — 환헤지 여부, 원·달러 변동의 영향' },
    { id: 'risk', en: 'The risks that actually differ — concentration, rates, structure, counterparty', ko: '실질적으로 다른 위험 — 집중도, 금리, 상품 구조, 거래상대방' },
    { id: 'overlap', en: 'Overlap — how much of the same exposure I would be buying twice', ko: '중복 — 같은 노출을 얼마나 두 번 사게 되는지' },
    { id: 'implement', en: 'Implementation — rebalancing bands, accumulating vs distributing, order size and timing', ko: '실행 — 리밸런싱 밴드, TR·분배형 선택, 주문 규모와 시점' },
    { id: 'backtest', en: 'A backtest design I can run myself on public data — a design, not a backtest result', ko: '공공데이터로 직접 돌릴 백테스트 설계 — 결과가 아니라 설계' }
  ];

  /* ------------------------------------------------------------------
     2. Strings
     ------------------------------------------------------------------ */
  var I18N = {
    en: {
      'a11y.skip': 'Skip to content',
      'brand.tag': 'Research Studio',
      'nav.explorer': 'Explorer',
      'nav.simulator': 'Simulator',
      'nav.api': 'Data & API',
      'nav.studio': 'Prompt Studio',
      'lang.aria': 'Switch language to Korean',
      'theme.aria': 'Toggle dark and light theme',

      'hero.eyebrow': 'Public data × ETF research · zero build step',
      'hero.title': 'Compare Korean and US ETFs<br><span class="accent">without the noise.</span>',
      'hero.lede': "A one-page research studio: filter 18 representative ETFs, model fees and distributions over time, generate a structured AI research brief, and wire the whole thing to Korea's public data APIs.",
      'hero.cta1': 'Compare ETFs',
      'hero.cta2': 'Build a research prompt',
      'hero.kpi1': 'ETFs in the sample set',
      'hero.kpi2': 'Lowest expense ratio',
      'hero.kpi3': 'Median distribution yield',
      'hero.kpi4': 'Runtime dependencies',

      'explorer.kicker': '01 / Explorer',
      'explorer.title': 'The funds people actually hold',
      'explorer.sub': 'Representative Korean- and US-listed ETFs with approximate expense ratios and distribution yields. Filter, sort, and pick up to four to compare side by side.',
      'explorer.searchLabel': 'Search funds',
      'explorer.searchPh': 'Search ticker or name',
      'explorer.market': 'Market',
      'explorer.all': 'All',
      'explorer.kr': 'Korea',
      'explorer.us': 'US',
      'explorer.category': 'Category',
      'explorer.sort': 'Sort by',
      'explorer.reset': 'Reset',
      'explorer.empty': 'No funds match those filters. Try clearing the search.',
      'explorer.hint': 'Select up to 4 funds — the comparison panel builds itself.',
      'explorer.sample': 'Sample data, not live quotes',
      'explorer.allCats': 'All categories',
      'explore.count': '{n} of {total} funds',

      'table.select': 'Select',
      'table.fund': 'Fund',
      'table.market': 'Market',
      'table.category': 'Category',
      'table.ter': 'TER',
      'table.yield': 'Yield',
      'table.fee': 'Fee / ₩10M',
      'table.add': 'Add {name} to the comparison',

      'sort.ter': 'Lowest expense ratio',
      'sort.yield': 'Highest distribution yield',
      'sort.name': 'Name A–Z',
      'sort.market': 'Market (KR first)',

      'cat.broad': 'Broad market',
      'cat.dividend': 'Dividend',
      'cat.growth': 'Growth / tech',
      'cat.bond': 'Bond',
      'cat.income': 'Income / covered call',
      'cat.sector': 'Sector',

      'compare.title': 'Side-by-side',
      'compare.clear': 'Clear',
      'compare.amount': 'Amount per fund',
      'compare.gross': 'Gross return',
      'compare.years': 'Horizon',
      'compare.note': 'Projection treats the gross return as total return before fees and reinvests all distributions. Fees are deducted from the balance each year.',
      'compare.sub': '₩{amount} per fund · {years}-year horizon · {gross}% gross return before fees.',
      'compare.one': 'Pick one more fund to compare.',
      'compare.feeYr': 'Annual fee',
      'compare.yieldYr': 'Annual distributions',
      'compare.val': 'Value in {years}y',
      'compare.cover': 'Distributions vs fee',
      'compare.remove': 'Remove {name}',
      'compare.limit': 'Four funds is the limit — clear one to add another.',
      'compare.covered': '{pct} covered',

      'simulator.kicker': '02 / Simulator',
      'simulator.title': 'What the fee actually costs',
      'simulator.sub': 'Monthly compounding with regular contributions. Distributions either reinvest or arrive as cash. Every assumption is written under the numbers.',
      'sim.inputs': 'Inputs',
      'sim.preset': 'Load from sample',
      'sim.presetPh': 'Load a fund…',
      'sim.initial': 'Starting amount',
      'sim.monthly': 'Monthly contribution',
      'sim.years': 'Horizon',
      'sim.gross': 'Gross annual return',
      'sim.yield': 'Distribution yield',
      'sim.ter': 'Expense ratio (TER)',
      'sim.reinvest': 'Reinvest distributions',
      'sim.reinvestHint': 'Off: distributions are paid out as cash and never compound.',
      'sim.assumptions': 'Assumptions: contributions at the end of each month; TER charged monthly as a fraction of the balance; gross return is total return before fees, split into price return (gross − yield) and distributions. Money-weighted return is the monthly IRR, annualised.',
      'sim.csv': 'Download projection (CSV)',

      'unit.years': 'yrs',

      'chart.title': 'Projected value',
      'chart.value': 'Portfolio',
      'chart.contrib': 'Contributed',
      'chart.aria': 'Line chart of projected portfolio value against total contributions over time.',
      'chart.year': 'Year {n}',
      'chart.tipValue': 'Value',
      'chart.tipContrib': 'Contributed',

      'stats.contributed': 'Contributed',
      'stats.final': 'Projected value',
      'stats.gain': 'Net gain',
      'stats.fees': 'Fees paid',
      'stats.divs': 'Distributions',
      'stats.irr': 'Money-weighted return',

      'api.kicker': '03 / Data & API',
      'api.title': 'Wire it to the source',
      'api.sub': 'Three open datasets from data.go.kr cover most of what this studio needs. They are free, refreshed on a schedule rather than in real time — which is exactly what a research tool should use.',
      'api.krx': 'KRX · FSC',
      'api.molit': 'MOLIT',
      'api.ds1': 'Daily close, NAV, change, volume and market cap for every listed ETF. One operation per product type: ETF, ETN, ELW.',
      'api.ds2': 'The same daily quote model for common stocks and beneficiaries — useful for the underlying holdings behind an ETF.',
      'api.ds3': 'Reported apartment transactions by district code and contract month — the property leg of a Korean household balance sheet.',
      'api.kv.fields': 'Fields',
      'api.kv.limit': 'Dev traffic',
      'api.kv.params': 'Params',
      'api.open': 'Open dataset ↗',
      'api.stepsTitle': 'Five minutes to your first call',
      'api.step1': 'Sign in at data.go.kr, search the dataset, and press 활용신청. Most financial datasets are approved automatically.',
      'api.step2': 'Copy the 일반 인증키 (Encoding) from 마이페이지 → Open API. The key arrives already URL-encoded.',
      'api.step3': 'Use the endpoint path printed on the dataset page. Older path variants circulate in blog posts and return an auth error.',
      'api.step4': 'Send one call with resultType=json and check the header resultCode before parsing the body.',
      'api.step5': 'Cache the response. The FSC data is refreshed once a day, after 13:00 on the next business day.',
      'api.snippetTitle': 'Minimal client',
      'api.copy': 'Copy',
      'api.doubleEncode': "With URLSearchParams, pass the decoded key — an encoding key gets its % signs encoded twice and the portal answers SERVICE_KEY_IS_NOT_REGISTERED.",
      'api.corsTitle': 'GitHub Pages cannot call this directly',
      'api.cors': "The portal does not send CORS headers for browser origins, so a static page's fetch will be blocked. Put a serverless function (Cloudflare Worker, Netlify, Vercel) in front, or fetch at build time and commit a JSON snapshot. This demo ships a hand-checked sample set instead of a live key.",
      'api.licenseTitle': 'Check the licence before you publish',
      'api.license': "The FSC securities datasets are 공공누리 제4유형: attribution, non-commercial, no derivatives. Commercial use needs a paid licence from the KRX Data Marketplace. The MOLIT transaction data has no such restriction.",

      'studio.kicker': '04 / Prompt Studio',
      'studio.title': 'Ask better questions',
      'studio.sub': 'Most ETF answers go wrong on cost, tax and currency, because the model was never told the account or the horizon. Compose a brief that states them, then paste it into Grok, ChatGPT or Claude.',
      'studio.sync': 'Use comparison picks',
      'studio.model': 'Target model',
      'studio.modelAny': 'Any model',
      'studio.funds': 'Funds to analyse',
      'studio.focus': 'Analysis focus',
      'studio.account': 'Account',
      'studio.acc.taxable': 'Taxable brokerage',
      'studio.acc.isa': 'ISA',
      'studio.acc.pension': 'Pension savings / IRP',
      'studio.acc.foreign': 'US brokerage (direct)',
      'studio.horizon': 'Horizon (years)',
      'studio.risk': 'Risk tolerance',
      'studio.risk.low': 'Conservative',
      'studio.risk.mid': 'Balanced',
      'studio.risk.high': 'Aggressive',
      'studio.format': 'Output format',
      'studio.fmt.table': 'Comparison table + summary',
      'studio.fmt.memo': 'Investment memo',
      'studio.fmt.check': 'Decision checklist',
      'studio.outLang': 'Brief language',
      'studio.notes': 'Your situation (optional)',
      'studio.notesPh': 'e.g. 15 years to retirement, already hold a US growth ETF, want lower volatility',
      'studio.preview': 'Prompt preview',
      'studio.copy': 'Copy',
      'studio.download': '.md',
      'studio.open': 'Open Grok ↗',
      'studio.foot': 'The prompt asks the model for sources, dates and explicit unknowns — so you can tell a researched answer from a confident guess.',
      'studio.tokens': '~{n} tokens',
      'studio.needFund': 'Pick at least one fund to generate a brief.',
      'studio.fundsPicked': '{n} selected',

      'prompt.needsFund': 'Select at least one fund on the left to generate a brief.',

      'toast.copied': 'Copied to clipboard',
      'toast.copyFail': 'Copy failed — select the text and copy manually',
      'toast.csv': 'Projection downloaded',
      'toast.grok': 'Prompt copied — paste it into Grok',
      'toast.synced': 'Comparison picks applied',

      'footer.built': 'Built for Grok for Builders · vanilla HTML, CSS and JS · no build step, no trackers.',
      'footer.disclaimer': "Educational tool, not investment advice. Sample figures are approximate reference values, not live quotes — check the issuer's fact sheet or the APIs above before you rely on them.",
      'footer.license': 'MIT licensed · © 2026 hotae kim',
      'footer.repo': 'Repository'
    },

    ko: {
      'a11y.skip': '본문으로 건너뛰기',
      'brand.tag': '리서치 스튜디오',
      'nav.explorer': 'ETF 탐색',
      'nav.simulator': '시뮬레이터',
      'nav.api': '데이터·API',
      'nav.studio': '프롬프트 스튜디오',
      'lang.aria': '영어로 전환',
      'theme.aria': '다크·라이트 테마 전환',

      'hero.eyebrow': '공공데이터 × ETF 리서치 · 빌드 없음',
      'hero.title': '한국·미국 ETF를<br><span class="accent">군더더기 없이.</span>',
      'hero.lede': '한 페이지 리서치 스튜디오입니다. 대표 ETF 18종을 걸러 보고, 보수와 분배를 장기 시뮬레이션하고, AI 리서치 브리프를 만들고, 공공데이터 API까지 연결합니다.',
      'hero.cta1': 'ETF 비교하기',
      'hero.cta2': '리서치 프롬프트 만들기',
      'hero.kpi1': '표본 ETF',
      'hero.kpi2': '최저 총보수',
      'hero.kpi3': '분배수익률 중위값',
      'hero.kpi4': '런타임 의존성',

      'explorer.kicker': '01 / ETF 탐색',
      'explorer.title': '실제로 많이 담는 ETF들',
      'explorer.sub': '한국·미국에 상장된 대표 ETF와 대략적인 총보수·분배수익률입니다. 걸러 보고, 정렬하고, 최대 4종을 골라 나란히 비교하세요.',
      'explorer.searchLabel': 'ETF 검색',
      'explorer.searchPh': '티커 또는 이름으로 검색',
      'explorer.market': '시장',
      'explorer.all': '전체',
      'explorer.kr': '한국',
      'explorer.us': '미국',
      'explorer.category': '분류',
      'explorer.sort': '정렬',
      'explorer.reset': '초기화',
      'explorer.empty': '조건에 맞는 ETF가 없습니다. 검색어를 지워 보세요.',
      'explorer.hint': '최대 4종까지 선택하면 아래에 비교 패널이 생깁니다.',
      'explorer.sample': '표본 데이터 · 실시간 시세 아님',
      'explorer.allCats': '전체 분류',
      'explore.count': '전체 {total}종 중 {n}종',

      'table.select': '선택',
      'table.fund': '종목',
      'table.market': '시장',
      'table.category': '분류',
      'table.ter': '총보수',
      'table.yield': '분배율',
      'table.fee': '연 보수(1천만원)',
      'table.add': '{name} 비교에 추가',

      'sort.ter': '총보수 낮은 순',
      'sort.yield': '분배율 높은 순',
      'sort.name': '이름 가나다순',
      'sort.market': '시장(한국 먼저)',

      'cat.broad': '시장대표',
      'cat.dividend': '배당',
      'cat.growth': '성장·기술',
      'cat.bond': '채권',
      'cat.income': '인컴·커버드콜',
      'cat.sector': '섹터',

      'compare.title': '나란히 비교',
      'compare.clear': '전체 해제',
      'compare.amount': '종목당 투자금',
      'compare.gross': '총수익률 가정',
      'compare.years': '기간',
      'compare.note': '총수익률은 보수 차감 전 총수익으로 보고 분배금은 전액 재투자한다고 가정합니다. 보수는 매년 잔액에서 차감합니다.',
      'compare.sub': '종목당 {amount}원 · {years}년 · 보수 차감 전 총수익률 {gross}% 기준입니다.',
      'compare.one': '한 종목을 더 고르면 비교가 됩니다.',
      'compare.feeYr': '연 보수',
      'compare.yieldYr': '연 분배금',
      'compare.val': '{years}년 후 평가액',
      'compare.cover': '분배금 대비 보수',
      'compare.remove': '{name} 제거',
      'compare.limit': '4종까지 비교할 수 있습니다. 하나를 해제해 주세요.',
      'compare.covered': '{pct} 충당',

      'simulator.kicker': '02 / 시뮬레이터',
      'simulator.title': '보수가 실제로 얼마인가',
      'simulator.sub': '매월 적립하고 월 단위로 복리 계산합니다. 분배금은 재투자하거나 현금으로 받습니다. 가정은 숫자 아래에 모두 적어 두었습니다.',
      'sim.inputs': '입력값',
      'sim.preset': '표본에서 불러오기',
      'sim.presetPh': 'ETF 선택…',
      'sim.initial': '초기 투자금',
      'sim.monthly': '월 적립금',
      'sim.years': '투자기간',
      'sim.gross': '연 총수익률',
      'sim.yield': '분배수익률',
      'sim.ter': '총보수(TER)',
      'sim.reinvest': '분배금 재투자',
      'sim.reinvestHint': '끄면 분배금을 현금으로 받고 복리되지 않습니다.',
      'sim.assumptions': '가정: 적립금은 매월 말에 넣고, 총보수는 매월 잔액에서 차감하며, 총수익률은 보수 차감 전 총수익으로 보아 주가수익(총수익 − 분배율)과 분배로 나눕니다. 연환산 수익률은 월 단위 IRR을 연율화한 값입니다.',
      'sim.csv': '시뮬레이션 CSV 내려받기',

      'unit.years': '년',

      'chart.title': '평가액 추이',
      'chart.value': '평가액',
      'chart.contrib': '누적 원금',
      'chart.aria': '시간에 따른 평가액과 누적 원금을 나타낸 선 그래프입니다.',
      'chart.year': '{n}년차',
      'chart.tipValue': '평가액',
      'chart.tipContrib': '누적 원금',

      'stats.contributed': '누적 원금',
      'stats.final': '예상 평가액',
      'stats.gain': '순수익',
      'stats.fees': '누적 보수',
      'stats.divs': '누적 분배금',
      'stats.irr': '연환산 수익률(IRR)',

      'api.kicker': '03 / 데이터·API',
      'api.title': '실제 데이터로 연결하기',
      'api.sub': '공공데이터포털의 오픈 API 세 개면 이 스튜디오에 필요한 대부분이 채워집니다. 무료이고 정해진 주기로 갱신되며, 실시간은 아닙니다. 리서치 도구에는 오히려 그게 맞습니다.',
      'api.krx': 'KRX · 금융위',
      'api.molit': '국토부',
      'api.ds1': '상장 ETF의 종가·NAV·등락률·거래량·시가총액을 일 단위로 제공합니다. ETF·ETN·ELW 각각 오퍼레이션이 있습니다.',
      'api.ds2': '일반 주식과 수익증권에도 같은 시세 모델을 제공합니다. ETF의 기초자산을 들여다볼 때 씁니다.',
      'api.ds3': '법정동코드와 계약월로 아파트 매매 신고 내역을 조회합니다. 한국 가계 자산의 부동산 쪽 다리입니다.',
      'api.kv.fields': '필드',
      'api.kv.limit': '개발계정 한도',
      'api.kv.params': '요청변수',
      'api.open': '데이터셋 열기 ↗',
      'api.stepsTitle': '5분이면 첫 호출까지',
      'api.step1': 'data.go.kr에 로그인해 데이터셋을 찾고 활용신청을 누릅니다. 금융 데이터는 대부분 자동 승인됩니다.',
      'api.step2': '마이페이지 → Open API에서 일반 인증키(Encoding)를 복사합니다. 키는 이미 URL 인코딩된 상태입니다.',
      'api.step3': '데이터셋 페이지에 적힌 호출 경로를 그대로 씁니다. 블로그에 도는 예전 경로는 인증 오류가 납니다.',
      'api.step4': 'resultType=json으로 한 번 호출해 보고, 본문을 파싱하기 전에 header의 resultCode를 확인합니다.',
      'api.step5': '응답을 캐시합니다. 금융위 데이터는 다음 영업일 13시 이후 하루 한 번 갱신됩니다.',
      'api.snippetTitle': '최소 호출 예제',
      'api.copy': '복사',
      'api.doubleEncode': 'URLSearchParams를 쓸 때는 디코딩된 키를 넣으세요. 인코딩 키를 그대로 넣으면 %가 두 번 인코딩되어 SERVICE_KEY_IS_NOT_REGISTERED가 돌아옵니다.',
      'api.corsTitle': 'GitHub Pages에서는 직접 호출이 안 됩니다',
      'api.cors': '포털이 브라우저 출처에 CORS 헤더를 주지 않아 정적 페이지의 fetch는 막힙니다. 서버리스 함수(Cloudflare Worker, Netlify, Vercel)를 앞에 두거나, 빌드 시점에 받아 JSON 스냅숏으로 커밋하세요. 이 데모는 실시간 키 대신 손으로 확인한 표본 데이터를 씁니다.',
      'api.licenseTitle': '공개 전에 라이선스를 확인하세요',
      'api.license': '금융위원회 증권 데이터는 공공누리 제4유형(출처표시·비상업·변경금지)입니다. 상업적 이용은 KRX 데이터마켓플레이스에서 유료로 사야 합니다. 국토부 실거래가에는 이런 제한이 없습니다.',

      'studio.kicker': '04 / 프롬프트 스튜디오',
      'studio.title': '더 나은 질문 만들기',
      'studio.sub': 'ETF 답변이 비용·세금·환율에서 틀리는 건 모델이 계좌와 기간을 몰라서입니다. 그걸 명시한 브리프를 만들어 Grok·ChatGPT·Claude에 붙여 넣으세요.',
      'studio.sync': '비교 선택 가져오기',
      'studio.model': '대상 모델',
      'studio.modelAny': '아무 모델',
      'studio.funds': '분석할 ETF',
      'studio.focus': '분석 초점',
      'studio.account': '계좌',
      'studio.acc.taxable': '일반 위탁',
      'studio.acc.isa': 'ISA',
      'studio.acc.pension': '연금저축·IRP',
      'studio.acc.foreign': '해외 직접 투자',
      'studio.horizon': '투자기간(년)',
      'studio.risk': '위험 성향',
      'studio.risk.low': '안정형',
      'studio.risk.mid': '중립형',
      'studio.risk.high': '공격형',
      'studio.format': '결과물 형식',
      'studio.fmt.table': '비교표 + 요약',
      'studio.fmt.memo': '투자 메모',
      'studio.fmt.check': '의사결정 체크리스트',
      'studio.outLang': '브리프 언어',
      'studio.notes': '내 상황(선택)',
      'studio.notesPh': '예: 은퇴까지 15년, 미국 성장 ETF는 이미 보유, 변동성을 낮추고 싶음',
      'studio.preview': '프롬프트 미리보기',
      'studio.copy': '복사',
      'studio.download': '.md',
      'studio.open': 'Grok 열기 ↗',
      'studio.foot': '출처·기준일·모르는 값을 명시하도록 요구하는 프롬프트입니다. 조사한 답변과 그럴듯한 추측을 구분할 수 있습니다.',
      'studio.tokens': '약 {n} 토큰',
      'studio.needFund': '브리프를 만들려면 ETF를 하나 이상 고르세요.',
      'studio.fundsPicked': '{n}종 선택',

      'prompt.needsFund': '왼쪽에서 ETF를 하나 이상 고르면 브리프가 만들어집니다.',

      'toast.copied': '클립보드에 복사했습니다',
      'toast.copyFail': '복사하지 못했습니다. 직접 선택해 복사해 주세요',
      'toast.csv': '시뮬레이션 파일을 내려받았습니다',
      'toast.grok': '프롬프트를 복사했습니다. Grok에 붙여 넣으세요',
      'toast.synced': '비교 선택을 가져왔습니다',

      'footer.built': 'Grok for Builders 지원작 · 순수 HTML·CSS·JS · 빌드 없음, 추적 없음.',
      'footer.disclaimer': '학습·연구용 도구이며 투자 권유가 아닙니다. 표본 수치는 대략적인 참고값이지 실시간 시세가 아니므로, 의사결정 전에 운용사 팩트시트나 위 API로 확인하세요.',
      'footer.license': 'MIT 라이선스 · © 2026 hotae kim',
      'footer.repo': '저장소'
    }
  };

  /* ------------------------------------------------------------------
     3. State & helpers
     ------------------------------------------------------------------ */
  var state = {
    lang: 'en',
    theme: 'dark',
    q: '',
    market: 'ALL',
    cat: 'ALL',
    sort: 'ter',
    selected: [],
    outLangTouched: false,
    promptFunds: ['VOO', '069500', 'SCHD'],
    focus: ['cost', 'yield', 'tax']
  };

  var lastRows = null;

  function $(id) { return document.getElementById(id); }

  function byCode(code) {
    for (var i = 0; i < ETFS.length; i++) {
      if (ETFS[i].code === code) return ETFS[i];
    }
    return null;
  }

  function nameOf(e) { return e.name[state.lang] || e.name.en; }

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.en;
    var s = dict[key];
    if (s === undefined) s = I18N.en[key];
    if (s === undefined) return key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m;
      });
    }
    return s;
  }

  function num(v) {
    var n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }

  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

  function fmtInt(n) {
    return Math.round(n).toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US');
  }

  function money(n) { return '₩' + fmtInt(n); }

  function pct(n, d) {
    if (d === undefined) d = 2;
    var s = Number(n).toFixed(d);
    s = s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    return s + '%';
  }

  function compact(n) {
    var a = Math.abs(n);
    if (state.lang === 'ko') {
      if (a >= 1e8) return trimZero((n / 1e8).toFixed(a >= 1e10 ? 0 : 1)) + '억';
      if (a >= 1e4) return Math.round(n / 1e4).toLocaleString('ko-KR') + '만';
      return fmtInt(n);
    }
    if (a >= 1e9) return trimZero((n / 1e9).toFixed(a >= 1e10 ? 0 : 1)) + 'B';
    if (a >= 1e6) return trimZero((n / 1e6).toFixed(a >= 1e9 ? 0 : 1)) + 'M';
    if (a >= 1e3) return trimZero((n / 1e3).toFixed(0)) + 'K';
    return fmtInt(n);
  }

  function trimZero(s) { return s.replace(/\.0$/, ''); }

  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  function copyText(text, okMsg, failMsg) {
    function done() { toast(okMsg); }
    function fail() { toast(failMsg); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else fail();
      } catch (e) { fail(); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  /* ------------------------------------------------------------------
     4. Theme & language
     ------------------------------------------------------------------ */
  function setTheme(theme, persist) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070a0f' : '#f4f7fb');
    if (persist) store('krep.theme', theme);
    if (lastRows) drawChart(lastRows);
  }

  function applyStaticText() {
    document.documentElement.lang = state.lang;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }

    var htmlNodes = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmlNodes.length; j++) {
      htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute('data-i18n-html'));
    }

    var attrNodes = document.querySelectorAll('[data-i18n-attr]');
    for (var k = 0; k < attrNodes.length; k++) {
      var spec = attrNodes[k].getAttribute('data-i18n-attr').split(',');
      for (var m = 0; m < spec.length; m++) {
        var pair = spec[m].split(':');
        if (pair.length === 2) attrNodes[k].setAttribute(pair[0].trim(), t(pair[1].trim()));
      }
    }
  }

  function setLang(lang, persist) {
    var prev = state.lang;
    state.lang = lang;
    if (persist) store('krep.lang', lang);
    applyStaticText();
    $('langLabel').textContent = lang === 'en' ? 'KO' : 'EN';

    var outSel = $('outLangSel');
    if (outSel && !state.outLangTouched && outSel.value === prev) {
      outSel.value = lang;
    }
    buildSelects();
    buildFundPicker();
    buildFocusList();
    renderTable();
    renderCompare();
    updateHeroStats();
    recalcSim();
    updatePrompt();
  }

  /* ------------------------------------------------------------------
     5. Hero stats
     ------------------------------------------------------------------ */
  function updateHeroStats() {
    $('kpiCount').textContent = String(ETFS.length);

    var minTer = ETFS[0];
    for (var i = 1; i < ETFS.length; i++) {
      if (ETFS[i].ter < minTer.ter) minTer = ETFS[i];
    }
    $('kpiTer').textContent = pct(minTer.ter, 4);

    var ys = ETFS.map(function (e) { return e.yld; }).sort(function (a, b) { return a - b; });
    var mid = ys.length % 2 === 0
      ? (ys[ys.length / 2 - 1] + ys[ys.length / 2]) / 2
      : ys[(ys.length - 1) / 2];
    $('kpiYield').textContent = pct(mid, 1);
  }

  /* ------------------------------------------------------------------
     6. Selects
     ------------------------------------------------------------------ */
  function fillSelect(sel, items, value) {
    var html = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      html += '<option value="' + it.value + '"' + (it.value === value ? ' selected' : '') + '>' +
        it.label + '</option>';
    }
    sel.innerHTML = html;
  }

  function buildSelects() {
    fillSelect($('category'), [{ value: 'ALL', label: t('explorer.allCats') }].concat(
      CATS.map(function (c) { return { value: c, label: t('cat.' + c) }; })
    ), state.cat);

    fillSelect($('sort'), [
      { value: 'ter', label: t('sort.ter') },
      { value: 'yield', label: t('sort.yield') },
      { value: 'name', label: t('sort.name') },
      { value: 'market', label: t('sort.market') }
    ], state.sort);

    var preset = $('simPreset');
    var current = preset.value || '';
    fillSelect(preset, [{ value: '', label: t('sim.presetPh') }].concat(
      ETFS.map(function (e) {
        return { value: e.code, label: e.code + ' · ' + nameOf(e) };
      })
    ), current);
  }

  /* ------------------------------------------------------------------
     7. Explorer table
     ------------------------------------------------------------------ */
  function visibleEtfs() {
    var q = state.q.trim().toLowerCase();
    var out = ETFS.filter(function (e) {
      if (state.market !== 'ALL' && e.market !== state.market) return false;
      if (state.cat !== 'ALL' && e.cat !== state.cat) return false;
      if (q) {
        var hay = (e.code + ' ' + e.name.en + ' ' + e.name.ko + ' ' + t('cat.' + e.cat)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    out.sort(function (a, b) {
      if (state.sort === 'ter') return a.ter - b.ter || a.code.localeCompare(b.code);
      if (state.sort === 'yield') return b.yld - a.yld || a.ter - b.ter;
      if (state.sort === 'name') return nameOf(a).localeCompare(nameOf(b), state.lang === 'ko' ? 'ko' : 'en');
      if (state.sort === 'market') {
        if (a.market !== b.market) return a.market === 'KR' ? -1 : 1;
        return a.ter - b.ter;
      }
      return 0;
    });
    return out;
  }

  function isSelected(code) { return state.selected.indexOf(code) !== -1; }

  function renderTable() {
    var rows = visibleEtfs();
    var body = $('etfBody');
    var html = '';

    for (var i = 0; i < rows.length; i++) {
      var e = rows[i];
      var sel = isSelected(e.code);
      var nm = nameOf(e);
      html +=
        '<tr class="' + (sel ? 'is-selected' : '') + '" data-code="' + e.code + '">' +
          '<td class="col-pick"><input class="pick" type="checkbox" value="' + e.code + '"' +
            (sel ? ' checked' : '') +
            ' aria-label="' + t('table.add', { name: nm }) + '"></td>' +
          '<td class="cell-fund"><div class="fund">' +
            '<span class="fund__code">' + e.code + '</span>' +
            '<span class="fund__name">' + nm + '</span>' +
          '</div></td>' +
          '<td data-label="' + t('table.market') + '"><span class="mkt mkt--' + e.market.toLowerCase() + '">' + e.market + '</span></td>' +
          '<td data-label="' + t('table.category') + '">' + t('cat.' + e.cat) + '</td>' +
          '<td class="num" data-label="' + t('table.ter') + '">' + pct(e.ter, 4) + '</td>' +
          '<td class="num' + (e.yld === 0 ? ' is-faint' : '') + '" data-label="' + t('table.yield') + '">' +
            (e.yld === 0 ? '—' : pct(e.yld, 2)) + '</td>' +
          '<td class="num" data-label="' + t('table.fee') + '">₩' + fmtInt(e.ter / 100 * 10000000) + '</td>' +
        '</tr>';
    }

    body.innerHTML = html;
    $('emptyState').hidden = rows.length !== 0;
    $('resultCount').textContent = t('explore.count', { n: rows.length, total: ETFS.length });
  }

  function toggleSelect(code) {
    var idx = state.selected.indexOf(code);
    if (idx !== -1) {
      state.selected.splice(idx, 1);
    } else {
      if (state.selected.length >= 4) {
        toast(t('compare.limit'));
        return;
      }
      state.selected.push(code);
    }
    renderTable();
    renderCompare();
    if (state.selected.length) store('krep.picks', state.selected.join(','));
  }

  /* ------------------------------------------------------------------
     8. Comparison panel
     ------------------------------------------------------------------ */
  function readCompareInputs() {
    return {
      amount: Math.max(0, num($('cmpAmount').value)),
      gross: num($('cmpGross').value),
      years: clamp(Math.round(num($('cmpYears').value)) || 10, 1, 40)
    };
  }

  function renderCompare() {
    var panel = $('comparePanel');
    var picked = state.selected.map(byCode).filter(Boolean);

    if (!picked.length) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;

    var cfg = readCompareInputs();
    $('compareSub').textContent = t('compare.sub', {
      amount: fmtInt(cfg.amount),
      years: cfg.years,
      gross: trimZero(cfg.gross.toFixed(1))
    });

    var html = '';
    for (var i = 0; i < picked.length; i++) {
      var e = picked[i];
      var feeYr = cfg.amount * e.ter / 100;
      var yieldYr = cfg.amount * e.yld / 100;
      var net = (cfg.gross - e.ter) / 100;
      var value = cfg.amount * Math.pow(1 + net, cfg.years);
      var cover = e.ter > 0 ? (e.yld / e.ter) * 100 : 0;
      var barW = clamp(cover, 0, 100);
      var coverText = e.ter > 0 ? fmtInt(cover) + '%' : '∞';

      html +=
        '<div class="ccard" data-code="' + e.code + '">' +
          '<div class="ccard__head">' +
            '<div><div class="ccard__name">' + nameOf(e) + '</div>' +
            '<div class="ccard__code">' + e.code + ' · ' + e.market + '</div></div>' +
            '<button class="ccard__remove" type="button" data-remove="' + e.code + '" aria-label="' +
              t('compare.remove', { name: nameOf(e) }) + '">×</button>' +
          '</div>' +
          '<div><div class="ccard__big">' + money(value) + '</div>' +
            '<div class="ccard__bigcap">' + t('compare.val', { years: cfg.years }) + '</div></div>' +
          '<div class="ccard__rows">' +
            '<div class="ccard__row"><span>' + t('table.ter') + '</span><b>' + pct(e.ter, 4) + '</b></div>' +
            '<div class="ccard__row"><span>' + t('table.yield') + '</span><b>' + (e.yld === 0 ? '—' : pct(e.yld, 2)) + '</b></div>' +
            '<div class="ccard__row"><span>' + t('compare.feeYr') + '</span><b>' + money(feeYr) + '</b></div>' +
            '<div class="ccard__row"><span>' + t('compare.yieldYr') + '</span><b>' + money(yieldYr) + '</b></div>' +
          '</div>' +
          '<div>' +
            '<div class="ccard__bar"><i style="width:' + barW.toFixed(1) + '%"></i></div>' +
            '<div class="ccard__barlabel"><span>' + t('compare.cover') + '</span><span>' +
              t('compare.covered', { pct: coverText }) + '</span></div>' +
          '</div>' +
        '</div>';
    }

    if (picked.length === 1) {
      html += '<div class="ccard" style="justify-content:center;text-align:center;color:var(--text-faint);font-size:13px">' +
        t('compare.one') + '</div>';
    }

    $('compareCards').innerHTML = html;
  }

  /* ------------------------------------------------------------------
     9. Simulator
     ------------------------------------------------------------------ */
  function readSim() {
    var years = clamp(Math.round(num($('simYears').value)) || 10, 1, 40);
    return {
      initial: Math.max(0, num($('simInitial').value)),
      monthly: Math.max(0, num($('simMonthly').value)),
      years: years,
      gross: clamp(num($('simGross').value), -90, 60),
      yld: clamp(num($('simYield').value), 0, 40),
      ter: clamp(num($('simTer').value), 0, 10),
      reinvest: $('simReinvest').checked
    };
  }

  function project(p) {
    var months = p.years * 12;
    // Keep the price leg above -100% so the monthly rate stays real.
    var priceAnnual = clamp((p.gross - p.yld) / 100, -0.99, 5);
    var grossMonthly = Math.pow(1 + p.gross / 100, 1 / 12) - 1;
    var priceMonthly = Math.pow(1 + priceAnnual, 1 / 12) - 1;
    var divMonthly = Math.pow(1 + p.yld / 100, 1 / 12) - 1;
    var feeMonthly = p.ter / 100 / 12;

    var balance = p.initial;
    var cash = 0;
    var contributed = p.initial;
    var fees = 0;
    var divs = 0;

    var rows = [{
      year: 0, contributed: contributed, balance: balance, cash: 0,
      value: balance, fees: 0, divs: 0
    }];

    for (var m = 1; m <= months; m++) {
      var fee = balance * feeMonthly;
      fees += fee;
      balance -= fee;

      if (p.reinvest) {
        balance += balance * grossMonthly;
        divs += balance * divMonthly;
      } else {
        balance *= (1 + priceMonthly);
        var d = balance * divMonthly;
        cash += d;
        divs += d;
      }

      // Contributions land at the end of the month, matching the IRR cash flows.
      if (p.monthly > 0) {
        balance += p.monthly;
        contributed += p.monthly;
      }

      if (m % 12 === 0) {
        rows.push({
          year: m / 12, contributed: contributed, balance: balance,
          cash: cash, value: balance + cash, fees: fees, divs: divs
        });
      }
    }

    var finalValue = balance + cash;
    var irrM = irrOf(p, finalValue);

    return {
      rows: rows,
      contributed: contributed,
      fees: fees,
      divs: divs,
      cash: cash,
      value: finalValue,
      irr: irrM
    };
  }

  function irrOf(p, finalValue) {
    var months = p.years * 12;
    var flows = [{ t: 0, amt: -p.initial }];
    for (var m = 1; m <= months; m++) {
      if (p.monthly > 0) flows.push({ t: m, amt: -p.monthly });
    }
    flows.push({ t: months, amt: finalValue });

    // Discount relative to the final month so the exponent is never negative:
    // the same root as the plain NPV, without overflowing near r = -100%.
    function npv(r) {
      var s = 0;
      for (var i = 0; i < flows.length; i++) {
        s += flows[i].amt * Math.pow(1 + r, months - flows[i].t);
      }
      return s;
    }

    var lo = -0.9999;
    var hi = 1;
    var flo = npv(lo);
    var fhi = npv(hi);
    if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) return NaN;

    for (var k = 0; k < 160; k++) {
      var mid = (lo + hi) / 2;
      var fm = npv(mid);
      if (flo * fm <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
    }
    var monthly = (lo + hi) / 2;
    return Math.pow(1 + monthly, 12) - 1;
  }

  function recalcSim() {
    var p = readSim();
    $('simYearsOut').textContent = String(p.years);

    var r = project(p);
    lastRows = r.rows;

    $('statContributed').textContent = money(r.contributed);
    $('statValue').textContent = money(r.value);
    $('statGain').textContent = (r.value - r.contributed >= 0 ? '+' : '−') +
      money(Math.abs(r.value - r.contributed));
    $('statFees').textContent = money(r.fees);
    $('statDivs').textContent = money(r.divs);
    $('statIrr').textContent = isFinite(r.irr) ? pct(r.irr * 100, 2) : '—';

    drawChart(r.rows);
  }

  /* ------------------------------------------------------------------
     10. Chart
     ------------------------------------------------------------------ */
  var chartGeom = null;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function drawChart(rows) {
    var canvas = $('chart');
    var wrap = $('chartWrap');
    if (!canvas || !wrap || !rows || rows.length < 2) return;

    var w = wrap.clientWidth;
    var h = wrap.clientHeight;
    if (!w || !h) return;

    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var narrow = w < 520;
    var pad = { l: narrow ? 44 : 58, r: 14, t: 14, b: 30 };
    var maxV = 0;
    for (var i = 0; i < rows.length; i++) {
      maxV = Math.max(maxV, rows[i].value, rows[i].contributed);
    }
    maxV = maxV <= 0 ? 1 : maxV * 1.06;

    var years = rows[rows.length - 1].year;
    function xFor(y) { return pad.l + (y / years) * (w - pad.l - pad.r); }
    function yFor(v) { return h - pad.b - (v / maxV) * (h - pad.t - pad.b); }

    var line = cssVar('--line') || 'rgba(255,255,255,.1)';
    var faint = cssVar('--text-faint') || '#6a7a90';
    var accent = cssVar('--accent') || '#2ee6a8';
    var blue = cssVar('--blue') || '#6aabff';

    // grid + y labels
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillStyle = faint;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    var steps = 4;
    for (var g = 0; g <= steps; g++) {
      var v = maxV * g / steps;
      var y = yFor(v);
      ctx.beginPath();
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.moveTo(pad.l, Math.round(y) + .5);
      ctx.lineTo(w - pad.r, Math.round(y) + .5);
      ctx.stroke();
      ctx.fillText(compact(v), pad.l - 8, y);
    }

    // x labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    var xStep = years <= 8 ? 1 : Math.ceil(years / 6);
    for (var yy = 0; yy <= years; yy += xStep) {
      ctx.fillText(String(yy), xFor(yy), h - pad.b + 9);
    }

    // contributions line
    ctx.beginPath();
    for (var c = 0; c < rows.length; c++) {
      var cx = xFor(rows[c].year);
      var cy = yFor(rows[c].contributed);
      if (c === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = blue;
    ctx.globalAlpha = .75;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // value area
    var grad = ctx.createLinearGradient(0, pad.t, 0, h - pad.b);
    grad.addColorStop(0, hexA(accent, .28));
    grad.addColorStop(1, hexA(accent, 0));

    ctx.beginPath();
    ctx.moveTo(xFor(0), yFor(rows[0].value));
    for (var j = 1; j < rows.length; j++) {
      ctx.lineTo(xFor(rows[j].year), yFor(rows[j].value));
    }
    ctx.lineTo(xFor(years), h - pad.b);
    ctx.lineTo(xFor(0), h - pad.b);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // value line
    ctx.beginPath();
    for (var k = 0; k < rows.length; k++) {
      var vx = xFor(rows[k].year);
      var vy = yFor(rows[k].value);
      if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // end dot
    var last = rows[rows.length - 1];
    ctx.beginPath();
    ctx.arc(xFor(last.year), yFor(last.value), 4, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(xFor(last.year), yFor(last.value), 7, 0, Math.PI * 2);
    ctx.fillStyle = hexA(accent, .18);
    ctx.fill();

    chartGeom = { pad: pad, w: w, h: h, maxV: maxV, years: years, rows: rows };
  }

  function hexA(hex, alpha) {
    var h = String(hex).trim();
    if (h.charAt(0) !== '#') {
      // color-mix / rgb fallback
      return 'rgba(46,230,168,' + alpha + ')';
    }
    if (h.length === 4) {
      h = '#' + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2) + h.charAt(3) + h.charAt(3);
    }
    var r = parseInt(h.slice(1, 3), 16);
    var g = parseInt(h.slice(3, 5), 16);
    var b = parseInt(h.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function onChartMove(ev) {
    var geom = chartGeom;
    var wrap = $('chartWrap');
    var tip = $('chartTip');
    if (!geom || !wrap || !tip) return;

    var rect = wrap.getBoundingClientRect();
    var x = ev.clientX - rect.left;
    if (x < geom.pad.l - 10 || x > geom.w - geom.pad.r + 10) { tip.hidden = true; return; }

    var ratio = (x - geom.pad.l) / (geom.w - geom.pad.l - geom.pad.r);
    var year = clamp(Math.round(ratio * geom.years), 0, geom.years);
    var row = geom.rows[0];
    for (var i = 0; i < geom.rows.length; i++) {
      if (geom.rows[i].year <= year) row = geom.rows[i];
    }

    var px = geom.pad.l + (row.year / geom.years) * (geom.w - geom.pad.l - geom.pad.r);
    var py = geom.h - geom.pad.b - (row.value / geom.maxV) * (geom.h - geom.pad.t - geom.pad.b);

    tip.hidden = false;
    tip.style.left = clamp(px, 60, geom.w - 60) + 'px';
    tip.style.top = Math.max(py, 46) + 'px';
    tip.innerHTML =
      '<b>' + money(row.value) + '</b><span>' +
      t('chart.tipContrib') + ' ' + money(row.contributed) + '</span><span>' +
      t('chart.year', { n: row.year }) + '</span>';
  }

  /* ------------------------------------------------------------------
     11. CSV
     ------------------------------------------------------------------ */
  function downloadCsv() {
    var p = readSim();
    var r = project(p);
    var lines = ['Year,Contributed,Distributions,Fees,Portfolio,Cash,Total value'];
    for (var i = 0; i < r.rows.length; i++) {
      var row = r.rows[i];
      lines.push([
        row.year,
        Math.round(row.contributed),
        Math.round(row.divs),
        Math.round(row.fees),
        Math.round(row.balance),
        Math.round(row.cash),
        Math.round(row.value)
      ].join(','));
    }
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'kr-etf-pulse-projection.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast(t('toast.csv'));
  }

  /* ------------------------------------------------------------------
     12. Prompt studio
     ------------------------------------------------------------------ */
  function buildFundPicker() {
    var host = $('fundPicker');
    var html = '';
    for (var i = 0; i < ETFS.length; i++) {
      var e = ETFS[i];
      var on = state.promptFunds.indexOf(e.code) !== -1;
      html += '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-code="' + e.code +
        '" aria-pressed="' + (on ? 'true' : 'false') + '">' + nameOf(e) +
        '<span class="code">' + e.code + '</span></button>';
    }
    host.innerHTML = html;
  }

  function buildFocusList() {
    var host = $('focusList');
    var html = '';
    for (var i = 0; i < FOCUS.length; i++) {
      var f = FOCUS[i];
      var on = state.focus.indexOf(f.id) !== -1;
      html += '<label class="check"><input type="checkbox" value="' + f.id + '"' +
        (on ? ' checked' : '') + '><span>' + f[state.lang] + '</span></label>';
    }
    host.innerHTML = html;
  }

  function readPromptCfg() {
    var accountKey = $('accountSel').value;
    var riskKey = $('riskSel').value;
    var riskMap = { conservative: 'low', balanced: 'mid', aggressive: 'high' };
    var fmtKey = $('formatSel').value;

    var focus = [];
    var boxes = $('focusList').querySelectorAll('input[type="checkbox"]');
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].checked) focus.push(boxes[i].value);
    }

    return {
      funds: state.promptFunds.map(byCode).filter(Boolean),
      model: $('modelSel').value,
      account: t('studio.acc.' + accountKey),
      risk: t('studio.risk.' + riskMap[riskKey]),
      format: t('studio.fmt.' + ({ table: 'table', memo: 'memo', checklist: 'check' })[fmtKey]),
      formatKey: fmtKey,
      horizon: clamp(Math.round(num($('horizonInput').value)) || 10, 1, 40),
      notes: $('notesInput').value.trim(),
      focus: focus,
      lang: $('outLangSel').value
    };
  }

  function buildPrompt(cfg) {
    var isKo = cfg.lang === 'ko';
    var lines = [];

    var names = cfg.funds.map(function (f) { return f.code; }).join(' / ');
    lines.push('# ' + (isKo ? 'ETF 리서치 브리프' : 'ETF research brief') + ' — ' + names);
    lines.push('');

    if (isKo) {
      lines.push('**투자자:** 한국 거주 개인 · ' + cfg.account + ' 계좌');
      lines.push('**투자기간:** ' + cfg.horizon + '년 · **위험 성향:** ' + cfg.risk);
      lines.push('**기준 통화:** 원화(KRW) · **요청 도구:** ' + (cfg.model === 'any' ? 'AI 모델' : cfg.model));
    } else {
      lines.push('**Investor:** Korean resident, ' + cfg.account + ' account');
      lines.push('**Horizon:** ' + cfg.horizon + ' years · **Risk tolerance:** ' + cfg.risk);
      lines.push('**Base currency:** KRW · **Requested via:** ' + (cfg.model === 'any' ? 'an AI model' : cfg.model));
    }
    lines.push('');

    lines.push('## ' + (isKo ? '분석 대상' : 'Instruments'));
    for (var i = 0; i < cfg.funds.length; i++) {
      var f = cfg.funds[i];
      lines.push('- **' + f.code + '** · ' + nameOf(f) + ' — ' +
        (f.market === 'KR' ? (isKo ? '한국 상장' : 'Korea listed') : (isKo ? '미국 상장' : 'US listed')) +
        ' · ' + (isKo ? '총보수 ' : 'TER ') + pct(f.ter, 4) +
        ' · ' + (isKo ? '분배수익률 약 ' : 'distribution yield ≈ ') + (f.yld === 0 ? '0%' : pct(f.yld, 2)));
    }
    lines.push('');

    lines.push('## ' + (isKo ? '제 상황' : 'My situation'));
    if (cfg.notes) {
      lines.push(cfg.notes);
    } else {
      lines.push(isKo
        ? '(따로 적지 않음 — 일반적인 장기 적립식 투자자를 가정하고, 가정은 가정이라고 표시해 주세요.)'
        : '(Not specified — assume a long-horizon, regular-contribution investor and mark the assumption as an assumption.)');
    }
    lines.push('');

    lines.push('## ' + (isKo ? '분석해 주실 것' : 'What I need analysed'));
    var n = 0;
    for (var j = 0; j < FOCUS.length; j++) {
      if (cfg.focus.indexOf(FOCUS[j].id) !== -1) {
        n += 1;
        lines.push(n + '. ' + FOCUS[j][cfg.lang]);
      }
    }
    if (n === 0) {
      lines.push(isKo
        ? '1. 이 ETF들을 고르는 기준이 될 비용·위험·세금 측면의 핵심 차이'
        : '1. The cost, risk and tax differences that should decide between these funds');
    }
    lines.push('');

    lines.push('## ' + (isKo ? '결과물' : 'Output'));
    if (cfg.formatKey === 'memo') {
      lines.push(isKo
        ? '한 장짜리 투자 메모: 핵심 논지, 주요 위험, 어떤 조건이 바뀌면 결론이 달라지는지.'
        : 'A one-page investment memo: thesis, key risks, and what would change my mind.');
    } else if (cfg.formatKey === 'checklist') {
      lines.push(isKo
        ? '10분 안에 훑을 수 있는 번호 매긴 의사결정 체크리스트. 각 항목은 예/아니오로 답할 수 있게.'
        : 'A numbered decision checklist I can work through in ten minutes, with yes/no answers.');
    } else {
      lines.push(isKo
        ? '종목별 열을 둔 비교표 하나와, 가장 중요한 것 5가지를 정리한 요약.'
        : 'One comparison table with a column per fund, then a five-bullet summary of what matters most.');
    }
    lines.push('');

    lines.push('## ' + (isKo ? '지켜 주실 것' : 'Rules'));
    if (isKo) {
      lines.push('- 모든 수치에 출처와 기준일을 붙여 주세요. 모르는 값은 추정하지 말고 "확인 불가"로 적어 주세요.');
      lines.push('- 매수·매도 추천은 하지 마세요. 각 선택이 유리해지는 조건과 트레이드오프를 정리해 주세요.');
      lines.push('- 사실과 의견을 구분하고, 가정은 가정이라고 표시해 주세요.');
      lines.push('- 한국어로 답하되, 필요하면 영문 상품명과 티커를 함께 적어 주세요.');
    } else {
      lines.push('- Cite a source and a date for every figure. If you do not know a number, write "unknown" instead of estimating.');
      lines.push('- No buy or sell recommendation. Lay out the trade-offs and the conditions under which each choice wins.');
      lines.push('- Separate facts from opinion, and label every assumption as an assumption.');
      lines.push('- Answer in English, keeping Korean fund names where they are the common usage.');
    }

    return lines.join('\n');
  }

  var lastPrompt = '';

  function updatePrompt() {
    var cfg = readPromptCfg();
    $('fundCount').textContent = cfg.funds.length
      ? t('studio.fundsPicked', { n: cfg.funds.length })
      : '0';

    if (!cfg.funds.length) {
      lastPrompt = '';
      $('promptOut').textContent = t('prompt.needsFund');
      $('tokenCount').textContent = t('studio.tokens', { n: 0 });
      return;
    }

    lastPrompt = buildPrompt(cfg);
    $('promptOut').textContent = lastPrompt;
    $('tokenCount').textContent = t('studio.tokens', { n: Math.max(1, Math.round(lastPrompt.length / 4)) });
  }

  /* ------------------------------------------------------------------
     13. Events
     ------------------------------------------------------------------ */
  function bindEvents() {
    // theme + language
    $('themeBtn').addEventListener('click', function () {
      setTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    });
    $('langBtn').addEventListener('click', function () {
      setLang(state.lang === 'en' ? 'ko' : 'en', true);
    });

    // explorer filters
    $('search').addEventListener('input', function (ev) {
      state.q = ev.target.value;
      renderTable();
    });

    $('marketChips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.market = btn.getAttribute('data-market');
      var chips = $('marketChips').querySelectorAll('.chip');
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('is-on', chips[i] === btn);
      }
      renderTable();
    });

    $('category').addEventListener('change', function (ev) {
      state.cat = ev.target.value;
      renderTable();
    });

    $('sort').addEventListener('change', function (ev) {
      state.sort = ev.target.value;
      renderTable();
    });

    $('resetBtn').addEventListener('click', function () {
      state.q = '';
      state.market = 'ALL';
      state.cat = 'ALL';
      state.sort = 'ter';
      $('search').value = '';
      $('category').value = 'ALL';
      $('sort').value = 'ter';
      var chips = $('marketChips').querySelectorAll('.chip');
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('is-on', chips[i].getAttribute('data-market') === 'ALL');
      }
      renderTable();
    });

    // table selection
    $('etfBody').addEventListener('click', function (ev) {
      if (ev.target.closest('input')) return;
      var tr = ev.target.closest('tr');
      if (!tr) return;
      toggleSelect(tr.getAttribute('data-code'));
    });

    $('etfBody').addEventListener('change', function (ev) {
      if (!ev.target.classList.contains('pick')) return;
      toggleSelect(ev.target.value);
    });

    // comparison
    $('compareClear').addEventListener('click', function () {
      state.selected = [];
      store('krep.picks', '');
      renderTable();
      renderCompare();
    });

    $('compareCards').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-remove]');
      if (!btn) return;
      var code = btn.getAttribute('data-remove');
      var idx = state.selected.indexOf(code);
      if (idx !== -1) state.selected.splice(idx, 1);
      store('krep.picks', state.selected.join(','));
      renderTable();
      renderCompare();
    });

    ['cmpAmount', 'cmpGross', 'cmpYears'].forEach(function (id) {
      $(id).addEventListener('input', renderCompare);
    });

    // simulator
    var simIds = ['simInitial', 'simMonthly', 'simYears', 'simGross', 'simYield', 'simTer'];
    simIds.forEach(function (id) {
      var el = $(id);
      el.addEventListener('input', recalcSim);
      el.addEventListener('change', recalcSim);
    });
    $('simReinvest').addEventListener('change', recalcSim);

    $('simPreset').addEventListener('change', function (ev) {
      var e = byCode(ev.target.value);
      if (!e) return;
      $('simTer').value = String(e.ter);
      $('simYield').value = String(e.yld);
      recalcSim();
      ev.target.value = '';
      ev.target.blur();
    });

    $('csvBtn').addEventListener('click', downloadCsv);

    // chart hover
    var wrap = $('chartWrap');
    wrap.addEventListener('mousemove', onChartMove);
    wrap.addEventListener('mouseleave', function () { $('chartTip').hidden = true; });
    wrap.addEventListener('touchstart', function (ev) {
      if (ev.touches && ev.touches[0]) onChartMove(ev.touches[0]);
    }, { passive: true });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        if (lastRows) drawChart(lastRows);
      });
      ro.observe(wrap);
    } else {
      window.addEventListener('resize', function () {
        if (lastRows) drawChart(lastRows);
      });
    }

    // prompt studio
    var formIds = ['modelSel', 'accountSel', 'horizonInput', 'riskSel', 'formatSel', 'outLangSel', 'notesInput'];
    formIds.forEach(function (id) {
      var el = $(id);
      el.addEventListener('input', updatePrompt);
      el.addEventListener('change', updatePrompt);
    });

    $('outLangSel').addEventListener('change', function () {
      state.outLangTouched = true;
    });

    $('fundPicker').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      var code = btn.getAttribute('data-code');
      var idx = state.promptFunds.indexOf(code);
      if (idx !== -1) state.promptFunds.splice(idx, 1);
      else state.promptFunds.push(code);
      btn.classList.toggle('is-on', idx === -1);
      btn.setAttribute('aria-pressed', idx === -1 ? 'true' : 'false');
      updatePrompt();
    });

    $('focusList').addEventListener('change', updatePrompt);

    $('syncBtn').addEventListener('click', function () {
      if (!state.selected.length) {
        toast(t('compare.one'));
        return;
      }
      state.promptFunds = state.selected.slice();
      buildFundPicker();
      updatePrompt();
      toast(t('toast.synced'));
    });

    $('copyBtn').addEventListener('click', function () {
      if (!lastPrompt) { toast(t('prompt.needsFund')); return; }
      copyText(lastPrompt, t('toast.copied'), t('toast.copyFail'));
    });

    $('dlBtn').addEventListener('click', function () {
      if (!lastPrompt) { toast(t('prompt.needsFund')); return; }
      var blob = new Blob([lastPrompt], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'etf-research-brief.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    $('openBtn').addEventListener('click', function () {
      if (lastPrompt) copyText(lastPrompt, t('toast.grok'), t('toast.copyFail'));
      window.open('https://grok.com/', '_blank', 'noopener');
    });

    // copy buttons in the API card
    var copyBtns = document.querySelectorAll('[data-copy]');
    for (var i = 0; i < copyBtns.length; i++) {
      copyBtns[i].addEventListener('click', function (ev) {
        var target = $(ev.currentTarget.getAttribute('data-copy'));
        if (!target) return;
        copyText(target.textContent, t('toast.copied'), t('toast.copyFail'));
      });
    }

    // scroll spy
    if ('IntersectionObserver' in window) {
      var links = document.querySelectorAll('.nav__link');
      var map = {};
      for (var l = 0; l < links.length; l++) {
        map[links[l].getAttribute('href').slice(1)] = links[l];
      }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && map[entry.target.id]) {
            for (var n = 0; n < links.length; n++) links[n].classList.remove('is-active');
            map[entry.target.id].classList.add('is-active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      ['explorer', 'simulator', 'api', 'studio'].forEach(function (id) {
        var el = $(id);
        if (el) io.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------
     14. Boot
     ------------------------------------------------------------------ */
  function boot() {
    var savedLang = read('krep.lang');
    var initialLang = (savedLang === 'ko' || savedLang === 'en')
      ? savedLang
      : ((navigator.language || 'en').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
    state.theme = read('krep.theme') === 'light' ? 'light' : 'dark';

    var picks = read('krep.picks');
    if (picks) {
      state.selected = picks.split(',').filter(function (c) { return !!byCode(c); }).slice(0, 4);
    }

    setTheme(state.theme, false);
    bindEvents();
    setLang(initialLang, false);
    renderCompare();
    recalcSim();
    updatePrompt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
