'use client';

import { useState } from 'react';
import Link from 'next/link';

type CategoryKey = 'all' | 'salary' | 'tax' | 'welfare';

const FILTER_TABS: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'salary', label: '급여·근로' },
  { key: 'tax', label: '세금·연말정산' },
  { key: 'welfare', label: '지원금·복지' },
];

const TOOLS = [
  {
    index: '01',
    category: 'salary' as const,
    tag: '급여·근로 · 2027',
    tagTone: 'accent',
    title: '2027 월급 실수령액 계산기',
    desc: '국민연금 5%, 건강보험 3.595%, 장기요양 인상분과 간이세액표를 반영해 실수령액과 목표 실수령액 역산을 지원합니다.',
    example: '예시: 세전 300만 원(식대 0원) → 월 2,618,380원',
    href: '/salary-2027/',
  },
  {
    index: '02',
    category: 'salary' as const,
    tag: '급여·근로 · 2026',
    tagTone: 'accent',
    title: '연차수당 간이 계산기',
    desc: '월 통상임금(209시간) 또는 통상시급과 남은 연차 일수를 입력하면 1일 수당과 3단계 계산 과정을 바로 확인합니다.',
    example: '예시: 월 300만 원 · 5일 → 약 574,163원 (세전)',
    href: '/annual-leave/',
  },
  {
    index: '03',
    category: 'tax' as const,
    tag: '세금·연말정산',
    tagTone: 'emerald',
    title: '연말정산 부양가족 체크기',
    desc: '국민연금(과세대상 연 516만 원 이하)이나 근로소득이 있는 부모님의 기본공제 가능 여부와 예상 절세액을 판정합니다.',
    example: '예시: 60대 부모님 1분 → 최대 약 39만 6천 원 절세',
    href: '/tax-dependent/',
  },
  {
    index: '04',
    category: 'welfare' as const,
    tag: '지원금·복지 · 2027',
    tagTone: 'amber',
    title: '2027 청년 지원금 계산기',
    desc: '청년월세(월소득 274만 원 이하), 청년미래적금, 첫취업지원제도, 청년문화패스 4대 제도의 자격과 혜택을 한눈에 계산합니다.',
    example: '예시: 월세 최대 480만 + 적금 기여금 108~450만',
    href: '/youth-2027/',
  },
  {
    index: '05',
    category: 'salary' as const,
    tag: '근로기준법 · 2026',
    tagTone: 'accent',
    title: '퇴직금 계산기',
    desc: '입사일과 마지막 근무일, 최근 3개월 급여와 상여금으로 세전 퇴직금과 퇴직소득세 차감 세후 실수령액, 평균임금·통상임금 차이를 계산합니다.',
    example: '예시: 월 300만 원 · 3년 → 세전 881만 / 세후 871만 원',
    href: '/severance/',
  },
  {
    index: '06',
    category: 'tax' as const,
    tag: '연말정산 · 세액공제',
    tagTone: 'emerald',
    title: '연금저축·IRP 세액공제 계산기',
    desc: '총급여 구간(16.5%·13.2%)과 연금저축·IRP·ISA 전환 납입액으로 예상 환급액, 결정세액 기준 최적 한도, 중도 해지 손실을 계산합니다.',
    example: '예시: 연 900만 원 납입 → 최대 148만 5천 원 환급',
    href: '/pension-tax/',
  },
  {
    index: '07',
    category: 'salary' as const,
    tag: '근로기준법 · 2026~2027',
    tagTone: 'accent',
    title: '주휴수당 계산기',
    desc: '2026년(10,320원)·2027년(10,700원) 최저임금과 주당 근로시간(15시간 이상 자동 판정), 일 평균 근로시간, 시급으로 주휴수당·예상 주급·월 환산액(4.345주 기준)을 계산합니다.',
    example: '예시: 2027 최저·주 20시간 → 주휴 42,800원 / 월 111만 원',
    href: '/weekly-holiday/',
  },
];

export default function HomePage() {
  const [activeCat, setActiveCat] = useState<CategoryKey>('all');

  const visibleTools =
    activeCat === 'all' ? TOOLS : TOOLS.filter((t) => t.category === activeCat);

  return (
    <>
      <section className="editorial-head">
        <div>
          <div className="editorial-kicker">spoony 경제도구</div>
          <h1>직장인·생활경제 간이 계산기</h1>
          <p>
            월급 실수령액, 연차수당, 연말정산 부양가족, 2027년 청년 지원금을 확정 요율과 법령 기준표로 바로 확인합니다.
          </p>
        </div>
        <div className="editorial-actions">
          <Link className="hero-btn-primary" href="/salary-2027/">
            2027 월급 실수령액 계산 →
          </Link>
        </div>
      </section>

      <div className="section-heading">
        <div className="cat-filter-row" role="tablist" aria-label="카테고리 필터">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeCat === tab.key}
              className={`cat-filter-btn ${activeCat === tab.key ? 'active' : ''}`}
              onClick={() => setActiveCat(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span>총 {visibleTools.length}개 도구</span>
      </div>

      <div className="tool-cards-grid">
        {visibleTools.map((tool) => (
          <article key={tool.href} className="tool-launch-card">
            <div>
              <div className="tool-card-meta">
                <span className="tool-index">{tool.index}</span>
                <span className={`tool-tag ${tool.tagTone}`}>{tool.tag}</span>
              </div>
              <h3>{tool.title}</h3>
              <p>{tool.desc}</p>
            </div>
            <div>
              <div className="tool-highlight">{tool.example}</div>
              <Link className="launch-btn" href={tool.href}>
                <span>계산기 열기</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
