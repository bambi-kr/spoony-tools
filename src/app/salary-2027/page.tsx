import type { Metadata } from 'next';
import Salary2027Calculator from '@/components/Salary2027Calculator';

export const metadata: Metadata = {
  title: '2027 월급 실수령액 계산기 (4대보험·세전 역산)',
  description:
    '2027년 국민연금 5%, 건강보험 3.595%, 장기요양 인상분과 근로소득 간이세액표를 반영해 월급·연봉 실수령액과 목표 실수령액 기준 필요 세전 월급을 계산합니다.',
};

export default function Salary2027Page() {
  return <Salary2027Calculator />;
}
