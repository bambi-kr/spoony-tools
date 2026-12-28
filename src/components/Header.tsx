'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: '홈' },
  { href: '/salary-2027/', label: '2027 월급 실수령액' },
  { href: '/annual-leave/', label: '연차수당' },
  { href: '/tax-dependent/', label: '부양가족 체크' },
  { href: '/youth-2027/', label: '2027 청년 지원금' },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>spoony 경제도구</span>
        </Link>

        <nav className="nav-tabs" aria-label="도구 메뉴">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/' || pathname === ''
                : pathname.startsWith(item.href.replace(/\/$/, ''));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-tab ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <a
          className="blog-cta"
          href="https://blog.naver.com/spoony_in_the_world"
          target="_blank"
          rel="noopener noreferrer"
        >
          블로그 →
        </a>
      </div>
    </header>
  );
}
