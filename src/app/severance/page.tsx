import type { Metadata } from 'next';
import SeveranceCalculator from '@/components/SeveranceCalculator';

export const metadata: Metadata = {
  title: '퇴직금 계산기 (세전·세후 실수령액 · 평균임금 vs 통상임금)',
  description:
    '입사일, 마지막 근무일, 최근 3개월 급여와 상여금을 입력하면 퇴직금 세전 금액과 퇴직소득세·지방소득세를 뺀 세후 실수령액, 평균임금과 통상임금 기준 차이를 바로 계산합니다.',
};

export default function SeverancePage() {
  return <SeveranceCalculator />;
}
