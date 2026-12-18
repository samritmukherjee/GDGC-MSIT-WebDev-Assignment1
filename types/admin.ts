export type BranchCode = "CSE" | "IT" | "ECE" | "EE";

export type YearLevel = "1st" | "2nd" | "3rd" | "4th";

export type UserRole = "member" | "admin";

export interface MemberRecord {
  id: string;
  name: string;
  email: string;
  enroll: string;
  year: YearLevel;
  branch: BranchCode;
  domain: string;
  joined: string;
  ts: number;
}

export type MemberSortKey = keyof Pick<
  MemberRecord,
  "name" | "email" | "enroll" | "year" | "branch" | "domain" | "ts"
>;

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface CountEntry {
  label: string;
  count: number;
}

export interface AdminStatsSummary {
  totalMembers: number;
  firstYearCount: number;
  activeDomains: number;
  branchCount: number;
  domainCounts: CountEntry[];
  branchCounts: CountEntry[];
  yearCounts: CountEntry[];
  recentRegistrations: MemberRecord[];
}

export type AdminNavIcon = "dashboard" | "members";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: AdminNavIcon;
  badge?: number;
}

export interface AdminNavGroup {
  heading: string;
  items: readonly AdminNavItem[];
}
