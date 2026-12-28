import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="related-links">
        <span className="related-label">함께 보면 좋은 블로그 글</span>
        <a
          className="related-link"
          href="https://blog.naver.com/spoony_in_the_world/224528870403"
          target="_blank"
          rel="noopener noreferrer"
        >
          월급 실수령액표 2027
        </a>
        <a
          className="related-link"
          href="https://blog.naver.com/spoony_in_the_world/224526433805"
          target="_blank"
          rel="noopener noreferrer"
        >
          2027 최저임금 월급 계산
        </a>
        <a
          className="related-link"
          href="https://blog.naver.com/spoony_in_the_world/224528555257"
          target="_blank"
          rel="noopener noreferrer"
        >
          연금저축·IRP 세액공제
        </a>
      </div>

      <p className="disclaimer">
        간이 참고용이며 실제 지급액·공제액·지원 여부는 근로계약·회사 규정, 국세청 및 각 기관 공식 공고와 세전/세후 기준에 따라 달라질 수 있습니다.
        이 사이트는 정보 제공을 위한 것이며 법률·세무·투자 권유가 아닙니다.
      </p>

      <div className="footer-meta">
        <span>© spoony_in_the_world · 직장인·생활경제 계산기 허브</span>
        <span style={{ display: 'flex', gap: '12px' }}>
          <Link href="/about/">사이트 소개</Link>
          <Link href="/privacy/">개인정보처리방침</Link>
        </span>
      </div>
    </footer>
  );
}
