export interface SalaryInput {
  grossMonthly: number;
  nonTaxable: number;
  dependents: number;
  children8to20: number;
  withholdPct: 80 | 100 | 120;
  empRate: 0.009 | 0.01;
}

export interface SalaryResult {
  grossMonthly: number;
  nonTaxable: number;
  taxableMonthly: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  incomeTax: number;
  localIncomeTax: number;
  totalDeduction: number;
  netMonthly: number;
  deductionRate: number;
  diffFrom2026: number;
}

function floor10(val: number): number {
  return Math.floor((val + 1e-9) / 10) * 10;
}

export function calcSalary2027(input: SalaryInput): SalaryResult {
  const gross = Math.max(0, Math.round(input.grossMonthly));
  const nonTaxable = Math.max(0, Math.min(gross, Math.round(input.nonTaxable)));
  const taxable = Math.max(0, gross - nonTaxable);
  const dependents = Math.max(1, Math.min(11, Math.round(input.dependents)));
  const children = Math.max(0, Math.min(dependents - 1, Math.round(input.children8to20)));

  const npBase = taxable > 0 ? Math.min(6_370_000, Math.max(400_000, Math.floor(taxable / 1000) * 1000)) : 0;
  const nationalPension = floor10(npBase * 0.05);
  const healthInsurance = floor10(taxable * 0.03595);
  const longTermCare = floor10(healthInsurance * (0.9994 / 7.19));
  const employmentInsurance = floor10(taxable * input.empRate);

  let incomeTax = 0;
  if (taxable >= 1_060_000) {
    let step = 0;
    if (taxable < 1_500_000) step = 5_000;
    else if (taxable < 3_000_000) step = 10_000;
    else if (taxable < 10_000_000) step = 20_000;

    const baseM = step > 0 ? Math.floor(taxable / step) * step + step / 2 : taxable;
    const annual = baseM * 12;

    let earnedDed = 0;
    if (annual <= 5_000_000) earnedDed = annual * 0.7;
    else if (annual <= 15_000_000) earnedDed = 3_500_000 + (annual - 5_000_000) * 0.4;
    else if (annual <= 45_000_000) earnedDed = 7_500_000 + (annual - 15_000_000) * 0.15;
    else if (annual <= 100_000_000) earnedDed = 12_000_000 + (annual - 45_000_000) * 0.05;
    else earnedDed = Math.min(20_000_000, 14_750_000 + (annual - 100_000_000) * 0.02);

    const earnedIncome = annual - earnedDed;
    const personalDed = dependents * 1_500_000;
    const pensionDed = Math.min(4_490_000, Math.max(290_000, baseM)) * 0.045 * 12;

    let specialDed = 0;
    if (dependents === 1) {
      if (annual <= 30_000_000) specialDed = 3_100_000 + annual * 0.04;
      else if (annual <= 45_000_000) specialDed = 3_100_000 + annual * 0.04 - (annual - 30_000_000) * 0.05;
      else if (annual <= 70_000_000) specialDed = 3_100_000 + annual * 0.015;
      else specialDed = 3_100_000 + annual * 0.005;
    } else if (dependents === 2) {
      if (annual <= 30_000_000) specialDed = 3_600_000 + annual * 0.04;
      else if (annual <= 45_000_000) specialDed = 3_600_000 + annual * 0.04 - (annual - 30_000_000) * 0.05;
      else if (annual <= 70_000_000) specialDed = 3_600_000 + annual * 0.02;
      else specialDed = 3_600_000 + annual * 0.01;
    } else {
      if (annual <= 30_000_000) specialDed = 5_000_000 + annual * 0.07;
      else if (annual <= 45_000_000) specialDed = 5_000_000 + annual * 0.07 - (annual - 30_000_000) * 0.05;
      else if (annual <= 70_000_000) specialDed = 5_000_000 + annual * 0.05;
      else specialDed = 5_000_000 + annual * 0.03;
      if (annual > 40_000_000) specialDed += (annual - 40_000_000) * 0.04;
    }

    const taxBase = Math.max(0, earnedIncome - personalDed - pensionDed - specialDed);

    let calcTax = 0;
    if (taxBase <= 14_000_000) calcTax = taxBase * 0.06;
    else if (taxBase <= 50_000_000) calcTax = 840_000 + (taxBase - 14_000_000) * 0.15;
    else if (taxBase <= 88_000_000) calcTax = 6_240_000 + (taxBase - 50_000_000) * 0.24;
    else if (taxBase <= 150_000_000) calcTax = 15_360_000 + (taxBase - 88_000_000) * 0.35;
    else if (taxBase <= 300_000_000) calcTax = 37_060_000 + (taxBase - 150_000_000) * 0.38;
    else if (taxBase <= 500_000_000) calcTax = 94_060_000 + (taxBase - 300_000_000) * 0.4;
    else if (taxBase <= 1_000_000_000) calcTax = 174_060_000 + (taxBase - 500_000_000) * 0.42;
    else calcTax = 384_060_000 + (taxBase - 1_000_000_000) * 0.45;

    let taxCredit = calcTax <= 500_000 ? calcTax * 0.55 : 275_000 + (calcTax - 500_000) * 0.3;
    let creditLimit = 200_000;
    if (annual <= 33_000_000) creditLimit = 740_000;
    else if (annual <= 55_000_000) creditLimit = 660_000;
    else if (annual <= 70_000_000) creditLimit = 630_000;
    else if (annual <= 120_000_000) creditLimit = 500_000;
    taxCredit = Math.min(taxCredit, creditLimit);

    let rawMonthly = floor10(Math.max(0, (calcTax - taxCredit) / 12));
    const childCredit =
      children <= 0
        ? 0
        : children === 1
          ? 20_830
          : children === 2
            ? 45_830
            : 45_830 + (children - 2) * 33_330;
    rawMonthly = Math.max(0, rawMonthly - childCredit);
    incomeTax = floor10(rawMonthly * (input.withholdPct / 100));
  }

  const localIncomeTax = floor10(incomeTax * 0.1);
  const totalDeduction =
    nationalPension + healthInsurance + longTermCare + employmentInsurance + incomeTax + localIncomeTax;
  const netMonthly = Math.max(0, gross - totalDeduction);
  const deductionRate = gross > 0 ? (totalDeduction / gross) * 100 : 0;

  const np2026 = floor10(npBase * 0.0475);
  const ltc2026 = floor10(healthInsurance * (0.9448 / 7.19));
  const diffFrom2026 = (np2026 + ltc2026) - (nationalPension + longTermCare);

  return {
    grossMonthly: gross,
    nonTaxable,
    taxableMonthly: taxable,
    nationalPension,
    healthInsurance,
    longTermCare,
    employmentInsurance,
    incomeTax,
    localIncomeTax,
    totalDeduction,
    netMonthly,
    deductionRate,
    diffFrom2026,
  };
}

export function findGrossForTargetNet(
  targetNet: number,
  options: Omit<SalaryInput, 'grossMonthly'>
): SalaryResult {
  const safeTarget = Math.max(0, Math.round(targetNet));
  if (safeTarget === 0) {
    return calcSalary2027({ ...options, grossMonthly: 0 });
  }
  let lo = Math.floor(safeTarget / 10_000);
  let hi = Math.ceil((safeTarget * 2.1) / 10_000) + 50;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const res = calcSalary2027({ ...options, grossMonthly: mid * 10_000 });
    if (res.netMonthly >= safeTarget) hi = mid;
    else lo = mid + 1;
  }
  return calcSalary2027({ ...options, grossMonthly: lo * 10_000 });
}
