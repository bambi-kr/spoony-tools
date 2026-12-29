import type { Metadata } from 'next';
import PensionTaxCalculator from '@/components/PensionTaxCalculator';

export const metadata: Metadata = {
  title: '연금저축·IRP 세액공제 계산기 (환급액 · 결정세액 맞춤 한도)',
  description:
    '총급여 구간(16.5% / 13.2%), 연금저축(600만)·IRP(합산 900만)·ISA 만기 전환(최대 300만) 납입액과 결정세액을 기준으로 실제 연말정산 환급액과 중도 해지 손실을 계산합니다.',
};

export default function PensionTaxPage() {
  return <PensionTaxCalculator />;
}
