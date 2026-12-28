import Link from 'next/link';

const TOOLS = [
  {
    index: '01',
    tag: '급여 · 2027 요율',
    tagTone: 'accent',
    title: '2027 월급 실수령액 계산기',
    desc: '국민연금 5%, 건강보험 3.595%, 장기요양 인상분과 간이세액표를 반영해 실수령액과 목표 실수령액 역산을 지원합니다.',
    example: '예시: 세전 300만 원(식대 0원) → 월 2,618,380원',
    href: '/salary-2027/',
  },
  {
    index: '02',
    tag: '근로기준법 · 2026',
    tagTone: 'accent',
    title: '연차수당 간이 계산기',
    desc: '월 통상임금(209시간) 또는 통상시급과 남은 연차 일수를 입력하면 1일 수당과 3단계 계산 과정을 바로 확인합니다.',
    example: '예시: 월 300만 원 · 5일 → 약 574,163원 (세전)',
    href: '/annual-leave/',
  },
  {
    index: '03',
    tag: '연말정산 · 2026/2027',
    tagTone: 'emerald',
    title: '연말정산 부양가족 체크기',
    desc: '국민연금(과세대상 연 516만 원 이하)이나 근로소득이 있는 부모님의 기본공제 가능 여부와 예상 절세액을 판정합니다.',
    example: '예시: 60대 부모님 1분 → 최대 약 39만 6천 원 절세',
    href: '/tax-dependent/',
  },
  {
    index: '04',
    tag: '청년정책 · 2027 개편',
    tagTone: 'amber',
    title: '2027 청년 지원금 계산기',
    desc: '청년월세(월소득 274만 원 이하), 청년미래적금, 첫취업지원제도, 청년문화패스 4대 제도의 자격과 혜택을 한눈에 계산합니다.',
    example: '예시: 월세 최대 480만 + 적금 기여금 108~450만',
    href: '/youth-2027/',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="editorial-head">
        <div>
          <div className="editorial-kicker">spoony_in_the_world · 생활경제 도구</div>
          <h1>직장인·생활경제 간이 계산기</h1>
          <p>
            월급 실수령액, 연차수당, 연말정산 부양가족, 2027년 청년 지원금을 확정 요율과 법령 기준표로 바로 확인합니다.
          </p>
        </div>
        <div className="editorial-actions">
          <Link className="hero-btn-primary" href="/salary-2027/">
            2027 월급 실수령액 계산 →
          </Link>
          <a
            className="hero-btn-ghost"
            href="https://blog.naver.com/spoony_in_the_world"
            target="_blank"
            rel="noopener noreferrer"
          >
            해설 블로그 보기
          </a>
        </div>
      </section>

      <div className="section-heading">
        <h2>계산기 목록 (4종)</h2>
        <span>2026~2027년 확정 기준 반영</span>
      </div>

      <div className="tool-cards-grid">
        {TOOLS.map((tool) => (
          <article key={tool.href} className="tool-launch-card">
            <div>
              <div className="tool-card-meta">
                <span className="tool-index">{tool.index}</span>
                <span className={`tool-tag ${tool.tagTone}`}>{tool.tag}</span>
              </div>
              <h3>{tool.title}</h3>
              <p>{tool.desc}</p>
            </div>
            <div>
              <div className="tool-highlight">{tool.example}</div>
              <Link className="launch-btn" href={tool.href}>
                <span>계산기 열기</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
