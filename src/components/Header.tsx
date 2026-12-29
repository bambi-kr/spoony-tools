'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavCategory = {
  id: string;
  label: string;
  items: { href: string; label: string; desc: string }[];
};

const CATEGORIES: NavCategory[] = [
  {
    id: 'salary',
    label: '급여·근로',
    items: [
      { href: '/salary-2027/', label: '2027 월급 실수령액 계산기', desc: '4대보험·간이세액표·세전 역산' },
      { href: '/annual-leave/', label: '연차수당 간이 계산기', desc: '통상임금(209시간) 기준 계산' },
      { href: '/severance/', label: '퇴직금 계산기', desc: '평균임금·퇴직소득세·실수령액 계산' },
      { href: '/weekly-holiday/', label: '주휴수당 계산기', desc: '2026·2027 최저임금·주급·월 환산액' },
    ],
  },
  {
    id: 'tax',
    label: '세금·연말정산',
    items: [
      { href: '/tax-dependent/', label: '연말정산 부양가족 체크기', desc: '부모님 공제 가능 여부·절세액' },
      { href: '/pension-tax/', label: '연금저축·IRP 세액공제', desc: '환급액·결정세액 맞춤 한도 계산' },
    ],
  },
  {
    id: 'welfare',
    label: '지원금·복지',
    items: [
      { href: '/youth-2027/', label: '2027 청년 지원금 계산기', desc: '월세·적금·취업·문화패스 4종' },
    ],
  },
];

export default function Header() {
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setOpenId(null);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isHome = pathname === '/' || pathname === '';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>spoony 경제도구</span>
        </Link>

        <nav className="nav-tabs" aria-label="도구 카테고리" ref={navRef}>
          <Link href="/" className={`nav-tab ${isHome ? 'active' : ''}`}>
            홈
          </Link>

          {CATEGORIES.map((cat) => {
            const isCatActive = cat.items.some((item) =>
              pathname.startsWith(item.href.replace(/\/$/, ''))
            );
            const isOpen = openId === cat.id;

            return (
              <div key={cat.id} className="nav-group">
                <button
                  type="button"
                  className={`nav-tab nav-trigger ${isCatActive ? 'active' : ''} ${isOpen ? 'open' : ''}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : cat.id)}
                >
                  <span>{cat.label}</span>
                  <span className="nav-caret" aria-hidden="true">▾</span>
                </button>

                {isOpen && (
                  <div className="nav-dropdown" role="menu">
                    {cat.items.map((item) => {
                      const active = pathname.startsWith(item.href.replace(/\/$/, ''));
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`nav-dropdown-item ${active ? 'is-active' : ''}`}
                          onClick={() => setOpenId(null)}
                        >
                          <span className="nav-dd-title">{item.label}</span>
                          <span className="nav-dd-desc">{item.desc}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
