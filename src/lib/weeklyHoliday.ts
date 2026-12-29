export const MIN_WAGE_2026 = 10_320; // 고용노동부 고시 제2025-47호
export const MIN_WAGE_2027 = 10_700; // 고용노동부 고시 제2026-60호
export const WEEKS_PER_MONTH = 4.345;

export interface WeeklyHolidayInput {
  weeklyHours: number; // 주당 소정근로시간
  dailyAvgHours: number; // 일 평균 근로시간 (참고/직접 조정용)
  hourlyWage: number; // 시급 (원)
  perfectAttendance: boolean; // 1주 소정근로일 개근 여부
}

export interface WeeklyHolidayResult {
  weeklyHours: number;
  dailyAvgHours: number;
  hourlyWage: number;
  hoursEligible: boolean; // 주 15시간 이상 여부
  eligible: boolean; // 최종 주휴수당 발생 여부 (15시간 이상 + 개근)
  holidayHours: number; // 유급 주휴시간 (최대 8시간)
  weeklyBasePay: number; // 기본 주급 (주휴 제외)
  weeklyHolidayPay: number; // 주휴수당
  weeklyTotalPay: number; // 예상 주급 (기본 주급 + 주휴수당)
  monthlyBasePay: number; // 기본 월 환산액 (4.345주)
  monthlyHolidayPay: number; // 월 주휴수당 환산액 (4.345주)
  monthlyTotalPay: number; // 월 총 환산액 (4.345주)
  belowMinWage2026: boolean;
  belowMinWage2027: boolean;
  effectiveHourly: number; // 주휴 포함 실질 시급
}

export function calculateWeeklyHoliday(input: WeeklyHolidayInput): WeeklyHolidayResult {
  const weeklyHours = Math.max(0, Math.min(80, input.weeklyHours));
  const dailyAvgHours = Math.max(0, Math.min(24, input.dailyAvgHours));
  const hourlyWage = Math.max(0, input.hourlyWage);

  const hoursEligible = weeklyHours >= 15;
  const eligible = hoursEligible && input.perfectAttendance;

  // 근로기준법 단시간 근로자 주휴시간 산식: (주 소정근로시간 / 40) * 8, 상한 8시간
  // 통상적으로 일 평균 근로시간 입력값과 동일하게 계산되되, 법정 상한 8시간 적용
  const statutoryHolidayHours = Math.min((weeklyHours / 40) * 8, 8);
  const effectiveHolidayBasis =
    dailyAvgHours > 0 ? Math.min(dailyAvgHours, 8) : statutoryHolidayHours;
  const holidayHours = eligible ? Number(effectiveHolidayBasis.toFixed(2)) : 0;

  const weeklyBasePay = Math.round(weeklyHours * hourlyWage);
  const weeklyHolidayPay = eligible ? Math.round(holidayHours * hourlyWage) : 0;
  const weeklyTotalPay = weeklyBasePay + weeklyHolidayPay;

  const monthlyBasePay = Math.round(weeklyBasePay * WEEKS_PER_MONTH);
  const monthlyHolidayPay = Math.round(weeklyHolidayPay * WEEKS_PER_MONTH);
  const monthlyTotalPay = Math.round(weeklyTotalPay * WEEKS_PER_MONTH);

  const effectiveHourly =
    weeklyHours > 0 ? Math.round(weeklyTotalPay / weeklyHours) : hourlyWage;

  return {
    weeklyHours,
    dailyAvgHours,
    hourlyWage,
    hoursEligible,
    eligible,
    holidayHours,
    weeklyBasePay,
    weeklyHolidayPay,
    weeklyTotalPay,
    monthlyBasePay,
    monthlyHolidayPay,
    monthlyTotalPay,
    belowMinWage2026: hourlyWage > 0 && hourlyWage < MIN_WAGE_2026,
    belowMinWage2027: hourlyWage > 0 && hourlyWage < MIN_WAGE_2027,
    effectiveHourly,
  };
}
