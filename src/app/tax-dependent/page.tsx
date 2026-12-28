import type { Metadata } from 'next';
import TaxDependentChecker from '@/components/TaxDependentChecker';

export const metadata: Metadata = {
  title: '연말정산 부양가족 공제 체크기 (2026/2027)',
  description: '국민연금 과세대상 연 516만 원 기준과 2027년 개정 소득 기준을 반영해 부모님 인적공제 가능 여부와 예상 절세액을 계산합니다.',
};

export default function TaxDependentPage() {
  return <TaxDependentChecker />;
}
