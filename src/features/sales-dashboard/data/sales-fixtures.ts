import {
  companyMonths,
  salesDataYears,
  targetsByYear,
  teamMemberMonths,
  type CompanyMonthRecord,
  type SalesTargets,
  type TeamMemberMonthRecord,
} from "./sales-dashboard-data.ts";

export type SalesMonth = {
  key: string;
  year: number;
  month: number;
  label: string;
  shortLabel: string;
  monthName: string;
  profit: number | null;
  quotesDone: number | null;
  ordersProcessed: number | null;
  enquiries: number | null;
  converted: number | null;
};

export type TeamMemberMonth = TeamMemberMonthRecord & {
  key: string;
  label: string;
};

export type { SalesTargets };

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthName(month: number) {
  return MONTH_NAMES[month - 1] ?? String(month);
}

function toSalesMonth(record: CompanyMonthRecord): SalesMonth {
  return {
    key: `${record.year}-${String(record.month).padStart(2, "0")}`,
    year: record.year,
    month: record.month,
    label: `${monthName(record.month)} ${record.year}`,
    shortLabel: monthName(record.month).slice(0, 3),
    monthName: monthName(record.month),
    profit: record.profit,
    quotesDone: record.quotesDone,
    ordersProcessed: record.ordersProcessed,
    enquiries: record.enquiries,
    converted: record.converted,
  };
}

export const salesMonths: readonly SalesMonth[] = companyMonths.map(toSalesMonth);

export const salesYears: readonly number[] = salesDataYears;

export const defaultSalesYear: number = salesDataYears.at(-1) ?? 2026;
export const defaultSalesMonth: number = salesMonths
  .filter((month) => month.year === defaultSalesYear)
  .at(-1)?.month ?? 12;

export const teamMemberMonthRows: readonly TeamMemberMonth[] = teamMemberMonths.map((record) => ({
  ...record,
  key: `${record.year}-${String(record.month).padStart(2, "0")}-${record.memberKey}`,
  label: `${monthName(record.month)} ${record.year}`,
}));

export function targetForYear(year: number): SalesTargets {
  return targetsByYear[year] ?? { profit: 155_000, quotesDone: 300, ordersProcessed: 200, conversionRate: 65 };
}

export function monthsForYear(year: number): SalesMonth[] {
  return salesMonths.filter((month) => month.year === year);
}

export function monthFor(year: number, month: number): SalesMonth | undefined {
  return salesMonths.find((candidate) => candidate.year === year && candidate.month === month);
}

export function previousMonth(year: number, month: number): SalesMonth | undefined {
  const ordered = salesMonths.filter((candidate) => candidate.year * 12 + candidate.month < year * 12 + month);
  return ordered.at(-1);
}

export function sameMonthPreviousYear(year: number, month: number): SalesMonth | undefined {
  return monthFor(year - 1, month);
}

export function memberMonthsFor(year: number, month: number): TeamMemberMonth[] {
  return teamMemberMonthRows.filter((record) => record.year === year && record.month === month);
}

export function memberMonthsThrough(year: number, month: number): TeamMemberMonth[] {
  return teamMemberMonthRows.filter((record) => record.year === year && record.month <= month);
}

export const visibleMemberKeys: readonly string[] = teamMemberMonthRows
  .filter((record) => record.classification === "dashboard_account_manager")
  .map((record) => record.memberKey)
  .filter((key, index, keys) => keys.indexOf(key) === index);

export const visibleMembers = teamMemberMonthRows
  .filter((record) => record.classification === "dashboard_account_manager")
  .reduce<Array<{ memberKey: string; memberName: string }>>((members, record) => {
    if (!members.some((member) => member.memberKey === record.memberKey)) {
      members.push({ memberKey: record.memberKey, memberName: record.memberName });
    }
    return members;
  }, [])
  .sort((left, right) => left.memberName.localeCompare(right.memberName));
