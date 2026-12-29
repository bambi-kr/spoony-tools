import type { Metadata } from 'next';
import WeeklyHolidayCalculator from '@/components/WeeklyHolidayCalculator';

export const metadata: Metadata = {
  title: '주휴수당 계산기 (2026·2027 최저임금 · 주급 · 월 환산액)',
  description:
    '2026년(10,320원)·2027년(10,700원) 최저임금과 주당 근로시간(15시간 이상 자동 판정), 일 평균 근로시간, 시급으로 주휴수당·예상 주급·월 환산액(4.345주 기준)을 계산합니다.',
};

export default function WeeklyHolidayPage() {
  return <WeeklyHolidayCalculator />;
}
