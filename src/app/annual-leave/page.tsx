import type { Metadata } from 'next';
import AnnualLeaveCalculator from '@/components/AnnualLeaveCalculator';

export const metadata: Metadata = {
  title: '연차수당 간이 계산기 (2026 기준)',
  description: '월 통상임금(209시간) 또는 통상시급으로 미사용 연차수당과 정기상여금 반영 금액, 3단계 계산식을 즉시 확인하세요.',
};

export default function AnnualLeavePage() {
  return <AnnualLeaveCalculator />;
}
