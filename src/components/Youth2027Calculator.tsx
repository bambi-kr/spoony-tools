'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, parseDigits } from '@/lib/format';

type YouthStatus = 'worker' | 'sme_prefer' | 'local_sme' | 'jobseeker';

export default function Youth2027Calculator() {
  const [ageInput, setAgeInput] = useState('27');
  const age = Number(ageInput) || 0;
  const [military, setMilitary] = useState(0);
  const [status, setStatus] = useState<YouthStatus>('worker');
  const [monthlyIncome, setMonthlyIncome] = useState(2500000);
  const [region, setRegion] = useState<'metro' | 'non_metro'>('metro');
  const [paysRent, setPaysRent] = useState(true);
  const [rentAmount, setRentAmount] = useState(500000);
  const [rentMonths, setRentMonths] = useState<24 | 48>(24);
  const [savingMonthly, setSavingMonthly] = useState(500000);
  const [finTax, setFinTax] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const effRentAge = age - Math.min(3, military);
  const effSaveAge = age - Math.min(6, military);

  const rentOk = paysRent && age >= 18 && effRentAge <= 34 && monthlyIncome <= 2740000;
  const rentMoney = rentOk ? Math.min(200000, rentAmount) * rentMonths : 0;
  const rentState: 'eligible' | 'check' | 'none' = !rentOk ? 'none' : age < 30 ? 'check' : 'eligible';

  const cappedSave = Math.min(500000, savingMonthly);
  const saveOk = cappedSave > 0 && age >= 19 && effSaveAge <= 34 && !finTax;
  const saveRate = status === 'local_sme' ? 0.25 : status === 'sme_prefer' ? 0.15 : 0.06;
  const saveMoney = saveOk ? Math.round(cappedSave * 36 * saveRate) : 0;
  const saveState: 'eligible' | 'check' | 'none' = !saveOk ? 'none' : status === 'worker' || status === 'jobseeker' ? 'eligible' : 'check';

  const jobOk = status === 'jobseeker' && age >= 15 && age <= 34;
  const jobMoney = jobOk ? 650000 * 6 : 0;
  const jobState: 'check' | 'none' = jobOk ? 'check' : 'none';

  const cultOk = age >= 19 && age <= 34;
  const cultMoney = cultOk ? (region === 'metro' ? 100000 : 150000) : 0;
  const cultState: 'eligible' | 'none' = cultOk ? 'eligible' : 'none';

  const items = [
    {
      name: '청년월세 지원',
      state: rentState,
      money: rentMoney,
      desc: rentOk
        ? `월 ${formatKRW(Math.min(200000, rentAmount))}원 × ${rentMonths}개월 (2027년 1인 가구 월소득 274만 원 이하 기준 충족).`
        : '무주택 별도 거주 월세·만 18~34세(군 복무 최대 3년)·월소득 274만 원 이하 조건 미충족.',
    },
    {
      name: '청년미래적금 (정부 기여금)',
      state: saveState,
      money: saveMoney,
      desc: saveOk
        ? `3년 본인 납입 ${formatKRW(cappedSave * 36)}원 + 정부 기여금(${Math.round(saveRate * 100)}%) ${formatKRW(saveMoney)}원 · 이자 비과세.`
        : '만 19~34세(군 복무 최대 6년)·금융소득종합과세 제외·월 납입액 1원 이상 조건 확인 필요.',
    },
    {
      name: '청년 첫취업지원제도',
      state: jobState,
      money: jobMoney,
      desc: jobOk
        ? '구직촉진수당 월 65만 원 × 최대 6개월(390만 원). 가구 소득·재산 심사 확인 필요.'
        : '첫 일자리를 찾는 만 15~34세 미취업 청년 대상 제도입니다.',
    },
    {
      name: '청년문화패스',
      state: cultState,
      money: cultMoney,
      desc: cultOk
        ? `만 19~34세 소득 무관 전원 대상 (${region === 'metro' ? '수도권 10만 원' : '비수도권 15만 원'}).`
        : '만 19~34세 청년 대상 제도입니다.',
    },
  ];

  const activeItems = items.filter((i) => i.state !== 'none');
  const totalBenefit = activeItems.reduce((acc, i) => acc + i.money, 0);

  const handleCopy = async () => {
    const lines = [
      '[2027 청년 지원금 간이 진단 결과]',
      `- 조건: 만 ${age}세 · 월소득 ${formatKRW(monthlyIncome)}원 · ${region === 'metro' ? '수도권' : '비수도권'}`,
      ...activeItems.map((i) => `- ${i.name}: 최대 ${formatKRW(i.money)}원`),
      `▶ 예상 정부 지원금 합계: 최대 ${formatKRW(totalBenefit)}원`,
      '※ 2027년 확정 예산 기준 간이 참고용이며 실제 자격은 각 기관 공식 공고를 확인하세요.',
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? '청년 지원금 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const handleReset = () => {
    setAgeInput('27'); setMilitary(0); setStatus('worker'); setMonthlyIncome(2500000);
    setRegion('metro'); setPaysRent(true); setRentAmount(500000); setRentMonths(24);
    setSavingMonthly(500000); setFinTax(false);
    showToast('초기화했습니다.');
  };

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow amber">2027년 확정 예산 기준 · 4대 핵심 제도</div>
        <h1>2027 청년 지원금 자격 &amp; 예상 혜택 계산기</h1>
        <p>나이·월소득·주거·적금 계획을 입력하면 청년월세, 청년미래적금, 첫취업지원제도, 청년문화패스 4가지 예상 혜택을 한눈에 계산합니다.</p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">내 조건 입력 <small>2027년 개편 기준</small></h2>

          <div className="two-col">
            <div className="field">
              <div className="field-label-row"><label htmlFor="yt-age">만 나이</label></div>
              <div className="input-group">
                <input id="yt-age" type="number" min={0} max={99} value={ageInput} onChange={(e) => setAgeInput(e.target.value)} />
                <span className="input-unit">세</span>
              </div>
            </div>
            <div className="field">
              <div className="field-label-row"><label htmlFor="yt-mil">군 복무 기간</label></div>
              <select id="yt-mil" className="select-input" value={military} onChange={(e) => setMilitary(Number(e.target.value))}>
                {[0, 1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>{y === 0 ? '해당 없음' : `${y}년`}</option>)}
              </select>
            </div>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <div className="field-label-row"><label htmlFor="yt-status">현재 상태</label></div>
            <select id="yt-status" className="select-input" value={status} onChange={(e) => setStatus(e.target.value as YouthStatus)}>
              <option value="worker">직장인 (일반형 적금 6%)</option>
              <option value="sme_prefer">우대형 조건 충족 (적금 15%)</option>
              <option value="local_sme">지방 중소기업 재직자 (적금 25%)</option>
              <option value="jobseeker">미취업 · 첫 일자리 구직 중</option>
            </select>
          </div>

          <div className="two-col">
            <div className="field">
              <div className="field-label-row"><label htmlFor="yt-inc">본인 월소득 (세전)</label></div>
              <div className="input-group">
                <input id="yt-inc" type="text" inputMode="numeric" value={formatKRW(monthlyIncome)} onChange={(e) => setMonthlyIncome(parseDigits(e.target.value))} />
                <span className="input-unit">원</span>
              </div>
            </div>
            <div className="field">
              <div className="field-label-row"><label htmlFor="yt-reg">거주 지역</label></div>
              <select id="yt-reg" className="select-input" value={region} onChange={(e) => setRegion(e.target.value as 'metro' | 'non_metro')}>
                <option value="metro">수도권 (10만 원)</option>
                <option value="non_metro">비수도권 (15만 원)</option>
              </select>
            </div>
          </div>

          <label className="check-row">
            <input type="checkbox" checked={paysRent} onChange={(e) => setPaysRent(e.target.checked)} />
            <span>부모님과 따로 사는 무주택 월세 거주자입니다</span>
          </label>

          {paysRent && (
            <div className="two-col" style={{ marginTop: 10 }}>
              <div className="field">
                <div className="field-label-row"><label htmlFor="yt-rent">현재 월세</label></div>
                <div className="input-group">
                  <input id="yt-rent" type="text" inputMode="numeric" value={formatKRW(rentAmount)} onChange={(e) => setRentAmount(parseDigits(e.target.value, 10000000))} />
                  <span className="input-unit">원</span>
                </div>
              </div>
              <div className="field">
                <div className="field-label-row"><label htmlFor="yt-tier">지원 기간</label></div>
                <select id="yt-tier" className="select-input" value={rentMonths} onChange={(e) => setRentMonths(Number(e.target.value) as 24 | 48)}>
                  <option value={24}>일반 (최대 24개월)</option>
                  <option value={48}>차상위 이하 (최대 48개월)</option>
                </select>
              </div>
            </div>
          )}

          <div className="field" style={{ marginTop: 14 }}>
            <div className="field-label-row">
              <label htmlFor="yt-save">청년미래적금 월 납입 예정액</label>
              <span className="field-hint">월 최대 50만 × 36개월</span>
            </div>
            <div className="input-group">
              <input id="yt-save" type="text" inputMode="numeric" value={formatKRW(savingMonthly)} onChange={(e) => setSavingMonthly(parseDigits(e.target.value, 500000))} />
              <span className="input-unit">원</span>
            </div>
            <label className="check-row">
              <input type="checkbox" checked={finTax} onChange={(e) => setFinTax(e.target.checked)} />
              <span>최근 3년 내 금융소득종합과세 대상이었습니다</span>
            </label>
          </div>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">
            예상 정부 지원 혜택
            <span className={`result-badge ${activeItems.length > 0 ? 'ok' : 'no'}`}>{activeItems.length}개 제도 해당</span>
          </div>

          <div className="result-hero">
            <div className="result-label">예상 정부 지원금 합계 (최대치 기준)</div>
            <div className={`result-amount ${totalBenefit > 0 ? 'ok' : 'no'}`}>{formatKRW(totalBenefit)}원</div>
          </div>

          <div className="benefit-list">
            {items.map((item) => (
              <div key={item.name} className={`benefit-item ${item.state}`}>
                <div className="benefit-top">
                  <span className="benefit-name">
                    {item.name}{' '}
                    <span className={`result-badge ${item.state === 'eligible' ? 'ok' : item.state === 'check' ? 'warn' : 'no'}`}>
                      {item.state === 'eligible' ? '가능 유력' : item.state === 'check' ? '세부 확인' : '해당 없음'}
                    </span>
                  </span>
                  <span className="benefit-money">{item.money > 0 ? `${formatKRW(item.money)}원` : '0원'}</span>
                </div>
                <p className="benefit-desc">{item.desc}</p>
              </div>
            ))}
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
          <Link className="cross-btn" href="/tax-dependent/">연말정산 부양가족 체크 →</Link>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
