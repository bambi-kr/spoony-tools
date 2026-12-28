import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '개인정보처리방침 및 면책 안내',
  description: 'spoony 경제도구 개인정보처리방침, 쿠키 및 광고 안내, 계산 결과 면책 고지',
};

export default function PrivacyPage() {
  return (
    <article className="card prose-card">
      <h1>개인정보처리방침 및 면책 안내</h1>
      <h2>1. 개인정보 수집 여부</h2>
      <p>
        본 사이트는 회원가입을 받지 않으며, 계산기에 입력하는 급여·소득·나이 등의 수치는 서버에 저장하거나 전송하지 않습니다.
        모든 계산은 사용자의 웹 브라우저 내에서만 실행됩니다.
      </p>
      <h2>2. 쿠키 및 제3자 광고 안내</h2>
      <p>
        향후 Google AdSense 등 제3자 광고 서비스가 적용될 경우, 맞춤형 광고 제공을 위해 브라우저 쿠키가 사용될 수 있습니다.
        사용자는 브라우저 설정을 통해 쿠키 저장을 거부하거나 삭제할 수 있습니다.
      </p>
      <h2>3. 면책 고지</h2>
      <p>
        본 사이트의 모든 계산 결과와 안내 문구는 간이 참고용이며, 실제 수당 지급액, 세액 공제 및 정부 지원금 선정 여부는
        근로계약·취업규칙, 국세청 및 해당 기관의 공식 공고 기준에 따라 달라질 수 있습니다.
      </p>
    </article>
  );
}
