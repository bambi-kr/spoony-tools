'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, formatNum, parseDigits } from '@/lib/format';

export default function AnnualLeaveCalculator() {
  const [mode, setMode] = useState<'monthly' | 'hourly'>('monthly');
  const [monthlyWage, setMonthlyWage] = useState(3000000);
  const [annualBonus, setAnnualBonus] = useState(0);
  const [monthlyHours, setMonthlyHours] = useState(209);
  const [hourlyWage, setHourlyWage] = useState(14354);
  const [dailyHours, setDailyHours] = useState(8);
  const [unusedDays, setUnusedDays] = useState(5);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const safeMonthlyHours = Math.max(1, monthlyHours);
  const monthlyBonusPart = mode === 'monthly' ? annualBonus / 12 : 0;
  const monthlyTotal = mode === 'monthly' ? monthlyWage + monthlyBonusPart : 0;
  const hourlyExact = mode === 'monthly' ? monthlyTotal / safeMonthlyHours : hourlyWage;
  const dailyExact = hourlyExact * Math.max(0, dailyHours);
  const totalExact = dailyExact * Math.max(0, unusedDays);
  const bonusDiffExact =
    mode === 'monthly' && annualBonus > 0
      ? totalExact - (monthlyWage / safeMonthlyHours) * dailyHours * unusedDays
      : 0;

  const compareDays = Array.from(new Set([1, 5, 10, ...(unusedDays > 0 ? [unusedDays] : [])])).sort(
    (a, b) => a - b
  );

  const applyPreset = (p: '250' | '300' | '300_bonus' | '400') => {
    setMode('monthly');
    setMonthlyHours(209);
    setDailyHours(8);
    if (p === '250') { setMonthlyWage(2500000); setAnnualBonus(0); setUnusedDays(5); }
    if (p === '300') { setMonthlyWage(3000000); setAnnualBonus(0); setUnusedDays(5); }
    if (p === '300_bonus') { setMonthlyWage(3000000); setAnnualBonus(6000000); setUnusedDays(5); }
    if (p === '400') { setMonthlyWage(4000000); setAnnualBonus(0); setUnusedDays(10); }
    showToast('예시 조건을 불러왔습니다.');
  };

  const handleCopy = async () => {
    const lines = [
      '[연차수당 간이 계산 결과 (세전)]',
      mode === 'monthly'
        ? `- 월 통상임금: ${formatKRW(monthlyTotal)}원 (${formatNum(safeMonthlyHours)}시간 기준)`
        : `- 통상시급(직접 입력): ${formatKRW(hourlyExact)}원`,
      `- 통상시급: ${formatKRW(hourlyExact)}원 / 1일 수당: ${formatKRW(dailyExact)}원`,
      `- 미사용 연차: ${formatNum(unusedDays)}일 (1일 ${formatNum(dailyHours)}시간)`,
      `▶ 예상 연차수당: ${formatKRW(totalExact)}원 (세전)`,
      '※ 간이 참고용이며 실제 지급액은 근로계약·회사 규정 및 세전/세후 기준에 따라 달라질 수 있습니다.',
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? '계산 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const handleReset = () => {
    setMode('monthly');
    setMonthlyWage(3000000);
    setAnnualBonus(0);
    setMonthlyHours(209);
    setHourlyWage(14354);
    setDailyHours(8);
    setUnusedDays(5);
    showToast('기본값(월 300만 원 · 5일)으로 초기화했습니다.');
  };

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow blue">2026 기준 · 세전 간이 계산</div>
        <h1>연차수당 간이 계산기</h1>
        <p>월 통상임금(209시간 기준) 또는 통상시급과 남은 연차 일수를 입력하면 예상 수당과 3단계 계산 과정을 바로 보여줍니다.</p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">계산 조건 입력 <small>입력 즉시 자동 계산</small></h2>

          <div className="mode-switch">
            <button type="button" className={`mode-btn ${mode === 'monthly' ? 'active' : ''}`} onClick={() => setMode('monthly')}>
              월 통상임금으로 계산
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === 'hourly' ? 'active' : ''}`}
              onClick={() => {
                if (hourlyExact > 0) setHourlyWage(Math.round(hourlyExact));
                setMode('hourly');
              }}
            >
              통상시급 직접 입력
            </button>
          </div>

          <div className="preset-row">
            <button type="button" className="preset-chip" onClick={() => applyPreset('250')}>월 250만 · 5일</button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('300')}>월 300만 · 5일</button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('300_bonus')}>월 300만 + 상여 600만</button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('400')}>월 400만 · 10일</button>
          </div>

          {mode === 'monthly' ? (
            <>
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="al-monthly">월 통상임금 (세전)</label>
                  <span className="field-hint">기본급 + 고정 수당</span>
                </div>
                <div className="input-group">
                  <input
                    id="al-monthly"
                    type="text"
                    inputMode="numeric"
                    value={formatKRW(monthlyWage)}
                    onChange={(e) => setMonthlyWage(parseDigits(e.target.value))}
                  />
                  <span className="input-unit">원</span>
                </div>
                <div className="quick-adds">
                  <button type="button" className="mini-btn" onClick={() => setMonthlyWage((v) => v + 100000)}>+10만</button>
                  <button type="button" className="mini-btn" onClick={() => setMonthlyWage((v) => v + 500000)}>+50만</button>
                  <button type="button" className="mini-btn" onClick={() => setMonthlyWage((v) => v + 1000000)}>+100만</button>
                </div>
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="al-bonus">연 정기상여금 (선택)</label>
                  <span className="field-hint">12개월로 나눠 합산</span>
                </div>
                <div className="input-group">
                  <input
                    id="al-bonus"
                    type="text"
                    inputMode="numeric"
                    value={formatKRW(annualBonus)}
                    onChange={(e) => setAnnualBonus(parseDigits(e.target.value))}
                  />
                  <span className="input-unit">원</span>
                </div>
                <p className="field-note">2024년 12월 대법원 판결 이후 재직조건부 정기상여금도 통상임금에 포함됩니다.</p>
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="al-mhours">월 기준시간</label>
                  <span className="field-hint">주 40시간 = 209시간</span>
                </div>
                <div className="input-group">
                  <input
                    id="al-mhours"
                    type="number"
                    min={1}
                    max={400}
                    step={0.5}
                    value={monthlyHours}
                    onChange={(e) => setMonthlyHours(Math.max(1, Number(e.target.value) || 209))}
                  />
                  <span className="input-unit">시간</span>
                </div>
              </div>
            </>
          ) : (
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="al-hourly">통상시급 (세전)</label>
                <span className="field-hint">직접 입력</span>
              </div>
              <div className="input-group">
                <input
                  id="al-hourly"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(hourlyWage)}
                  onChange={(e) => setHourlyWage(parseDigits(e.target.value, 10000000))}
                />
                <span className="input-unit">원</span>
              </div>
            </div>
          )}

          <div className="two-col" style={{ marginTop: 15 }}>
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="al-dhours">1일 근로시간</label>
                <span className="field-hint">기본 8시간</span>
              </div>
              <div className="input-group">
                <input
                  id="al-dhours"
                  type="number"
                  min={0.5}
                  max={24}
                  step={0.5}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Math.max(0, Number(e.target.value) || 0))}
                />
                <span className="input-unit">시간</span>
              </div>
              <div className="quick-adds">
                {[4, 6, 7, 8].map((h) => (
                  <button key={h} type="button" className={`mini-btn ${dailyHours === h ? 'selected' : ''}`} onClick={() => setDailyHours(h)}>
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="al-days">미사용 연차 일수</label>
                <span className="field-hint">반차 0.5 가능</span>
              </div>
              <div className="stepper">
                <button type="button" className="stepper-btn" onClick={() => setUnusedDays((d) => Math.max(0, Number((d - 0.5).toFixed(2))))}>−</button>
                <input
                  id="al-days"
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={unusedDays}
                  onChange={(e) => setUnusedDays(Math.max(0, Number(e.target.value) || 0))}
                />
                <button type="button" className="stepper-btn" onClick={() => setUnusedDays((d) => Math.min(100, Number((d + 0.5).toFixed(2))))}>+</button>
              </div>
              <div className="quick-adds">
                {[1, 3, 5, 10].map((d) => (
                  <button key={d} type="button" className={`mini-btn ${unusedDays === d ? 'selected' : ''}`} onClick={() => setUnusedDays(d)}>
                    {d}일
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">계산 결과 <span className="result-badge blue">세전 예상액</span></div>
          <div className="result-hero">
            <div className="result-label">예상 미사용 연차수당</div>
            <div className="result-amount">{formatKRW(totalExact)}원</div>
            <p className="result-sub">미사용 연차 {formatNum(unusedDays)}일 · 1일 {formatNum(dailyHours)}시간 기준</p>
            {mode === 'monthly' && annualBonus > 0 && unusedDays > 0 && (
              <div className="notice-chip amber">
                정기상여금 월 환산액 {formatKRW(monthlyBonusPart)}원 포함으로 예상 수당이 약 {formatKRW(bonusDiffExact)}원 늘었습니다.
              </div>
            )}
          </div>

          <div className="metrics-grid">
            <div className="metric-box"><div className="metric-label">통상시급</div><div className="metric-val">{formatKRW(hourlyExact)}원</div></div>
            <div className="metric-box"><div className="metric-label">1일 수당</div><div className="metric-val">{formatKRW(dailyExact)}원</div></div>
            <div className="metric-box"><div className="metric-label">계산 연차</div><div className="metric-val">{formatNum(unusedDays)}일</div></div>
          </div>

          <div className="formula-box">
            <div className="formula-head">계산식 과정 <span>최종 원 단위 반올림</span></div>
            <ol className="step-list">
              <li className="step-item">
                <span className="step-num">1</span>
                <span>
                  {mode === 'monthly'
                    ? `월 통상임금 ${formatKRW(monthlyTotal)}원 ÷ ${formatNum(safeMonthlyHours)}시간 = 통상시급 `
                    : '직접 입력한 통상시급 '}
                  <strong>{formatKRW(hourlyExact)}원</strong>
                </span>
              </li>
              <li className="step-item">
                <span className="step-num">2</span>
                <span>통상시급 {formatKRW(hourlyExact)}원 × 1일 {formatNum(dailyHours)}시간 = 1일 수당 <strong>{formatKRW(dailyExact)}원</strong></span>
              </li>
              <li className="step-item final">
                <span className="step-num">3</span>
                <span>1일 수당 × {formatNum(unusedDays)}일 = 예상 연차수당 <strong>{formatKRW(totalExact)}원</strong></span>
              </li>
            </ol>
          </div>

          <div className="compare-wrap">
            <p className="compare-title">현재 조건 기준 일수별 예상 수당</p>
            <table className="compare-table">
              <thead><tr><th>미사용 연차</th><th>계산 시간</th><th>예상 수당(세전)</th></tr></thead>
              <tbody>
                {compareDays.map((d) => (
                  <tr key={d} className={Math.abs(d - unusedDays) < 0.001 ? 'is-current' : ''}>
                    <td>{formatNum(d)}일{Math.abs(d - unusedDays) < 0.001 ? ' (현재)' : ''}</td>
                    <td>{formatNum(d * dailyHours)}시간</td>
                    <td>{formatKRW(dailyExact * d)}원</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="action-row">
            <button type="button" className="btn btn-primary" onClick={handleCopy}>결과 복사</button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>초기화</button>
          </div>
        </section>
      </div>

      <div className="guide-section">
        <details className="guide-card" open>
          <summary><span>급여명세서에서 통상임금에 넣을 항목 / 뺄 항목</span><span>▼</span></summary>
          <div className="guide-body">
            <ul>
              <li><strong>포함:</strong> 기본급, 매달 고정 직책수당·식대, 연 정기상여금 ÷ 12 (재직조건부 정기상여금 포함)</li>
              <li><strong>제외:</strong> 야근·휴일수당, 실적에 따라 달라지는 성과급</li>
              <li>12월 말에 소멸하는 연차는 <strong>12월 통상임금</strong>으로 계산합니다.</li>
            </ul>
          </div>
        </details>
        <details className="guide-card">
          <summary><span>연차가 남아도 수당을 못 받는 3가지 경우</span><span>▼</span></summary>
          <div className="guide-body">
            <ul>
              <li><strong>적법한 연차 사용촉진:</strong> 회계연도 기준 7월 1~10일, 10월 31일까지 두 차례 서면 통보한 경우</li>
              <li><strong>상시 근로자 5인 미만 사업장:</strong> 근로기준법 연차 규정 미적용</li>
              <li><strong>4주 평균 주 15시간 미만 근로자:</strong> 법정 연차 발생 대상 제외</li>
            </ul>
          </div>
        </details>
      </div>

      <div className="cross-tools">
        <span className="cross-tools-label">다른 계산기도 바로 확인해 보세요</span>
        <div className="cross-tools-btns">
          <Link className="cross-btn" href="/tax-dependent/">연말정산 부양가족 체크 →</Link>
          <Link className="cross-btn" href="/youth-2027/">2027 청년 지원금 계산 →</Link>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
