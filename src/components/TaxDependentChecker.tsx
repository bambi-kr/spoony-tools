'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, parseDigits } from '@/lib/format';

type IncomeType = 'pension' | 'salary' | 'exempt' | 'other_over';
type Bracket = 'low' | 'mid' | 'high';

const RATES: Record<Bracket, number> = { low: 0.066, mid: 0.165, high: 0.264 };
const RATE_LABELS: Record<Bracket, string> = { low: '6.6%', mid: '16.5%', high: '26.4%' };

function calcPensionIncomeAmount(taxable: number): number {
  if (taxable <= 3500000) return 0;
  if (taxable <= 7000000) return taxable - (3500000 + (taxable - 3500000) * 0.4);
  if (taxable <= 14000000) return taxable - (4900000 + (taxable - 7000000) * 0.2);
  return Math.max(0, taxable - Math.min(9000000, 6300000 + (taxable - 14000000) * 0.1));
}

export default function TaxDependentChecker() {
  const [birthYear, setBirthYear] = useState(1962);
  const [incomeType, setIncomeType] = useState<IncomeType>('pension');
  const [incomeAmount, setIncomeAmount] = useState(4800000);
  const [bracket, setBracket] = useState<Bracket>('mid');
  const [duplicate, setDuplicate] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const age = Math.max(0, 2026 - birthYear);
  const ageOk = birthYear <= 1966;
  const isSenior70 = birthYear <= 1956;
  const deduction = ageOk ? (isSenior70 ? 2500000 : 1500000) : 0;

  let incomeOk2026 = false;
  let incomeOk2027 = false;
  let incomeDesc = '';

  if (incomeType === 'pension') {
    const pInc = calcPensionIncomeAmount(incomeAmount);
    incomeOk2026 = incomeAmount <= 5166667;
    incomeOk2027 = pInc <= 3000000;
    incomeDesc = `과세대상 국민연금 ${formatKRW(incomeAmount)}원 → 연금소득공제 후 소득금액 약 ${formatKRW(pInc)}원 (2026년 기준 100만 원 ${incomeOk2026 ? '이하 충족' : '초과'})`;
  } else if (incomeType === 'salary') {
    incomeOk2026 = incomeAmount <= 5000000;
    incomeOk2027 = incomeAmount <= 7500000;
    incomeDesc = `근로소득 총급여 ${formatKRW(incomeAmount)}원 (2026년 기준 500만 원 ${incomeOk2026 ? '이하 충족' : '초과'})`;
  } else if (incomeType === 'exempt') {
    incomeOk2026 = true;
    incomeOk2027 = true;
    incomeDesc = '기초연금·유족연금·장애연금·일용직 급여는 비과세 소득으로 소득 기준에서 제외됩니다.';
  } else {
    incomeDesc = '부동산 양도소득 등 기타 소득금액이 100만 원을 초과해 기본공제에서 제외됩니다.';
  }

  const eligible = ageOk && incomeOk2026 && !duplicate;
  const saving = eligible ? Math.round(deduction * RATES[bracket]) : 0;

  const handleCopy = async () => {
    const text = [
      '[2026 연말정산 부양가족 공제 체크 결과]',
      `- 부모님: ${birthYear}년생 (만 ${age}세)`,
      `- 판정: ${eligible ? (isSenior70 ? '공제 가능 (경로우대 포함)' : '공제 가능') : '공제 불가'}`,
      `- 인적공제액: ${eligible ? formatKRW(deduction / 10000) + '만 원' : '0원'} / 세율: ${RATE_LABELS[bracket]}`,
      `▶ 예상 절세액: ${eligible ? '약 ' + formatKRW(saving) + '원' : '0원'}`,
      '※ 간이 참고용이며 실제 공제 가능 여부와 세액은 국세청 기준에 따라 달라질 수 있습니다.',
    ].join('\n');
    const ok = await copyToClipboard(text);
    showToast(ok ? '부양가족 체크 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const handleReset = () => {
    setBirthYear(1962);
    setIncomeType('pension');
    setIncomeAmount(4800000);
    setBracket('mid');
    setDuplicate(false);
    showToast('초기화했습니다.');
  };

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow emerald">2026 귀속 연말정산 · 2027 개정 비교</div>
        <h1>연말정산 부양가족 공제 체크기</h1>
        <p>부모님의 나이와 과세대상 국민연금(연 516만 원 기준)·근로소득을 입력하면 공제 가능 여부와 내 과세표준별 예상 절세액을 바로 확인합니다.</p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">부모님 · 내 소득 조건 <small>2026년 귀속 기준</small></h2>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="td-year">부모님 출생연도</label>
              <span className="field-hint">1966년생까지 만 60세 이상</span>
            </div>
            <div className="input-group">
              <input
                id="td-year"
                type="number"
                min={1920}
                max={2005}
                value={birthYear}
                onChange={(e) => setBirthYear(Number(e.target.value) || 1962)}
              />
              <span className="input-unit">년생</span>
            </div>
            <div className="quick-adds">
              {[1954, 1956, 1962, 1966].map((y) => (
                <button key={y} type="button" className={`mini-btn ${birthYear === y ? 'selected' : ''}`} onClick={() => setBirthYear(y)}>
                  {y}년생
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="td-type">부모님 주요 소득 유형</label>
            </div>
            <select id="td-type" className="select-input" value={incomeType} onChange={(e) => setIncomeType(e.target.value as IncomeType)}>
              <option value="pension">국민연금만 있음 (과세대상 연금액 입력)</option>
              <option value="salary">근로소득(월급)만 있음 (연 총급여 입력)</option>
              <option value="exempt">소득 없음 / 비과세만 (기초·유족·장애연금, 일용직)</option>
              <option value="other_over">부동산 양도소득 등 기타 소득금액 100만 원 초과</option>
            </select>
          </div>

          {(incomeType === 'pension' || incomeType === 'salary') && (
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="td-amt">{incomeType === 'pension' ? '과세대상 국민연금 (연간)' : '부모님 연간 총급여'}</label>
                <span className="field-hint">{incomeType === 'pension' ? '2002년 이후 가입분 · 약 516만 이하' : '2026년 500만 / 2027년 750만'}</span>
              </div>
              <div className="input-group">
                <input
                  id="td-amt"
                  type="text"
                  inputMode="numeric"
                  value={formatKRW(incomeAmount)}
                  onChange={(e) => setIncomeAmount(parseDigits(e.target.value))}
                />
                <span className="input-unit">원</span>
              </div>
            </div>
          )}

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="td-bracket">내 과세표준 구간</label>
              <span className="field-hint">지방소득세 포함</span>
            </div>
            <select id="td-bracket" className="select-input" value={bracket} onChange={(e) => setBracket(e.target.value as Bracket)}>
              <option value="low">1,400만 원 이하 (6.6%)</option>
              <option value="mid">1,400만 ~ 5,000만 원 (16.5%)</option>
              <option value="high">5,000만 ~ 8,800만 원 (26.4%)</option>
            </select>
          </div>

          <label className="check-row">
            <input type="checkbox" checked={duplicate} onChange={(e) => setDuplicate(e.target.checked)} />
            <span>다른 형제·자매가 이미 이 부모님을 부양가족으로 올립니다 (중복 공제)</span>
          </label>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">
            판정 및 예상 절세액
            <span className={`result-badge ${eligible ? 'ok' : 'no'}`}>
              {eligible ? (isSenior70 ? '공제 가능 (경로우대)' : '공제 가능') : '공제 불가'}
            </span>
          </div>

          <div className="result-hero">
            <div className="result-label">예상 세금 절감액 (지방소득세 포함)</div>
            <div className={`result-amount ${eligible ? 'ok' : 'no'}`}>
              {eligible ? `약 ${formatKRW(saving)}원` : '공제 불가 (0원)'}
            </div>
            <p className="result-sub">
              {eligible
                ? `만 ${age}세(${isSenior70 ? '기본 150만 + 경로우대 100만 = 250만 원' : '기본공제 150만 원'}) 공제 시 예상 절세액입니다.`
                : duplicate
                ? '중복 공제 적발 시 덜 낸 세금의 10% 가산세와 1일 0.022% 이자가 부과됩니다.'
                : !ageOk
                ? `2026년 귀속 기준 1966년생(만 60세)까지 기본공제 대상입니다.`
                : '이번 연말정산 기본공제는 어렵지만, 내가 낸 부모님 병원비는 의료비 공제가 가능합니다.'}
            </p>
            {!eligible && ageOk && !duplicate && incomeOk2027 && (
              <div className="notice-chip amber">
                2027년 소득부터는 기준이 소득금액 300만 원(월급 총급여 750만 원)으로 완화되어 다음 연말정산에서는 공제 가능성이 높습니다.
              </div>
            )}
          </div>

          <div className="metrics-grid">
            <div className="metric-box"><div className="metric-label">부모님 나이</div><div className="metric-val">만 {age}세</div></div>
            <div className="metric-box"><div className="metric-label">인적공제액</div><div className="metric-val">{eligible ? `${formatKRW(deduction / 10000)}만 원` : '0원'}</div></div>
            <div className="metric-box"><div className="metric-label">적용 세율</div><div className="metric-val">{RATE_LABELS[bracket]}</div></div>
          </div>

          <div className="formula-box">
            <div className="formula-head">판정 근거 <span>2026년 귀속 기준</span></div>
            <ol className="step-list">
              <li className="step-item"><span className="step-num">1</span><span>나이: {birthYear}년생(만 {age}세) → <strong>{ageOk ? '충족' : '만 60세 미만'}</strong></span></li>
              <li className="step-item"><span className="step-num">2</span><span>{incomeDesc}</span></li>
              <li className="step-item final"><span className="step-num">3</span><span>{eligible ? `공제액 ${formatKRW(deduction)}원 × ${RATE_LABELS[bracket]} = 약 ${formatKRW(saving)}원` : '2026년 귀속 기본공제 대상 아님'}</span></li>
            </ol>
          </div>

          <div className="action-row">
            <button type="button" className="btn btn-primary" onClick={handleCopy}>결과 복사</button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>초기화</button>
          </div>
        </section>
      </div>

      <div className="cross-tools">
        <span className="cross-tools-label">다른 계산기도 바로 확인해 보세요</span>
        <div className="cross-tools-btns">
          <Link className="cross-btn" href="/annual-leave/">연차수당 계산기 →</Link>
          <Link className="cross-btn" href="/youth-2027/">2027 청년 지원금 계산 →</Link>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
