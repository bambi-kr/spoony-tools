import type { Metadata } from 'next';
import Youth2027Calculator from '@/components/Youth2027Calculator';

export const metadata: Metadata = {
  title: '2027 청년 지원금 자격 & 예상 혜택 계산기',
  description: '2027년 청년월세(월소득 274만 원 이하), 청년미래적금, 청년 첫취업지원제도, 청년문화패스 자격과 예상 지원금을 한 번에 계산하세요.',
};

export default function Youth2027Page() {
  return <Youth2027Calculator />;
}
