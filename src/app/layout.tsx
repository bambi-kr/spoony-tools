import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://spoony-tools.econ-note.workers.dev'),
  title: {
    default: 'spoony 경제도구 | 직장인·생활경제 무료 계산기',
    template: '%s | spoony 경제도구',
  },
  description:
    '2026~2027년 최신 요율과 법령 기준으로 월급 실수령액, 퇴직금, 연차수당, 주휴수당, 연금저축·IRP 세액공제, 부양가족 공제, 청년 지원금을 바로 계산합니다.',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: 'spoony 경제도구',
    description:
      '2026~2027년 최신 요율과 법령 기준으로 월급 실수령액, 퇴직금, 연차수당, 주휴수당, 연금저축·IRP, 부양가족 공제, 청년 지원금을 바로 계산합니다.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'spoony 경제도구 — 직장인·생활경제 무료 계산기',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head><meta name="google-site-verification" content="F-zGSMPZBQWRw9eS7zN7ExWu1tq6v-zxvC8R4uOkf6M" /> <meta name="naver-site-verification" content="b6744e1c6c634970ff416c9f65a862e3ac425cf7" />
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <Header />
        <main className="page-wrap">
          {children}
          <Footer />
        </main> <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "dbc12dd8a8c54a638a3587067a7f9a28"}'></script>
      </body>
    </html>
  );
}
