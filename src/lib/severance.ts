export interface SeveranceInput {
  startDate: string;
  endDate: string;
  threeMonthWage: number;
  annualBonus: number;
  annualLeavePay: number;
  monthlyOrdinaryWage: number;
}

export interface SeveranceTaxResult {
  serviceYears: number;
  serviceDeduction: number;
  convertedSalary: number;
  convertedDeduction: number;
  taxBase: number;
  incomeTax: number;
  localTax: number;
  totalTax: number;
  netAmount: number;
}

export interface SeveranceResult {
  validDates: boolean;
  eligible: boolean;
  workingDays: number;
  serviceYears: number;
  last3MonthsDays: number;
  bonusPortion: number;
  leavePortion: number;
  threeMonthTotal: number;
  avgDailyWage: number;
  severanceAvg: number;
  taxAvg: SeveranceTaxResult;
  ordinaryDailyWage: number;
  severanceOrdinary: number;
  taxOrdinary: SeveranceTaxResult;
  ordinaryHigher: boolean;
  ordinaryDiff: number;
  irpRequired: boolean;
  lateInterest30Days: number;
}

function parseISODate(str: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

export function calcWorkingDays(startStr: string, endStr: string): number {
  const s = parseISODate(startStr);
  const e = parseISODate(endStr);
  if (!s || !e || e.getTime() < s.getTime()) return 0;
  return Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1;
}

export function calcLast3MonthsDays(endStr: string): number {
  const e = parseISODate(endStr);
  if (!e) return 92;
  const MS_PER_DAY = 86_400_000;
  const retireDate = new Date(e.getTime() + MS_PER_DAY);
  const ry = retireDate.getUTCFullYear();
  const rm = retireDate.getUTCMonth();
  const rd = retireDate.getUTCDate();
  const startOf3Months = new Date(Date.UTC(ry, rm - 3, 1));
  const lastDay = new Date(
    Date.UTC(startOf3Months.getUTCFullYear(), startOf3Months.getUTCMonth() + 1, 0)
  ).getUTCDate();
  const clampedDay = Math.min(rd, lastDay);
  const threeMonthsAgo = new Date(
    Date.UTC(startOf3Months.getUTCFullYear(), startOf3Months.getUTCMonth(), clampedDay)
  );
  const days = Math.round((retireDate.getTime() - threeMonthsAgo.getTime()) / MS_PER_DAY);
  return Math.max(89, Math.min(92, days));
}

export function calculateSeveranceTax(
  severanceGross: number,
  serviceYears: number
): SeveranceTaxResult {
  const years = Math.max(1, Math.ceil(serviceYears));
  if (severanceGross <= 0) {
    return {
      serviceYears: years,
      serviceDeduction: 0,
      convertedSalary: 0,
      convertedDeduction: 0,
      taxBase: 0,
      incomeTax: 0,
      localTax: 0,
      totalTax: 0,
      netAmount: 0,
    };
  }

  let serviceDeduction = 0;
  if (years <= 5) {
    serviceDeduction = 1_000_000 * years;
  } else if (years <= 10) {
    serviceDeduction = 5_000_000 + 2_000_000 * (years - 5);
  } else if (years <= 20) {
    serviceDeduction = 15_000_000 + 2_500_000 * (years - 10);
  } else {
    serviceDeduction = 40_000_000 + 3_000_000 * (years - 20);
  }

  const convertedSalary = Math.max(0, ((severanceGross - serviceDeduction) * 12) / years);

  let convertedDeduction = 0;
  if (convertedSalary <= 8_000_000) {
    convertedDeduction = convertedSalary;
  } else if (convertedSalary <= 70_000_000) {
    convertedDeduction = 8_000_000 + (convertedSalary - 8_000_000) * 0.6;
  } else if (convertedSalary <= 100_000_000) {
    convertedDeduction = 45_200_000 + (convertedSalary - 70_000_000) * 0.55;
  } else if (convertedSalary <= 300_000_000) {
    convertedDeduction = 61_700_000 + (convertedSalary - 100_000_000) * 0.45;
  } else {
    convertedDeduction = 151_700_000 + (convertedSalary - 300_000_000) * 0.35;
  }

  const taxBase = Math.max(0, convertedSalary - convertedDeduction);

  let convertedTax = 0;
  if (taxBase <= 14_000_000) {
    convertedTax = taxBase * 0.06;
  } else if (taxBase <= 50_000_000) {
    convertedTax = taxBase * 0.15 - 1_260_000;
  } else if (taxBase <= 88_000_000) {
    convertedTax = taxBase * 0.24 - 5_760_000;
  } else if (taxBase <= 150_000_000) {
    convertedTax = taxBase * 0.35 - 15_440_000;
  } else if (taxBase <= 300_000_000) {
    convertedTax = taxBase * 0.38 - 19_940_000;
  } else if (taxBase <= 500_000_000) {
    convertedTax = taxBase * 0.4 - 25_940_000;
  } else if (taxBase <= 1_000_000_000) {
    convertedTax = taxBase * 0.42 - 35_940_000;
  } else {
    convertedTax = taxBase * 0.45 - 65_940_000;
  }

  const incomeTax = Math.max(0, Math.floor((convertedTax * years) / 12 / 10) * 10);
  const localTax = Math.max(0, Math.floor((incomeTax * 0.1) / 10) * 10);
  const totalTax = incomeTax + localTax;

  return {
    serviceYears: years,
    serviceDeduction,
    convertedSalary: Math.round(convertedSalary),
    convertedDeduction: Math.round(convertedDeduction),
    taxBase: Math.round(taxBase),
    incomeTax,
    localTax,
    totalTax,
    netAmount: Math.max(0, Math.round(severanceGross) - totalTax),
  };
}

export function calculateSeverance(input: SeveranceInput): SeveranceResult {
  const workingDays = calcWorkingDays(input.startDate, input.endDate);
  const validDates = workingDays > 0;
  const eligible = workingDays >= 365;
  const serviceYears = workingDays > 0 ? Math.ceil(workingDays / 365) : 0;
  const last3MonthsDays = calcLast3MonthsDays(input.endDate);

  const bonusPortion = Math.max(0, input.annualBonus) * (3 / 12);
  const leavePortion = Math.max(0, input.annualLeavePay) * (3 / 12);
  const threeMonthTotal = Math.max(0, input.threeMonthWage) + bonusPortion + leavePortion;

  const avgDailyWage = last3MonthsDays > 0 ? threeMonthTotal / last3MonthsDays : 0;
  const severanceAvg = validDates ? Math.round((avgDailyWage * 30 * workingDays) / 365) : 0;

  const ordinaryDailyWage =
    input.monthlyOrdinaryWage > 0 ? (input.monthlyOrdinaryWage / 209) * 8 : 0;
  const severanceOrdinary = validDates
    ? Math.round((ordinaryDailyWage * 30 * workingDays) / 365)
    : 0;

  const taxAvg = calculateSeveranceTax(severanceAvg, Math.max(1, serviceYears));
  const taxOrdinary = calculateSeveranceTax(severanceOrdinary, Math.max(1, serviceYears));

  return {
    validDates,
    eligible,
    workingDays,
    serviceYears,
    last3MonthsDays,
    bonusPortion,
    leavePortion,
    threeMonthTotal,
    avgDailyWage,
    severanceAvg,
    taxAvg,
    ordinaryDailyWage,
    severanceOrdinary,
    taxOrdinary,
    ordinaryHigher: severanceOrdinary > severanceAvg,
    ordinaryDiff: Math.max(0, severanceOrdinary - severanceAvg),
    irpRequired: severanceAvg > 3_000_000,
    lateInterest30Days: Math.round((severanceAvg * 0.2 * 30) / 365),
  };
}
