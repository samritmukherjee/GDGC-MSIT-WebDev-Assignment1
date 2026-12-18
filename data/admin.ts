import type { AdminNavGroup, MemberSortKey } from "@/types/admin";

export const ADMIN_DOMAIN_PALETTE: readonly (readonly [string, string, string])[] = [
  ["Web Development", "#1A56DB", "#EEF4FF"],
  ["Android & Flutter", "#059669", "#ECFDF5"],
  ["AI & Machine Learning", "#DC2626", "#FEF2F2"],
  ["Cloud & DevOps", "#0284C7", "#F0F9FF"],
  ["UI/UX Design", "#4F46E5", "#EEF2FF"],
  ["DSA & Competitive Coding", "#0D9488", "#F0FDFA"],
];

export const MEMBER_TABLE_COLUMNS: readonly (readonly [MemberSortKey, string])[] = [
  ["name", "Name"],
  ["email", "Email"],
  ["enroll", "Enrollment"],
  ["year", "Year"],
  ["branch", "Branch"],
  ["domain", "Domain"],
  ["ts", "Joined"],
];

export function getAdminNavGroups(memberCount?: number): readonly AdminNavGroup[]
 {
    return [
        {
            heading: "Overview",
            items: [{ href: "/admin", label: "Dashboard", icon: "dashboard" }],
        },
        {
            heading: "Management",
            items: [
                {
                    href: "/admin/members",
                    label: "Members",
                    icon: "members",
                    badge: typeof memberCount === "number" ? memberCount : undefined,
                },
            ],
        },
    ];
 }

export function getDomainColor(domain: string): string
 {
    return ADMIN_DOMAIN_PALETTE.find((entry) => entry[0] === domain)?.[1] ?? "#4285F4";
 }

export function getDomainTint(domain: string): string
 {
    return ADMIN_DOMAIN_PALETTE.find((entry) => entry[0] === domain)?.[2] ?? "#E3EDFF";
 }
