'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, formatNum, parseDigits } from '@/lib/format';
import {
  MIN_WAGE_2026,
  MIN_WAGE_2027,
  WEEKS_PER_MONTH,
  calculateWeeklyHoliday,
} from '@/lib/weeklyHoliday';

export default function WeeklyHolidayCalculator() {
  const [hourlyWage, setHourlyWage] = useState(MIN_WAGE_2027);
  const [weeklyHours, setWeeklyHours] = useState(20);
  const [dailyAvgHours, setDailyAvgHours] = useState(4);
  const [perfectAttendance, setPerfectAttendance] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const handleWeeklyHoursChange = (val: number) => {
    const safe = Math.max(0, Math.min(80, val));
    setWeeklyHours(safe);
    setDailyAvgHours(Number(Math.min(safe / 5, 8).toFixed(2)));
  };

  const res = calculateWeeklyHoliday({
    weeklyHours,
    dailyAvgHours,
    hourlyWage,
    perfectAttendance,
  });

  const applyPreset = (p: '2027_20' | '2027_40' | '2026_20' | 'under_15') => {
    setPerfectAttendance(true);
    if (p === '2027_20') {
      setHourlyWage(MIN_WAGE_2027);
      setWeeklyHours(20);
      setDailyAvgHours(4);
    } else if (p === '2027_40') {
      setHourlyWage(MIN_WAGE_2027);
      setWeeklyHours(40);
      setDailyAvgHours(8);
    } else if (p === '2026_20') {
      setHourlyWage(MIN_WAGE_2026);
      setWeeklyHours(20);
      setDailyAvgHours(4);
    } else if (p === 'under_15') {
      setHourlyWage(MIN_WAGE_2027);
      setWeeklyHours(14);
      setDailyAvgHours(2.8);
    }
    showToast('예시 조건을 불러왔습니다.');
  };

  const handleReset = () => {
    setHourlyWage(MIN_WAGE_2027);
    setWeeklyHours(20);
    setDailyAvgHours(4);
    setPerfectAttendance(true);
    showToast('기본값(2027년 최저시급 · 주 20시간)으로 초기화했습니다.');
  };

  const handleCopy = async () => {
    const lines = [
      '[주휴수당 간이 계산 결과 (세전)]',
      `- 적용 시급: ${formatKRW(res.hourlyWage)}원`,
      `- 주당 소정근로시간: ${formatNum(res.weeklyHours)}시간 (${res.hoursEligible ? '15시간 이상 대상' : '15시간 미만 미대상'})`,
      `- 일 평균 근로시간: ${formatNum(res.dailyAvgHours)}시간 / 개근 여부: ${perfectAttendance ? '개근' : '결근 있음'}`,
      `- 주휴수당: ${formatKRW(res.weeklyHolidayPay)}원 (유급 주휴 ${formatNum(res.holidayHours)}시간)`,
      `- 예상 주급(기본+주휴): ${formatKRW(res.weeklyTotalPay)}원`,
      `▶ 월 환산액(4.345주 기준): ${formatKRW(res.monthlyTotalPay)}원`,
      '※ 간이 참고용이며 실제 지급액은 근로계약·개근 여부 및 회사 규정에 따라 달라질 수 있습니다.',
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? '계산 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const compareHours = [14, 15, 20, 30, 40];

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow blue">근로기준법 · 2026~2027 최저임금</div>
        <h1>주휴수당 계산기</h1>
        <p>
          2026년(10,320원)·2027년(10,700원) 최저임금 기준과 주당 근로시간(15시간 이상 자동 판정), 일 평균 근로시간,
          시급을 입력하면 주휴수당·예상 주급·월 환산액(4.345주 기준)을 바로 계산합니다.
        </p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">
            근무 조건 입력 <small>입력 즉시 자동 계산</small>
          </h2>

          <div className="preset-row">
            <button type="button" className="preset-chip" onClick={() => applyPreset('2027_20')}>
              2027 최저 · 주 20h
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('2027_40')}>
              2027 최저 · 주 40h
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('2026_20')}>
              2026 최저 · 주 20h
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('under_15')}>
              주 14h (미대상)
            </button>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="wh-wage">시급 (세전)</label>
              <span className="field-hint">직접 수정 가능</span>
            </div>
            <div className="input-group">
              <input
                id="wh-wage"
                type="text"
                inputMode="numeric"
                value={formatKRW(hourlyWage)}
                onChange={(e) => setHourlyWage(parseDigits(e.target.value, 10_000_000))}
              />
              <span className="input-unit">원</span>
            </div>
            <div className="quick-adds">
              <button
                type="button"
                className={`mini-btn ${hourlyWage === MIN_WAGE_2026 ? 'selected' : ''}`}
                onClick={() => setHourlyWage(MIN_WAGE_2026)}
              >
                2026 최저 ({formatKRW(MIN_WAGE_2026)}원)
              </button>
              <button
                type="button"
                className={`mini-btn ${hourlyWage === MIN_WAGE_2027 ? 'selected' : ''}`}
                onClick={() => setHourlyWage(MIN_WAGE_2027)}
              >
                2027 최저 ({formatKRW(MIN_WAGE_2027)}원)
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() => setHourlyWage((v) => v + 500)}
              >
                +500원
              </button>
            </div>
            {res.belowMinWage2026 && (
              <p className="field-note" style={{ color: '#b45309' }}>
                2026년 최저임금(10,320원)보다 낮은 시급입니다.
              </p>
            )}
            {!res.belowMinWage2026 && res.belowMinWage2027 && (
              <p className="field-note" style={{ color: '#b45309' }}>
                2027년 최저임금(10,700원)보다 낮은 시급입니다. (2026년 기준은 충족)
              </p>
            )}
          </div>

          <div className="two-col" style={{ marginTop: 14 }}>
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="wh-weekly">주당 소정근로시간</label>
                <span className="field-hint">15시간 이상 판정</span>
              </div>
              <div className="input-group">
                <input
                  id="wh-weekly"
                  type="number"
                  min={0}
                  max={80}
                  step={0.5}
                  value={weeklyHours}
                  onChange={(e) => handleWeeklyHoursChange(Number(e.target.value) || 0)}
                />
                <span className="input-unit">시간</span>
              </div>
              <div className="quick-adds">
                {[14, 15, 20, 30, 40].map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={`mini-btn ${weeklyHours === h ? 'selected' : ''}`}
                    onClick={() => handleWeeklyHoursChange(h)}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="wh-daily">일 평균 근로시간</label>
                <span className="field-hint">최대 8시간 인정</span>
              </div>
              <div className="input-group">
                <input
                  id="wh-daily"
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  value={dailyAvgHours}
                  onChange={(e) => setDailyAvgHours(Math.max(0, Math.min(24, Number(e.target.value) || 0)))}
                />
                <span className="input-unit">시간</span>
              </div>
              <p className="field-note">
                주당 시간 변경 시 주당÷5(상한 8시간)로 자동 입력되며 직접 수정할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <div className="field-label-row">
              <label>1주 소정근로일 개근 여부</label>
              <span className="field-hint">지각·조퇴는 개근 인정</span>
            </div>
            <div className="mode-switch">
              <button
                type="button"
                className={`mode-btn ${perfectAttendance ? 'active' : ''}`}
                onClick={() => setPerfectAttendance(true)}
              >
                개근 (발생 요건 충족)
              </button>
              <button
                type="button"
                className={`mode-btn ${!perfectAttendance ? 'active' : ''}`}
                onClick={() => setPerfectAttendance(false)}
              >
                결근 있음 (미발생)
              </button>
            </div>
          </div>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">
            계산 결과{' '}
            <span className="result-badge blue">
              {res.eligible ? '주휴수당 대상' : '주휴수당 미대상'}
            </span>
          </div>

          <div className="result-hero">
            <div className="result-label">예상 주휴수당 (1주 기준)</div>
            <div className="result-amount">{formatKRW(res.weeklyHolidayPay)}원</div>
            <p className="result-sub">
              예상 주급 {formatKRW(res.weeklyTotalPay)}원 · 월 환산액(4.345주){' '}
              <strong>{formatKRW(res.monthlyTotalPay)}원</strong>
            </p>

            {!res.hoursEligible && (
              <div className="notice-chip amber">
                주당 소정근로시간({formatNum(res.weeklyHours)}시간)이 <strong>15시간 미만</strong>이라 법정 주휴수당
                발생 대상이 아닙니다.
              </div>
            )}

            {res.hoursEligible && !perfectAttendance && (
              <div className="notice-chip amber">
                주 15시간 이상이지만 해당 주에 <strong>결근</strong>이 있어 주휴수당이 발생하지 않습니다.
              </div>
            )}

            {res.eligible && (
              <div className="notice-chip amber">
                주휴수당 포함 실질 시급은 약 <strong>{formatKRW(res.effectiveHourly)}원</strong>입니다.
              </div>
            )}
          </div>

          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">주휴수당</div>
              <div className="metric-val">{formatKRW(res.weeklyHolidayPay)}원</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">예상 주급</div>
              <div className="metric-val">{formatKRW(res.weeklyTotalPay)}원</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">월 환산액 (4.345주)</div>
              <div className="metric-val">{formatKRW(res.monthlyTotalPay)}원</div>
            </div>
          </div>

          <div className="formula-box">
            <div className="formula-head">
              계산식 과정 <span>최대 주휴 8시간 · 월 {WEEKS_PER_MONTH}주 기준</span>
            </div>
            <ol className="step-list">
              <li className="step-item">
                <span className="step-num">1</span>
                <span>
                  기본 주급: 주당 {formatNum(res.weeklyHours)}시간 × {formatKRW(res.hourlyWage)}원 ={' '}
                  <strong>{formatKRW(res.weeklyBasePay)}원</strong>
                </span>
              </li>
              <li className="step-item">
                <span className="step-num">2</span>
                <span>
                  주휴수당:{' '}
                  {res.eligible
                    ? `유급 주휴 ${formatNum(res.holidayHours)}시간 × ${formatKRW(res.hourlyWage)}원 = `
                    : '발생 요건 미충족(15시간 미만 또는 결근) = '}
                  <strong>{formatKRW(res.weeklyHolidayPay)}원</strong>
                </span>
              </li>
              <li className="step-item final">
                <span className="step-num">3</span>
                <span>
                  월 환산액: 주급 {formatKRW(res.weeklyTotalPay)}원 × {WEEKS_PER_MONTH}주 ={' '}
                  <strong>{formatKRW(res.monthlyTotalPay)}원</strong>
                </span>
              </li>
            </ol>
          </div>

          <div className="compare-wrap">
            <p className="compare-title">현재 시급({formatKRW(res.hourlyWage)}원) 기준 주당 시간별 비교</p>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>주당 시간</th>
                  <th>주휴수당</th>
                  <th>예상 주급</th>
                  <th>월 환산(4.345주)</th>
                </tr>
              </thead>
              <tbody>
                {compareHours.map((h) => {
                  const row = calculateWeeklyHoliday({
                    weeklyHours: h,
                    dailyAvgHours: Math.min(h / 5, 8),
                    hourlyWage,
                    perfectAttendance: true,
                  });
                  const isCur = Math.abs(h - res.weeklyHours) < 0.01;
                  return (
                    <tr key={h} className={isCur ? 'is-current' : ''}>
                      <td>
                        {h}시간{isCur ? ' (현재)' : ''}
                      </td>
                      <td>{formatKRW(row.weeklyHolidayPay)}원</td>
                      <td>{formatKRW(row.weeklyTotalPay)}원</td>
                      <td>{formatKRW(row.monthlyTotalPay)}원</td>
                    </tr>
                  );
                })}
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

      <div className="guide-section">
        <details className="guide-card" open>
          <summary>
            <span>2026~2027년 최저임금 &amp; 주휴수당 발생 조건</span>
            <span>▼</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>2026년 최저임금:</strong> 시급 <strong>10,320원</strong> (주 40시간·월 209시간 기준 2,156,880원, 고용노동부 고시 제2025-47호)
              </li>
              <li>
                <strong>2027년 최저임금:</strong> 시급 <strong>10,700원</strong> (주 40시간·월 209시간 기준 2,236,300원, 고용노동부 고시 제2026-60호)
              </li>
              <li>
                <strong>발생 조건:</strong> 4주 평균 1주 소정근로시간이 <strong>15시간 이상</strong>이고, 해당 주 소정근로일에
                모두 <strong>개근</strong>한 경우(5인 미만 사업장 포함). 지각·조퇴나 승인된 연차는 결근이 아닙니다.
              </li>
              <li>
                <strong>참고:</strong> 이 계산기는 <strong>4.345주</strong>(365일÷7일÷12개월≒4.345주) 기준이며, 최저임금 고시 월 환산액(209시간)과는 소수점 반올림으로 약 4,000원대 차이가 날 수 있습니다.
              </li>
            </ul>
          </div>
        </details>

        <p className="field-note" style={{ marginTop: 12 }}>
          간이 참고용이며 실제 지급액은 근로계약·개근 여부 및 회사 규정에 따라 달라질 수 있습니다.
        </p>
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
          <Link className="cross-btn" href="/severance/">
            퇴직금 계산기 →
          </Link>
          <Link className="cross-btn" href="/pension-tax/">
            연금저축·IRP 세액공제 →
          </Link>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
