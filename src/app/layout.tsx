import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'spoony 경제도구 | 직장인·생활경제 간이 계산기 허브',
    template: '%s | spoony 경제도구',
  },
  description:
    '연차수당 간이 계산기, 2026 연말정산 부양가족 공제 체크기, 2027 청년 지원금 자격·혜택 계산기를 한곳에서 빠르게 확인하세요.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main className="page-wrap">
          {children}
          <Footer />
        </main>
      </body>
    </html>
  );
}
