'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, parseDigits } from '@/lib/format';
import { calculateSeverance, calculateSeveranceTax } from '@/lib/severance';

export default function SeveranceCalculator() {
  const [wageMode, setWageMode] = useState<'monthly' | 'threeMonth'>('monthly');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [monthlyWage, setMonthlyWage] = useState(3_000_000);
  const [threeMonthDirect, setThreeMonthDirect] = useState(9_000_000);
  const [annualBonus, setAnnualBonus] = useState(0);
  const [annualLeavePay, setAnnualLeavePay] = useState(0);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const effectiveThreeMonthWage =
    wageMode === 'monthly' ? monthlyWage * 3 : threeMonthDirect;
  const effectiveMonthlyOrdinary =
    wageMode === 'monthly'
      ? monthlyWage + annualBonus / 12
      : Math.round(threeMonthDirect / 3) + annualBonus / 12;

  const res = calculateSeverance({
    startDate,
    endDate,
    threeMonthWage: effectiveThreeMonthWage,
    annualBonus,
    annualLeavePay,
    monthlyOrdinaryWage: effectiveMonthlyOrdinary,
  });

  const applyPreset = (p: '300_dec' | '300_feb' | '300_bonus' | '500_5y') => {
    setWageMode('monthly');
    setAnnualLeavePay(0);
    if (p === '300_dec') {
      setStartDate('2024-01-01');
      setEndDate('2026-12-31');
      setMonthlyWage(3_000_000);
      setAnnualBonus(0);
    } else if (p === '300_feb') {
      setStartDate('2024-03-01');
      setEndDate('2027-02-28');
      setMonthlyWage(3_000_000);
      setAnnualBonus(0);
    } else if (p === '300_bonus') {
      setStartDate('2024-01-01');
      setEndDate('2026-12-31');
      setMonthlyWage(3_000_000);
      setAnnualBonus(3_000_000);
    } else if (p === '500_5y') {
      setStartDate('2022-01-01');
      setEndDate('2026-12-31');
      setMonthlyWage(5_000_000);
      setAnnualBonus(0);
    }
    showToast('예시 조건을 불러왔습니다.');
  };

  const handleReset = () => {
    setWageMode('monthly');
    setStartDate('2024-01-01');
    setEndDate('2026-12-31');
    setMonthlyWage(3_000_000);
    setThreeMonthDirect(9_000_000);
    setAnnualBonus(0);
    setAnnualLeavePay(0);
    showToast('기본값(월 300만 원 · 3년)으로 초기화했습니다.');
  };

  const handleCopy = async () => {
    const lines = [
      '[퇴직금 간이 계산 결과 (평균임금 기준)]',
      `- 근무기간: ${startDate} ~ ${endDate} (재직 ${res.workingDays.toLocaleString('ko-KR')}일 / 근속 ${res.serviceYears}년)`,
      `- 퇴직 전 3개월 일수: ${res.last3MonthsDays}일 / 1일 평균임금: ${formatKRW(res.avgDailyWage)}원`,
      `- 세전 퇴직금: ${formatKRW(res.severanceAvg)}원`,
      `- 퇴직소득세(지방소득세 포함): ${formatKRW(res.taxAvg.totalTax)}원`,
      `▶ 세후 예상 실수령액: ${formatKRW(res.taxAvg.netAmount)}원`,
      res.ordinaryHigher
        ? `- 참고(통상임금 기준 시): 세전 ${formatKRW(res.severanceOrdinary)}원 (차이 +${formatKRW(res.ordinaryDiff)}원)`
        : '',
      '※ 간이 참고용이며 실제 지급액은 회사 퇴직연금(DB/DC) 유형, 통상임금 적용 여부 및 세무 신고 기준에 따라 달라질 수 있습니다.',
    ].filter(Boolean);
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? '계산 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const yearMilestones = [1, 3, 5, 10];
  const milestoneRows = yearMilestones.map((y) => {
    const days = y === 3 ? 1096 : y === 5 ? 1826 : y * 365;
    const gross = Math.round((res.avgDailyWage * 30 * days) / 365);
    const tax = calculateSeveranceTax(gross, y);
    return { y, gross, tax: tax.totalTax, net: tax.netAmount };
  });

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow blue">근로기준법 · 2026 현행 퇴직소득세</div>
        <h1>퇴직금 계산기</h1>
        <p>
          입사일과 마지막 근무일, 최근 3개월 급여와 상여금을 입력하면 세전 퇴직금과 퇴직소득세(지방소득세 포함)를 뺀
          세후 실수령액, 평균임금·통상임금 기준 차이를 바로 계산합니다.
        </p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">
            근무 기간·급여 입력 <small>입력 즉시 자동 계산</small>
          </h2>

          <div className="preset-row">
            <button type="button" className="preset-chip" onClick={() => applyPreset('300_dec')}>
              월 300만 · 3년(12/31)
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('300_feb')}>
              월 300만 · 3년(2/28)
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('300_bonus')}>
              월 300만 + 상여 300만
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('500_5y')}>
              월 500만 · 5년
            </button>
          </div>

          <div className="two-col">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sv-start">입사일</label>
                <span className="field-hint">수습 포함</span>
              </div>
              <div className="input-group">
                <input
                  id="sv-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sv-end">마지막 근무일</label>
                <span className="field-hint">퇴사 전날까지 근무</span>
              </div>
              <div className="input-group">
                <input
                  id="sv-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mode-switch" style={{ marginTop: 14 }}>
            <button
              type="button"
              className={`mode-btn ${wageMode === 'monthly' ? 'active' : ''}`}
              onClick={() => setWageMode('monthly')}
            >
              월급으로 간편 입력
            </button>
            <button
              type="button"
              className={`mode-btn ${wageMode === 'threeMonth' ? 'active' : ''}`}
              onClick={() => {
                setThreeMonthDirect(monthlyWage * 3);
                setWageMode('threeMonth');
              }}
            >
              최근 3개월 합계 직접 입력
            </button>
          </div>

          {wageMode === 'monthly' ? (
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sv-monthly">월 급여 (세전)</label>
                <span className="field-hint">최근 3개월 평균</span>
              </div>
              <div className="input-group">
                <input
                  id="sv-monthly"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(monthlyWage)}
                  onChange={(e) => setMonthlyWage(parseDigits(e.target.value))}
                />
                <span className="input-unit">원</span>
              </div>
              <div className="quick-adds">
                <button type="button" className="mini-btn" onClick={() => setMonthlyWage((v) => v + 100_000)}>
                  +10만
                </button>
                <button type="button" className="mini-btn" onClick={() => setMonthlyWage((v) => v + 500_000)}>
                  +50만
                </button>
                <button type="button" className="mini-btn" onClick={() => setMonthlyWage((v) => v + 1_000_000)}>
                  +100만
                </button>
              </div>
            </div>
          ) : (
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sv-3m">퇴직 전 3개월 임금 합계 (세전)</label>
                <span className="field-hint">연장·야간수당 포함</span>
              </div>
              <div className="input-group">
                <input
                  id="sv-3m"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(threeMonthDirect)}
                  onChange={(e) => setThreeMonthDirect(parseDigits(e.target.value))}
                />
                <span className="input-unit">원</span>
              </div>
              <p className="field-note">
                퇴직 전 3개월 동안 받은 세전 급여 총액(상여금·연차수당 제외)을 합산해 입력하세요.
              </p>
            </div>
          )}

          <div className="two-col" style={{ marginTop: 14 }}>
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sv-bonus">연간 상여금 (선택)</label>
                <span className="field-hint">3/12 반영</span>
              </div>
              <div className="input-group">
                <input
                  id="sv-bonus"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(annualBonus)}
                  onChange={(e) => setAnnualBonus(parseDigits(e.target.value))}
                />
                <span className="input-unit">원</span>
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="sv-leave">연차수당 (선택)</label>
                <span className="field-hint">최근 1년 · 3/12</span>
              </div>
              <div className="input-group">
                <input
                  id="sv-leave"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(annualLeavePay)}
                  onChange={(e) => setAnnualLeavePay(parseDigits(e.target.value))}
                />
                <span className="input-unit">원</span>
              </div>
            </div>
          </div>
          <p className="field-note">
            정기 상여금과 퇴직 전 1년간 지급받은 미사용 연차수당은 각각 3/12(25%)만큼 최근 3개월 임금에 가산됩니다.
          </p>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">
            계산 결과 <span className="result-badge blue">평균임금 기준</span>
          </div>

          {!res.validDates ? (
            <div className="result-hero">
              <div className="result-label">날짜를 확인해 주세요</div>
              <div className="result-amount">-</div>
              <p className="result-sub">마지막 근무일은 입사일과 같거나 그 이후 날짜여야 합니다.</p>
            </div>
          ) : (
            <>
              <div className="result-hero">
                <div className="result-label">세후 예상 실수령액</div>
                <div className="result-amount">{formatKRW(res.taxAvg.netAmount)}원</div>
                <p className="result-sub">
                  세전 {formatKRW(res.severanceAvg)}원 − 세금 {formatKRW(res.taxAvg.totalTax)}원 · 재직{' '}
                  {res.workingDays.toLocaleString('ko-KR')}일 (근속 {res.serviceYears}년)
                </p>

                {!res.eligible && (
                  <div className="notice-chip amber">
                    재직기간이 1년(365일) 미만입니다. 법정 퇴직금은 계속근로 1년 이상·주 15시간 이상일 때 발생합니다.
                  </div>
                )}

                {res.eligible && res.irpRequired && (
                  <div className="notice-chip amber">
                    세전 300만 원 초과로 원칙상 <strong>IRP 계좌</strong>로 세전 전액이 입금됩니다(55세 이후 퇴직 예외).
                  </div>
                )}
              </div>

              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-label">1일 평균임금</div>
                  <div className="metric-val">{formatKRW(res.avgDailyWage)}원</div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">세전 퇴직금</div>
                  <div className="metric-val">{formatKRW(res.severanceAvg)}원</div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">퇴직소득세(지방세 포함)</div>
                  <div className="metric-val">{formatKRW(res.taxAvg.totalTax)}원</div>
                </div>
              </div>

              <div className="formula-box">
                <div className="formula-head">
                  평균임금 계산 과정 <span>퇴직 전 3개월 {res.last3MonthsDays}일 기준</span>
                </div>
                <ol className="step-list">
                  <li className="step-item">
                    <span className="step-num">1</span>
                    <span>
                      3개월 임금 합계 {formatKRW(res.threeMonthTotal)}원 ÷ {res.last3MonthsDays}일 = 1일 평균임금{' '}
                      <strong>{formatKRW(res.avgDailyWage)}원</strong>
                    </span>
                  </li>
                  <li className="step-item">
                    <span className="step-num">2</span>
                    <span>
                      1일 평균임금 × 30일 × ({res.workingDays.toLocaleString('ko-KR')}일 ÷ 365) = 세전{' '}
                      <strong>{formatKRW(res.severanceAvg)}원</strong>
                    </span>
                  </li>
                  <li className="step-item final">
                    <span className="step-num">3</span>
                    <span>
                      퇴직소득세 {formatKRW(res.taxAvg.incomeTax)}원 + 지방소득세 {formatKRW(res.taxAvg.localTax)}원 차감 =
                      세후 <strong>{formatKRW(res.taxAvg.netAmount)}원</strong>
                    </span>
                  </li>
                </ol>
              </div>

              {res.ordinaryHigher && (
                <div className="formula-box" style={{ marginTop: 12 }}>
                  <div className="formula-head">
                    참고: 통상임금 기준 비교 <span>월 통상임금 ÷ 209시간 × 8시간</span>
                  </div>
                  <p className="field-note" style={{ marginTop: 4 }}>
                    1일 통상임금({formatKRW(res.ordinaryDailyWage)}원)이 평균임금({formatKRW(res.avgDailyWage)}원)보다 커서
                    통상임금 기준으로 계산하면 세전 <strong>{formatKRW(res.severanceOrdinary)}원</strong>(세후{' '}
                    <strong>{formatKRW(res.taxOrdinary.netAmount)}원</strong>)으로 약{' '}
                    <strong>{formatKRW(res.ordinaryDiff)}원</strong> 높게 나옵니다. 고용노동부 행정해석과 최근 법원 판결의
                    기준이 갈리는 부분이므로 회사의 산정 기준을 먼저 확인해 보세요.
                  </p>
                </div>
              )}

              <div className="compare-wrap">
                <p className="compare-title">현재 급여 기준 근속연수별 예상 퇴직금</p>
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>근속</th>
                      <th>세전 퇴직금</th>
                      <th>예상 세금</th>
                      <th>세후 실수령</th>
                    </tr>
                  </thead>
                  <tbody>
                    {milestoneRows.map((row) => (
                      <tr key={row.y} className={row.y === res.serviceYears ? 'is-current' : ''}>
                        <td>
                          {row.y}년{row.y === res.serviceYears ? ' (현재)' : ''}
                        </td>
                        <td>{formatKRW(row.gross)}원</td>
                        <td>{formatKRW(row.tax)}원</td>
                        <td>{formatKRW(row.net)}원</td>
                      </tr>
                    ))}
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
            </>
          )}
        </section>
      </div>

      <div className="guide-section">
        <details className="guide-card" open>
          <summary>
            <span>같은 월급인데 퇴사 날짜에 따라 퇴직금이 다른 이유</span>
            <span>▼</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>퇴직 전 3개월 일수 차이:</strong> 12월 31일 퇴사(10~12월)는 <strong>92일</strong>로 나누지만, 2월 28일
                퇴사(12~2월)는 <strong>90일</strong>로 나눕니다. 나누는 일수가 적을수록 1일 평균임금이 커져 퇴직금이 늘어납니다.
              </li>
              <li>
                <strong>상여금·연차수당 반영:</strong> 정기 상여금과 퇴직 전 1년간 받은 연차수당은 각각{' '}
                <strong>12분의 3(25%)</strong>이 최근 3개월 임금에 더해집니다.
              </li>
            </ul>
          </div>
        </details>

        <details className="guide-card">
          <summary>
            <span>퇴사 전후 꼭 확인할 4가지 (IRP · DC형 · 지급 기한)</span>
            <span>▼</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>퇴직연금 유형 확인:</strong> 확정급여형(DB)이나 일반 퇴직금 제도에 이 계산식이 적용됩니다.
                확정기여형(DC)은 회사가 매년 넣은 부담금과 운용 수익 합계로 정해집니다.
              </li>
              <li>
                <strong>IRP 계좌 수령:</strong> 퇴직금이 300만 원을 넘고 55세 미만이라면 원칙적으로 개인형 퇴직연금(IRP)
                계좌로 세전 금액이 입금되며, 나중에 인출할 때 세금이 부과됩니다.
              </li>
              <li>
                <strong>14일 지급 기한 & 지연이자:</strong> 퇴직일로부터 14일 이내 지급이 원칙이며, 합의 없이 지연되면
                연 20%의 지연이자가 발생합니다(현재 세전 기준 30일 지연 시 약 {formatKRW(res.lateInterest30Days)}원).
              </li>
              <li>
                <strong>안내:</strong> 이 계산기는 2026년 기준 간이 참고용이며, 정확한 법정 산정·분쟁 상담은 고용노동부
                상담전화(1350) 또는 회사 인사·세무 담당자에게 확인하시기 바랍니다.
              </li>
            </ul>
          </div>
        </details>
      </div>

      <div className="cross-tools">
        <span className="cross-tools-label">다른 계산기도 바로 확인해 보세요</span>
        <div className="cross-tools-btns">
          <Link className="cross-btn" href="/salary-2027/">
            2027 월급 실수령액 →
          </Link>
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
