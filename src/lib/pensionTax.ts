export interface PensionTaxInput {
  over5500: boolean; // true: 총급여 5,500만 원 초과(13.2%), false: 5,500만 원 이하(16.5%)
  pensionSaving: number; // 연금저축 연간 납입액
  irp: number; // IRP 연간 납입액
  isaTransfer: number; // 만기 ISA 연금계좌 전환액 (60일 이내)
  useDeterminedTaxCap: boolean; // 결정세액 한도 반영 여부
  determinedTax: number; // 작년/예상 결정세액(소득세)
}

export interface PensionTaxResult {
  baseRate: number; // 0.15 or 0.12
  totalRate: number; // 0.165 or 0.132
  pensionEligible: number; // 연금저축 공제 인정액 (최대 600만)
  irpEligible: number; // IRP 공제 인정액
  combinedEligible: number; // 연금저축+IRP 합산 공제 인정액 (최대 900만)
  isaEligible: number; // ISA 전환 추가 공제 인정액 (10%, 최대 300만)
  totalEligible: number; // 총 세액공제 대상액 (최대 1,200만)
  nonEligibleOverflow: number; // 한도 초과 납입액 (비공제 원금)
  remainingRoom: number; // 기본 900만 한도 중 남은 여유
  remainingPensionRoom: number; // 연금저축 600만 한도 중 남은 여유
  rawIncomeCredit: number; // 소득세 공제액 (한도 전)
  rawLocalCredit: number; // 지방소득세 공제액 (한도 전)
  rawTotalCredit: number; // 합계 예상 환급액 (한도 전)
  neededDeterminedTax: number; // 전액 공제받기 위해 필요한 최소 결정세액(소득세)
  actualIncomeCredit: number; // 결정세액 반영 실제 소득세 공제액
  actualLocalCredit: number; // 결정세액 반영 실제 지방소득세 공제액
  actualTotalCredit: number; // 결정세액 반영 실제 예상 환급액
  cappedByTax: boolean; // 결정세액 부족으로 일부 공제 불가 여부
  optimalDepositCap: number | null; // 결정세액 기준 최대 효율 납입액
  cancelTaxOnPrincipal: number; // 공제받은 원금 중도 해지 시 기타소득세(16.5%)
  cancelNetLoss: number; // 중도 해지 시 원금 기준 순손실
}

export function calculatePensionTax(input: PensionTaxInput): PensionTaxResult {
  const baseRate = input.over5500 ? 0.12 : 0.15;
  const totalRate = input.over5500 ? 0.132 : 0.165;

  const ps = Math.max(0, input.pensionSaving);
  const irp = Math.max(0, input.irp);
  const isa = Math.max(0, input.isaTransfer);

  const pensionEligible = Math.min(ps, 6_000_000);
  const combinedEligible = Math.min(pensionEligible + irp, 9_000_000);
  const irpEligible = Math.max(0, combinedEligible - pensionEligible);
  const isaEligible = Math.min(Math.round(isa * 0.1), 3_000_000);
  const totalEligible = combinedEligible + isaEligible;

  const nonEligibleOverflow = Math.max(0, ps + irp - combinedEligible);
  const remainingRoom = Math.max(0, 9_000_000 - combinedEligible);
  const remainingPensionRoom = Math.max(0, 6_000_000 - pensionEligible);

  const rawIncomeCredit = Math.round(totalEligible * baseRate);
  const rawLocalCredit = Math.round(rawIncomeCredit * 0.1);
  const rawTotalCredit = rawIncomeCredit + rawLocalCredit;
  const neededDeterminedTax = rawIncomeCredit;

  let actualIncomeCredit = rawIncomeCredit;
  let actualLocalCredit = rawLocalCredit;
  let actualTotalCredit = rawTotalCredit;
  let cappedByTax = false;
  let optimalDepositCap: number | null = null;

  if (input.useDeterminedTaxCap) {
    const cap = Math.max(0, input.determinedTax);
    actualIncomeCredit = Math.min(rawIncomeCredit, cap);
    actualLocalCredit = Math.round(actualIncomeCredit * 0.1);
    actualTotalCredit = actualIncomeCredit + actualLocalCredit;
    cappedByTax = rawIncomeCredit > cap;
    optimalDepositCap = Math.min(12_000_000, Math.round(cap / baseRate));
  }

  // 공제받은 금액을 중도 해지하면 기타소득세 16.5% 부과
  const effectiveDeductedPrincipal =
    input.useDeterminedTaxCap && cappedByTax
      ? Math.min(totalEligible, Math.round(actualIncomeCredit / baseRate))
      : totalEligible;
  const cancelTaxOnPrincipal = Math.round(effectiveDeductedPrincipal * 0.165);
  const cancelNetLoss = Math.max(0, cancelTaxOnPrincipal - actualTotalCredit);

  return {
    baseRate,
    totalRate,
    pensionEligible,
    irpEligible,
    combinedEligible,
    isaEligible,
    totalEligible,
    nonEligibleOverflow,
    remainingRoom,
    remainingPensionRoom,
    rawIncomeCredit,
    rawLocalCredit,
    rawTotalCredit,
    neededDeterminedTax,
    actualIncomeCredit,
    actualLocalCredit,
    actualTotalCredit,
    cappedByTax,
    optimalDepositCap,
    cancelTaxOnPrincipal,
    cancelNetLoss,
  };
}
