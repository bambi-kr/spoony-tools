'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyToClipboard, formatKRW, parseDigits } from '@/lib/format';
import { calculatePensionTax } from '@/lib/pensionTax';

export default function PensionTaxCalculator() {
  const [over5500, setOver5500] = useState(false);
  const [pensionSaving, setPensionSaving] = useState(6_000_000);
  const [irp, setIrp] = useState(3_000_000);
  const [isaTransfer, setIsaTransfer] = useState(0);
  const [useDeterminedTaxCap, setUseDeterminedTaxCap] = useState(false);
  const [determinedTax, setDeterminedTax] = useState(300_000);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const res = calculatePensionTax({
    over5500,
    pensionSaving,
    irp,
    isaTransfer,
    useDeterminedTaxCap,
    determinedTax,
  });

  const applyPreset = (p: 'full_low' | 'full_high' | 'monthly_10' | 'tax_cap_30') => {
    setIsaTransfer(0);
    if (p === 'full_low') {
      setOver5500(false);
      setPensionSaving(6_000_000);
      setIrp(3_000_000);
      setUseDeterminedTaxCap(false);
    } else if (p === 'full_high') {
      setOver5500(true);
      setPensionSaving(6_000_000);
      setIrp(3_000_000);
      setUseDeterminedTaxCap(false);
    } else if (p === 'monthly_10') {
      setOver5500(false);
      setPensionSaving(1_200_000);
      setIrp(0);
      setUseDeterminedTaxCap(false);
    } else if (p === 'tax_cap_30') {
      setOver5500(false);
      setPensionSaving(3_000_000);
      setIrp(0);
      setUseDeterminedTaxCap(true);
      setDeterminedTax(300_000);
    }
    showToast('예시 조건을 불러왔습니다.');
  };

  const handleReset = () => {
    setOver5500(false);
    setPensionSaving(6_000_000);
    setIrp(3_000_000);
    setIsaTransfer(0);
    setUseDeterminedTaxCap(false);
    setDeterminedTax(300_000);
    showToast('기본값(총급여 5,500만 이하 · 900만 원)으로 초기화했습니다.');
  };

  const handleCopy = async () => {
    const lines = [
      '[연금저축·IRP 세액공제 계산 결과]',
      `- 소득 구간: ${over5500 ? '총급여 5,500만 원 초과 (13.2%)' : '총급여 5,500만 원 이하 (16.5%)'}`,
      `- 납입액: 연금저축 ${formatKRW(pensionSaving)}원 + IRP ${formatKRW(irp)}원${isaTransfer > 0 ? ` + ISA 전환 ${formatKRW(isaTransfer)}원` : ''}`,
      `- 세액공제 인정액: ${formatKRW(res.totalEligible)}원`,
      `▶ 예상 환급액(지방세 포함): ${formatKRW(res.actualTotalCredit)}원 (소득세 ${formatKRW(res.actualIncomeCredit)}원 + 지방소득세 ${formatKRW(res.actualLocalCredit)}원)`,
      `- 전액 공제에 필요한 결정세액(소득세): ${formatKRW(res.neededDeterminedTax)}원`,
      res.cappedByTax && res.optimalDepositCap !== null
        ? `- 결정세액 기준 최대 효율 납입액: 약 ${formatKRW(res.optimalDepositCap)}원`
        : '',
      '※ 간이 참고용이며 실제 환급액은 연말정산 결정세액 및 세법 기준에 따라 달라질 수 있습니다.',
    ].filter(Boolean);
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? '계산 결과를 복사했습니다.' : '복사에 실패했습니다.');
  };

  const compareAmounts = [1_200_000, 3_000_000, 6_000_000, 9_000_000];

  return (
    <>
      <div className="tool-hero">
        <div className="eyebrow blue">소득세법 제59조의3 · 연말정산</div>
        <h1>연금저축·IRP 세액공제 계산기</h1>
        <p>
          총급여 구간(16.5% · 13.2%)과 연금저축·IRP·ISA 만기 전환 납입액을 입력하면 예상 환급액, 전액 공제에 필요한
          결정세액, 중도 해지 시 추징 세금까지 한 번에 확인합니다.
        </p>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">
            소득·납입액 입력 <small>입력 즉시 자동 계산</small>
          </h2>

          <div className="preset-row">
            <button type="button" className="preset-chip" onClick={() => applyPreset('full_low')}>
              5,500만 이하 · 900만 풀납입
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('full_high')}>
              5,500만 초과 · 900만 풀납입
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('monthly_10')}>
              월 10만 (연 120만)
            </button>
            <button type="button" className="preset-chip" onClick={() => applyPreset('tax_cap_30')}>
              결정세액 30만 맞춤
            </button>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label>총급여 구간 (종합소득금액 기준)</label>
              <span className="field-hint">지방소득세 포함 공제율</span>
            </div>
            <div className="mode-switch">
              <button
                type="button"
                className={`mode-btn ${!over5500 ? 'active' : ''}`}
                onClick={() => setOver5500(false)}
              >
                5,500만 원 이하 (16.5%)
              </button>
              <button
                type="button"
                className={`mode-btn ${over5500 ? 'active' : ''}`}
                onClick={() => setOver5500(true)}
              >
                5,500만 원 초과 (13.2%)
              </button>
            </div>
            <p className="field-note">
              사업·프리랜서 등 종합소득자는 종합소득금액 4,500만 원 이하(16.5%) / 초과(13.2%) 기준을 선택하세요.
            </p>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="pt-ps">연금저축 연간 납입액</label>
              <span className="field-hint">최대 600만 원 공제</span>
            </div>
            <div className="input-group">
              <input
                id="pt-ps"
                type="text"
                inputMode="numeric"
                value={formatKRW(pensionSaving)}
                onChange={(e) => setPensionSaving(parseDigits(e.target.value, 18_000_000))}
              />
              <span className="input-unit">원</span>
            </div>
            <div className="quick-adds">
              <button type="button" className="mini-btn" onClick={() => setPensionSaving(1_200_000)}>
                120만
              </button>
              <button type="button" className="mini-btn" onClick={() => setPensionSaving(3_000_000)}>
                300만
              </button>
              <button type="button" className="mini-btn" onClick={() => setPensionSaving(6_000_000)}>
                600만(최대)
              </button>
            </div>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="pt-irp">IRP 연간 납입액</label>
              <span className="field-hint">연금저축 합산 900만 한도</span>
            </div>
            <div className="input-group">
              <input
                id="pt-irp"
                type="text"
                inputMode="numeric"
                value={formatKRW(irp)}
                onChange={(e) => setIrp(parseDigits(e.target.value, 18_000_000))}
              />
              <span className="input-unit">원</span>
            </div>
            <div className="quick-adds">
              <button type="button" className="mini-btn" onClick={() => setIrp(0)}>
                0원
              </button>
              <button type="button" className="mini-btn" onClick={() => setIrp(3_000_000)}>
                300만
              </button>
              <button type="button" className="mini-btn" onClick={() => setIrp(9_000_000)}>
                900만
              </button>
            </div>
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="pt-isa">만기 ISA 연금계좌 전환액 (선택)</label>
              <span className="field-hint">전환액 10% · 최대 300만 추가</span>
            </div>
            <div className="input-group">
              <input
                id="pt-isa"
                type="text"
                inputMode="numeric"
                value={formatKRW(isaTransfer)}
                onChange={(e) => setIsaTransfer(parseDigits(e.target.value, 100_000_000))}
              />
              <span className="input-unit">원</span>
            </div>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <div className="field-label-row">
              <label>결정세액 한도 반영 (선택)</label>
              <span className="field-hint">작년 원천징수영수증 참고</span>
            </div>
            <div className="mode-switch">
              <button
                type="button"
                className={`mode-btn ${!useDeterminedTaxCap ? 'active' : ''}`}
                onClick={() => setUseDeterminedTaxCap(false)}
              >
                전액 공제 가정
              </button>
              <button
                type="button"
                className={`mode-btn ${useDeterminedTaxCap ? 'active' : ''}`}
                onClick={() => setUseDeterminedTaxCap(true)}
              >
                내 결정세액 직접 입력
              </button>
            </div>

            {useDeterminedTaxCap && (
              <div style={{ marginTop: 10 }}>
                <div className="input-group">
                  <input
                    id="pt-det"
                    type="text"
                    inputMode="numeric"
                    value={formatKRW(determinedTax)}
                    onChange={(e) => setDeterminedTax(parseDigits(e.target.value, 50_000_000))}
                  />
                  <span className="input-unit">원</span>
                </div>
                <p className="field-note">
                  원천징수영수증 1쪽 하단 &apos;결정세액(소득세)&apos; 금액을 넣으면 낭비 없는 최대 납입액을 계산합니다.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="card result-card result-column" aria-live="polite">
          <div className="card-title">
            계산 결과{' '}
            <span className="result-badge blue">{over5500 ? '공제율 13.2%' : '공제율 16.5%'}</span>
          </div>

          <div className="result-hero">
            <div className="result-label">예상 연말정산 환급액 (지방소득세 포함)</div>
            <div className="result-amount">{formatKRW(res.actualTotalCredit)}원</div>
            <p className="result-sub">
              소득세 {formatKRW(res.actualIncomeCredit)}원 + 지방소득세 {formatKRW(res.actualLocalCredit)}원 · 공제 대상{' '}
              {formatKRW(res.totalEligible)}원
            </p>

            {res.cappedByTax && res.optimalDepositCap !== null && (
              <div className="notice-chip amber">
                입력한 결정세액({formatKRW(determinedTax)}원) 기준 최대 효율 납입액은 약{' '}
                <strong>{formatKRW(res.optimalDepositCap)}원</strong>입니다. 그 이상은 올해 추가 환급이 없습니다.
              </div>
            )}

            {res.nonEligibleOverflow > 0 && (
              <div className="notice-chip amber">
                공제 한도를 초과한 <strong>{formatKRW(res.nonEligibleOverflow)}원</strong>은 올해 공제되지 않지만, 추후
                세금 없이 인출하거나 이월 공제(전환특례 신청)할 수 있습니다.
              </div>
            )}
          </div>

          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">공제 인정액</div>
              <div className="metric-val">{formatKRW(res.totalEligible)}원</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">필요 결정세액(소득세)</div>
              <div className="metric-val">{formatKRW(res.neededDeterminedTax)}원</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">900만 한도 잔여</div>
              <div className="metric-val">{formatKRW(res.remainingRoom)}원</div>
            </div>
          </div>

          <div className="formula-box">
            <div className="formula-head">
              계좌별 공제 적용 내역 <span>연금저축 600만 + IRP 합산 900만</span>
            </div>
            <ol className="step-list">
              <li className="step-item">
                <span className="step-num">1</span>
                <span>
                  연금저축 인정액 <strong>{formatKRW(res.pensionEligible)}원</strong> + IRP 인정액{' '}
                  <strong>{formatKRW(res.irpEligible)}원</strong>
                  {res.isaEligible > 0 ? ` + ISA 전환 추가 ${formatKRW(res.isaEligible)}원` : ''}
                </span>
              </li>
              <li className="step-item">
                <span className="step-num">2</span>
                <span>
                  총 공제 대상 {formatKRW(res.totalEligible)}원 × {over5500 ? '13.2%' : '16.5%'} = 기본 예상{' '}
                  <strong>{formatKRW(res.rawTotalCredit)}원</strong>
                </span>
              </li>
              <li className="step-item final">
                <span className="step-num">3</span>
                <span>
                  {res.cappedByTax
                    ? `결정세액(${formatKRW(determinedTax)}원) 한도 적용 → 실제 환급 `
                    : '전액 공제 시 최종 예상 환급 '}
                  <strong>{formatKRW(res.actualTotalCredit)}원</strong>
                </span>
              </li>
            </ol>
          </div>

          {res.totalEligible > 0 && (
            <div className="formula-box" style={{ marginTop: 12 }}>
              <div className="formula-head">
                중도 해지 시 주의 <span>기타소득세 16.5% 부과</span>
              </div>
              <p className="field-note" style={{ marginTop: 4 }}>
                세액공제를 받은 뒤 55세 전에 중도 해지하면 공제받은 원금과 수익에 <strong>16.5%</strong> 세금이
                붙습니다. 현재 기준 원금만 따져도 약 <strong>{formatKRW(res.cancelTaxOnPrincipal)}원</strong>이 추징되며,
                {res.cancelNetLoss > 0
                  ? ` 돌려받은 세금보다 약 ${formatKRW(res.cancelNetLoss)}원을 더 토해내는 손실이 발생합니다.`
                  : ' 그동안 돌려받은 세금을 그대로 반납(운용 수익분 포함 16.5% 과세)하게 됩니다.'}
              </p>
            </div>
          )}

          <div className="compare-wrap">
            <p className="compare-title">납입액별 예상 환급액 &amp; 필요 결정세액 비교</p>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>연간 납입액</th>
                  <th>5,500만 이하 (16.5%)</th>
                  <th>5,500만 초과 (13.2%)</th>
                  <th>필요 결정세액(16.5% 기준)</th>
                </tr>
              </thead>
              <tbody>
                {compareAmounts.map((amt) => (
                  <tr key={amt} className={amt === res.combinedEligible ? 'is-current' : ''}>
                    <td>
                      {formatKRW(amt)}원{amt === res.combinedEligible ? ' (현재)' : ''}
                    </td>
                    <td>{formatKRW(amt * 0.165)}원</td>
                    <td>{formatKRW(amt * 0.132)}원</td>
                    <td>{formatKRW(amt * 0.15)}원</td>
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
        </section>
      </div>

      <div className="guide-section">
        <details className="guide-card" open>
          <summary>
            <span>연금저축부터 채워야 하는 이유 (연금저축 vs IRP)</span>
            <span>▼</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>유연성 차이:</strong> 연금저축펀드는 급전이 필요할 때 일부 금액만 꺼낼 수 있지만, IRP는 법정
                사유(무주택 주택 구입 등)가 아니면 계좌 전체를 해지해야 합니다.
              </li>
              <li>
                <strong>추천 순서:</strong> 연금저축에 <strong>600만 원</strong>을 먼저 채우고, 추가 여력이 있을 때{' '}
                <strong>IRP에 300만 원</strong>을 넣는 순서가 가장 무난합니다.
              </li>
              <li>
                <strong>연말 입금 마감:</strong> 12월 31일에도 금융사별로 IRP 입금 마감 시각(보통 오후 4시 전후)이 다를 수
                있으므로 <strong>12월 30일까지</strong> 납입하고 앱에서 납입 처리를 확인하는 것이 안전합니다.
              </li>
            </ul>
          </div>
        </details>

        <details className="guide-card">
          <summary>
            <span>자주 묻는 질문 (상품 매수 · 회사 퇴직연금 · ISA 전환)</span>
            <span>▼</span>
          </summary>
          <div className="guide-body">
            <ul>
              <li>
                <strong>현금만 넣어둬도 공제되나요?</strong> 네, 세액공제는 납입 금액 기준이므로 올해 안에 ETF나 펀드를
                매수하지 않고 계좌에 입금만 완료해도 공제 대상이 됩니다.
              </li>
              <li>
                <strong>회사가 넣어 주는 퇴직연금도 포함되나요?</strong> 아니요. 본인이 직접 IRP·연금저축에 추가 납입한
                금액만 세액공제 대상입니다.
              </li>
              <li>
                <strong>안내:</strong> 이 계산기는 현행 소득세법 기준 간이 참고용이며, 실제 환급액은 다른 공제 항목 및
                최종 결정세액에 따라 달라질 수 있습니다.
              </li>
            </ul>
          </div>
        </details>
      </div>

      <div className="cross-tools">
        <span className="cross-tools-label">다른 계산기도 바로 확인해 보세요</span>
        <div className="cross-tools-btns">
          <Link className="cross-btn" href="/tax-dependent/">
            부양가족 공제 체크 →
          </Link>
          <Link className="cross-btn" href="/salary-2027/">
            2027 월급 실수령액 →
          </Link>
          <Link className="cross-btn" href="/severance/">
            퇴직금 계산기 →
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
