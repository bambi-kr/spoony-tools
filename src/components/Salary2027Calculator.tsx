'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, parseDigits } from '@/lib/format';
import { calcSalary2027, findGrossForTargetNet } from '@/lib/salary2027';

type CalcMode = 'gross' | 'reverse';
type BasisType = 'monthly' | 'annual';

const COMPARE_GROSS_LIST = [2_500_000, 3_000_000, 3_500_000, 4_000_000, 4_500_000, 5_000_000];

export default function Salary2027Calculator() {
  const [mode, setMode] = useState<CalcMode>('gross');
  const [basis, setBasis] = useState<BasisType>('monthly');
  const [grossMonthly, setGrossMonthly] = useState(3_000_000);
  const [annualSalary, setAnnualSalary] = useState(36_000_000);
  const [targetNet, setTargetNet] = useState(3_000_000);
  const [nonTaxable, setNonTaxable] = useState(200_000);
  const [dependents, setDependents] = useState(1);
  const [children8to20, setChildren8to20] = useState(0);
  const [withholdPct, setWithholdPct] = useState<80 | 100 | 120>(100);
  const [empRate, setEmpRate] = useState<0.009 | 0.01>(0.009);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const effectiveGross = basis === 'annual' ? Math.round(annualSalary / 12) : grossMonthly;
  const safeChildren = Math.min(children8to20, Math.max(0, dependents - 1));

  const result =
    mode === 'gross'
      ? calcSalary2027({
          grossMonthly: effectiveGross,
          nonTaxable,
          dependents,
          children8to20: safeChildren,
          withholdPct,
          empRate,
        })
      : findGrossForTargetNet(targetNet, {
          nonTaxable,
          dependents,
          children8to20: safeChildren,
          withholdPct,
          empRate,
        });

  const applyPreset = (preset: 'min' | '300' | '400' | 'annual5000') => {
    setMode('gross');
    if (preset === 'min') {
      setBasis('monthly');
      setGrossMonthly(2_236_300);
      setAnnualSalary(2_236_300 * 12);
      setNonTaxable(0);
      setDependents(1);
      setChildren8to20(0);
    } else if (preset === '300') {
      setBasis('monthly');
      setGrossMonthly(3_000_000);
      setAnnualSalary(36_000_000);
      setNonTaxable(200_000);
    } else if (preset === '400') {
      setBasis('monthly');
      setGrossMonthly(4_000_000);
      setAnnualSalary(48_000_000);
      setNonTaxable(200_000);
    } else if (preset === 'annual5000') {
      setBasis('annual');
      setAnnualSalary(50_000_000);
      setGrossMonthly(Math.round(50_000_000 / 12));
      setNonTaxable(200_000);
    }
    showToast('예시 급여 조건을 적용했습니다.');
  };

  const handleCopy = async () => {
    const lines = [
      mode === 'gross' ? '[2027 월급 실수령액 계산 결과]' : '[2027 목표 실수령액 → 필요 세전 월급 역산]',
      `- 세전 월급: ${formatKRW(result.grossMonthly)}원 (연봉 환산 약 ${formatKRW(result.grossMonthly * 12)}원)`,
      `- 비과세액: ${formatKRW(result.nonTaxable)}원 / 부양가족: ${dependents}명${safeChildren > 0 ? ` (8~20세 자녀 ${safeChildren}명)` : ''}`,
      `- 국민연금(5%): ${formatKRW(result.nationalPension)}원`,
      `- 건강보험(3.595%): ${formatKRW(result.healthInsurance)}원 / 장기요양: ${formatKRW(result.longTermCare)}원`,
      `- 고용보험(${empRate === 0.009 ? '0.9%' : '1.0%'}): ${formatKRW(result.employmentInsurance)}원`,
      `- 소득세(${withholdPct}%): ${formatKRW(result.incomeTax)}원 / 지방소득세: ${formatKRW(result.localIncomeTax)}원`,
      `- 공제 합계: ${formatKRW(result.totalDeduction)}원 (${result.deductionRate.toFixed(1)}%)`,
      `▶ 예상 실수령액: 월 ${formatKRW(result.netMonthly)}원`,
      '※ 간이 참고용이며 실제 지급액은 회사의 국민연금 기준소득월액·비과세 항목 및 세법 변경에 따라 달라질 수 있습니다.',
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? '계산 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const handleReset = () => {
    setMode('gross');
    setBasis('monthly');
    setGrossMonthly(3_000_000);
    setAnnualSalary(36_000_000);
    setTargetNet(3_000_000);
    setNonTaxable(200_000);
    setDependents(1);
    setChildren8to20(0);
    setWithholdPct(100);
    setEmpRate(0.009);
    showToast('기본값(세전 월 300만 원 · 식대 20만 원)으로 초기화했습니다.');
  };

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow">2027 4대보험 요율 · 간이세액표 반영</div>
        <h1>2027 월급 실수령액 계산기</h1>
        <p>
          국민연금 5%, 건강보험 3.595%, 장기요양 인상분을 반영해 세전 월급·연봉의 실수령액을 계산하고, 원하는
          실수령액을 받기 위한 세전 월급도 역산합니다.
        </p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">
            급여 조건 입력 <small>입력 즉시 자동 계산</small>
          </h2>

          <div className="mode-switch">
            <button
              type="button"
              className={`mode-btn ${mode === 'gross' ? 'active' : ''}`}
              onClick={() => setMode('gross')}
            >
              세전 → 실수령액
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === 'reverse' ? 'active' : ''}`}
              onClick={() => setMode('reverse')}
            >
              실수령 → 세전 역산
            </button>
          </div>

          {mode === 'gross' ? (
            <>
              <div className="preset-row">
                <button type="button" className="preset-chip" onClick={() => applyPreset('min')}>
                  2027 최저임금 (223.6만)
                </button>
                <button type="button" className="preset-chip" onClick={() => applyPreset('300')}>
                  월 300만
                </button>
                <button type="button" className="preset-chip" onClick={() => applyPreset('400')}>
                  월 400만
                </button>
                <button type="button" className="preset-chip" onClick={() => applyPreset('annual5000')}>
                  연봉 5,000만
                </button>
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="sal-amount">{basis === 'monthly' ? '세전 월급' : '세전 연봉 (÷12 기준)'}</label>
                  <div className="inline-toggle">
                    <button
                      type="button"
                      className={`mini-btn ${basis === 'monthly' ? 'selected' : ''}`}
                      onClick={() => setBasis('monthly')}
                    >
                      월급
                    </button>
                    <button
                      type="button"
                      className={`mini-btn ${basis === 'annual' ? 'selected' : ''}`}
                      onClick={() => setBasis('annual')}
                    >
                      연봉
                    </button>
                  </div>
                </div>
                <div className="input-group">
                  <input
                    id="sal-amount"
                    type="text"
                    inputMode="numeric"
                    value={formatKRW(basis === 'monthly' ? grossMonthly : annualSalary)}
                    onChange={(e) => {
                      const val = parseDigits(e.target.value, 500_000_000);
                      if (basis === 'monthly') {
                        setGrossMonthly(val);
                        setAnnualSalary(val * 12);
                      } else {
                        setAnnualSalary(val);
                        setGrossMonthly(Math.round(val / 12));
                      }
                    }}
                  />
                  <span className="input-unit">원</span>
                </div>
                <div className="quick-adds">
                  {basis === 'monthly' ? (
                    <>
                      <button type="button" className="mini-btn" onClick={() => setGrossMonthly((v) => v + 100_000)}>
                        +10만
                      </button>
                      <button type="button" className="mini-btn" onClick={() => setGrossMonthly((v) => v + 500_000)}>
                        +50만
                      </button>
                      <button type="button" className="mini-btn" onClick={() => setGrossMonthly((v) => v + 1_000_000)}>
                        +100만
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="mini-btn" onClick={() => setAnnualSalary((v) => v + 2_000_000)}>
                        +200만
                      </button>
                      <button type="button" className="mini-btn" onClick={() => setAnnualSalary((v) => v + 5_000_000)}>
                        +500만
                      </button>
                      <button type="button" className="mini-btn" onClick={() => setAnnualSalary((v) => v + 10_000_000)}>
                        +1,000만
                      </button>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sal-target">원하는 월 실수령액</label>
                <span className="field-hint">1만 원 단위 세전 역산</span>
              </div>
              <div className="input-group">
                <input
                  id="sal-target"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(targetNet)}
                  onChange={(e) => setTargetNet(parseDigits(e.target.value, 50_000_000))}
                />
                <span className="input-unit">원</span>
              </div>
              <div className="quick-adds">
                {[2_500_000, 3_000_000, 3_500_000, 4_000_000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`mini-btn ${targetNet === v ? 'selected' : ''}`}
                    onClick={() => setTargetNet(v)}
                  >
                    실수령 {v / 10_000}만
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="sal-nontax">비과세액 (식대 등)</label>
              <span className="field-hint">월 식대 비과세 한도 20만 원</span>
            </div>
            <div className="input-group">
              <input
                id="sal-nontax"
                type="text"
                inputMode="numeric"
                value={formatKRW(nonTaxable)}
                onChange={(e) => setNonTaxable(parseDigits(e.target.value, 5_000_000))}
              />
              <span className="input-unit">원</span>
            </div>
            <div className="quick-adds">
              {[0, 200_000, 400_000].map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`mini-btn ${nonTaxable === v ? 'selected' : ''}`}
                  onClick={() => setNonTaxable(v)}
                >
                  {v === 0 ? '없음 (0원)' : v === 200_000 ? '식대 20만' : '식대+차량 40만'}
                </button>
              ))}
            </div>
          </div>

          <div className="two-col">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sal-dep">공제대상 가족 수</label>
                <span className="field-hint">본인 포함</span>
              </div>
              <div className="stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setDependents((d) => Math.max(1, d - 1))}
                >
                  −
                </button>
                <input
                  id="sal-dep"
                  type="text"
                  inputMode="numeric"
                  value={String(dependents)}
                  onChange={(e) => {
                    const n = parseDigits(e.target.value, 11);
                    setDependents(Math.max(1, n || 1));
                  }}
                />
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setDependents((d) => Math.min(11, d + 1))}
                >
                  +
                </button>
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sal-child">8~20세 자녀 수</label>
                <span className="field-hint">1명 -20,830원</span>
              </div>
              <div className="stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setChildren8to20((c) => Math.max(0, c - 1))}
                >
                  −
                </button>
                <input
                  id="sal-child"
                  type="text"
                  inputMode="numeric"
                  value={String(safeChildren)}
                  onChange={(e) => {
                    const n = parseDigits(e.target.value, Math.max(0, dependents - 1));
                    setChildren8to20(n);
                  }}
                />
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setChildren8to20((c) => Math.min(Math.max(0, dependents - 1), c + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="two-col" style={{ marginTop: 14 }}>
            <div className="field">
              <div className="field-label-row">
                <label>소득세 원천징수 비율</label>
              </div>
              <div className="quick-adds" style={{ marginTop: 2 }}>
                {([80, 100, 120] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    className={`mini-btn ${withholdPct === pct ? 'selected' : ''}`}
                    onClick={() => setWithholdPct(pct)}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label>고용보험 요율</label>
              </div>
              <div className="quick-adds" style={{ marginTop: 2 }}>
                <button
                  type="button"
                  className={`mini-btn ${empRate === 0.009 ? 'selected' : ''}`}
                  onClick={() => setEmpRate(0.009)}
                >
                  0.9% (현행)
                </button>
                <button
                  type="button"
                  className={`mini-btn ${empRate === 0.01 ? 'selected' : ''}`}
                  onClick={() => setEmpRate(0.01)}
                >
                  1.0% (인상안)
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">
            {mode === 'gross' ? '월급 실수령액' : '필요 세전 월급 (역산)'}
            <span className="result-badge">2027 기준</span>
          </div>

          <div className="result-hero">
            <div className="result-label">
              {mode === 'gross' ? '통장에 들어오는 예상 월 실수령액' : `실수령 ${formatKRW(targetNet)}원 이상 받기 위한 세전 월급`}
            </div>
            <div className="result-amount">
              {mode === 'gross' ? `${formatKRW(result.netMonthly)}원` : `${formatKRW(result.grossMonthly)}원`}
            </div>
            <p className="result-sub">
              {mode === 'gross'
                ? `세전 ${formatKRW(result.grossMonthly)}원 중 ${formatKRW(result.totalDeduction)}원 공제 (${result.deductionRate.toFixed(1)}%)`
                : `연봉 환산 약 ${formatKRW(result.grossMonthly * 12)}원 · 실제 예상 실수령 ${formatKRW(result.netMonthly)}원`}
            </p>
            {result.diffFrom2026 < 0 && (
              <div className="notice-chip">
                2026년 같은 월급 대비 월 <strong>{formatKRW(Math.abs(result.diffFrom2026))}원</strong> 덜 받습니다
                (국민연금 5% · 장기요양 인상 반영).
              </div>
            )}
          </div>

          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">연봉 환산 (세전)</div>
              <div className="metric-val">{formatKRW(Math.round((result.grossMonthly * 12) / 10_000))}만 원</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">월 공제 합계</div>
              <div className="metric-val deduction">-{formatKRW(result.totalDeduction)}원</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">실효 공제율</div>
              <div className="metric-val">{result.deductionRate.toFixed(1)}%</div>
            </div>
          </div>

          <div className="ledger-box">
            <div className="ledger-head">
              <span>공제 항목별 명세 (월 기준)</span>
              <span>과세 급여 {formatKRW(result.taxableMonthly)}원</span>
            </div>
            <table className="ledger-table">
              <tbody>
                <tr>
                  <td>국민연금 <small>5.0%</small></td>
                  <td className="num">-{formatKRW(result.nationalPension)}원</td>
                </tr>
                <tr>
                  <td>건강보험 <small>3.595%</small></td>
                  <td className="num">-{formatKRW(result.healthInsurance)}원</td>
                </tr>
                <tr>
                  <td>장기요양보험 <small>건보×13.9%</small></td>
                  <td className="num">-{formatKRW(result.longTermCare)}원</td>
                </tr>
                <tr>
                  <td>고용보험 <small>{empRate === 0.009 ? '0.9%' : '1.0%'}</small></td>
                  <td className="num">-{formatKRW(result.employmentInsurance)}원</td>
                </tr>
                <tr>
                  <td>근로소득세 <small>{withholdPct}%</small></td>
                  <td className="num">-{formatKRW(result.incomeTax)}원</td>
                </tr>
                <tr>
                  <td>지방소득세 <small>소득세×10%</small></td>
                  <td className="num">-{formatKRW(result.localIncomeTax)}원</td>
                </tr>
                <tr className="ledger-total">
                  <td>공제액 합계</td>
                  <td className="num">-{formatKRW(result.totalDeduction)}원</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="action-row">
            <button type="button" className="btn btn-primary" onClick={handleCopy}>
              결과 복사
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              초기화
            </button>
          </div>
        </section>
      </div>

      <section className="card" style={{ marginTop: 18 }}>
        <h2 className="card-title">
          현재 조건 기준 구간별 실수령액표 <small>비과세 {formatKRW(nonTaxable)}원 · 가족 {dependents}명 기준</small>
        </h2>
        <div className="table-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th>세전 월급</th>
                <th>연봉 환산</th>
                <th>4대보험</th>
                <th>소득세·지방세</th>
                <th>예상 실수령액</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_GROSS_LIST.map((g) => {
                const row = calcSalary2027({
                  grossMonthly: g,
                  nonTaxable,
                  dependents,
                  children8to20: safeChildren,
                  withholdPct,
                  empRate,
                });
                const ins = row.nationalPension + row.healthInsurance + row.longTermCare + row.employmentInsurance;
                const tax = row.incomeTax + row.localIncomeTax;
                const isCurrent = Math.abs(g - result.grossMonthly) < 10_000;
                return (
                  <tr key={g} className={isCurrent ? 'is-current' : ''}>
                    <td>{formatKRW(g / 10_000)}만 원</td>
                    <td>{formatKRW((g * 12) / 10_000)}만 원</td>
                    <td>{formatKRW(ins)}원</td>
                    <td>{formatKRW(tax)}원</td>
                    <td>{formatKRW(row.netMonthly)}원</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="guide-section">
        <details className="guide-card" open>
          <summary>
            <span>2027년 월급명세서에서 달라지는 핵심 3가지</span>
            <span>+</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>국민연금 4.75% → 5.0%:</strong> 2025년 연금개혁 부칙에 따라 세전 300만 원 기준 월 7,500원 더
                공제됩니다.
              </li>
              <li>
                <strong>건강보험 동결 · 장기요양 소폭 인상:</strong> 건강보험료율은 7.19%(본인 3.595%)로 동결되고,
                장기요양보험료율이 소득 대비 0.9994%로 오릅니다.
              </li>
              <li>
                <strong>비과세 식대 20만 원 효과:</strong> 구내식당 등 현물 식사를 제공받지 않고 식대 20만 원이
                비과세로 분리되면 세전 300만 원 기준 월 약 4만 원 더 수령합니다.
              </li>
            </ul>
          </div>
        </details>
        <details className="guide-card">
          <summary>
            <span>같은 월급인데 동료와 실수령액이 다른 이유</span>
            <span>+</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>공제대상 가족 수 & 8~20세 자녀:</strong> 가족 수와 자녀 세액공제(1명 월 20,830원)에 따라
                소득세가 크게 달라집니다.
              </li>
              <li>
                <strong>원천징수 비율(80%·100%·120%):</strong> 매달 덜 떼거나 더 떼는 선택이며, 총 세금은 다음 해
                연말정산에서 정산됩니다.
              </li>
              <li>
                <strong>국민연금 기준소득월액:</strong> 당월 급여가 아닌 전년도 신고 소득 기준으로 부과되어 최근 연봉이
                변동됐다면 실제 명세서와 차이가 날 수 있습니다.
              </li>
            </ul>
          </div>
        </details>
      </div>

      <div className="cross-tools">
        <span className="cross-tools-label">관련 도구 바로가기</span>
        <div className="cross-tools-btns">
          <Link className="cross-btn" href="/annual-leave/">
            연차수당 계산기 →
          </Link>
          <Link className="cross-btn" href="/tax-dependent/">
            부양가족 공제 체크 →
          </Link>
          <Link className="cross-btn" href="/youth-2027/">
            2027 청년 지원금 →
          </Link>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
