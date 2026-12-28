import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '사이트 소개',
  description: 'spoony 경제도구 직장인·생활경제 계산기 허브 소개 및 운영 원칙 안내',
};

export default function AboutPage() {
  return (
    <article className="card prose-card">
      <h1>spoony 경제도구 소개</h1>
      <p>
        spoony 경제도구는 네이버 블로그(spoony_in_the_world)에서 다루는 직장인 급여, 연말정산, 정부 지원금 정보를
        독자분들이 본인 조건에 맞게 직접 계산해 볼 수 있도록 만든 무료 웹툴 허브입니다.
      </p>
      <h2>운영 원칙</h2>
      <ul>
        <li>근로기준법, 국세청 보도자료, 각 부처 확정 예산 발표를 근거로 계산식을 구성합니다.</li>
        <li>입력하신 급여·소득·나이 정보는 서버로 전송되지 않으며 사용자 브라우저 내부에서만 처리됩니다.</li>
        <li>제공되는 모든 결과는 간이 참고용이며 법률·세무·투자 자문을 대체하지 않습니다.</li>
      </ul>
    </article>
  );
}
