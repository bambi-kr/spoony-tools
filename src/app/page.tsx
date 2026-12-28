import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <section className="hub-hero">
        <div className="hub-pill">spoony_in_the_world · 직장인·생활경제 도구 모음</div>
        <h1>복잡한 급여·세금·지원금,<br />10초 만에 직접 계산해 보세요</h1>
        <p>근로기준법, 국세청 연말정산 안내, 2027년 확정 예산 기준으로 만든 무료 간이 계산기 허브입니다.</p>
        <div className="hub-hero-actions">
          <Link className="hero-btn-primary" href="/annual-leave/">연차수당 바로 계산하기 →</Link>
          <a className="hero-btn-ghost" href="https://blog.naver.com/spoony_in_the_world" target="_blank" rel="noopener noreferrer">
            블로그 해설 원고 보기
          </a>
        </div>
      </section>

      <div className="section-heading">
        <h2>지금 바로 쓸 수 있는 계산기 3종</h2>
        <span>2026~2027 기준 반영</span>
      </div>

      <div className="tool-cards-grid">
        <article className="tool-launch-card">
          <div>
            <div className="tool-icon blue" aria-hidden="true">📅</div>
            <span className="tool-tag blue">직장인 · 2026 기준</span>
            <h3>연차수당 간이 계산기</h3>
            <p>월 통상임금(209시간) 또는 통상시급으로 미사용 연차수당과 3단계 계산식을 즉시 확인합니다.</p>
          </div>
          <div>
            <div className="tool-highlight">예시: 월 300만 원 · 5일 → 약 574,163원</div>
            <Link className="launch-btn" href="/annual-leave/">연차수당 계산하기</Link>
          </div>
        </article>

        <article className="tool-launch-card">
          <div>
            <div className="tool-icon emerald" aria-hidden="true">🧾</div>
            <span className="tool-tag emerald">연말정산 · 2026/2027</span>
            <h3>연말정산 부양가족 체크기</h3>
            <p>국민연금(과세대상 연 516만 원 이하)이나 월급이 있는 부모님의 공제 가능 여부와 예상 절세액을 확인합니다.</p>
          </div>
          <div>
            <div className="tool-highlight">예시: 60대 부모님 1분 → 최대 약 39만 6천 원 절세</div>
            <Link className="launch-btn" href="/tax-dependent/">부양가족 체크하기</Link>
          </div>
        </article>

        <article className="tool-launch-card">
          <div>
            <div className="tool-icon amber" aria-hidden="true">✨</div>
            <span className="tool-tag amber">청년정책 · 2027 개편</span>
            <h3>2027 청년 지원금 계산기</h3>
            <p>청년월세(월소득 274만 원 이하), 청년미래적금, 첫취업지원, 문화패스 4대 제도의 자격과 혜택을 계산합니다.</p>
          </div>
          <div>
            <div className="tool-highlight">예시: 월세 최대 480만 + 적금 기여금 108~450만</div>
            <Link className="launch-btn" href="/youth-2027/">청년 지원금 확인하기</Link>
          </div>
        </article>
      </div>
    </>
  );
}
