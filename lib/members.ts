import type { Filter, Sort, WithId } from "mongodb";
import { ADMIN_DOMAIN_PALETTE } from "@/data/admin";
import { hashPassword } from "@/lib/auth";
import { getDatabase } from "@/lib/mongodb";
import {
  BRANCH_OPTIONS,
  YEAR_OPTIONS,
  escapeRegExp,
  type ValidatedRegistration,
} from "@/lib/validation";
import type {
  AdminStatsSummary,
  BranchCode,
  MemberRecord,
  MemberSortKey,
  UserRole,
  YearLevel,
} from "@/types/admin";

interface StoredMemberDoc {
  name: string;
  email: string;
  enroll: string;
  year: YearLevel;
  branch: BranchCode;
  domain: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
}

export interface MemberFilterOptions {
  search?: string;
  domain?: string;
  branch?: string;
  year?: string;
  sort?: MemberSortKey;
  dir?: "asc" | "desc";
}

function formatJoinedLabel(date: Date): string
 {
    try
     {
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata",
        });
     }
    catch
     {
        return date.toISOString().slice(0, 10);
     }
 }

function toMemberRecord(doc: WithId<Omit<StoredMemberDoc, "passwordHash">>): MemberRecord
 {
    const created = doc.createdAt instanceof Date
        ? doc.createdAt
        : new Date(doc.createdAt);

    return {
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        enroll: doc.enroll,
        year: doc.year,
        branch: doc.branch,
        domain: doc.domain,
        joined: formatJoinedLabel(created),
        ts: created.getTime(),
    };
 }

export async function createMember(
  input: ValidatedRegistration
): Promise<{ ok: true; member: MemberRecord } | { ok: false; status: number; error: string }>
 {
    const db = await getDatabase();
    const collection = db.collection<StoredMemberDoc>("members");
    const passwordHash = await hashPassword(input.password);
    const createdAt = new Date();

    const doc: StoredMemberDoc = {
        name: input.name,
        email: input.email,
        enroll: input.enroll,
        year: input.year,
        branch: input.branch,
        domain: input.domain,
        passwordHash,
        role: "member",
        createdAt,
    };

    try
     {
        const result = await collection.insertOne(doc);
        return {
            ok: true,
            member: toMemberRecord({
                _id: result.insertedId,
                name: doc.name,
                email: doc.email,
                enroll: doc.enroll,
                year: doc.year,
                branch: doc.branch,
                domain: doc.domain,
                role: doc.role,
                createdAt: doc.createdAt,
            }),
        };
     }
    catch (err: unknown)
     {
        const mongoErr = err as { code?: number; keyPattern?: Record<string, number> };
        if (mongoErr?.code === 11000)
         {
            if (mongoErr.keyPattern?.enroll)
             {
                return {
                    ok: false,
                    status: 409,
                    error: "This enrollment number is already registered with the chapter.",
                };
             }

            return {
                ok: false,
                status: 409,
                error: "An account with this email address already exists.",
            };
         }

        throw err;
     }
 }

export async function findMemberForAuth(email: string): Promise<{
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
} | null>
 {
    const db = await getDatabase();
    const doc = await db.collection<StoredMemberDoc>("members").findOne(
        { email },
        { projection: { name: 1, email: 1, passwordHash: 1, role: 1 } }
    );

    if (!doc)
     {
        return null;
     }

    return {
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        passwordHash: doc.passwordHash,
        role: doc.role === "admin" ? "admin" : "member",
    };
 }

const SORT_FIELD_MAP: Record<MemberSortKey, string> = {
  name: "name",
  email: "email",
  enroll: "enroll",
  year: "year",
  branch: "branch",
  domain: "domain",
  ts: "createdAt",
};

export async function listMembers(options: MemberFilterOptions = {}): Promise<MemberRecord[]>
 {
    const db = await getDatabase();
    const filter: Filter<StoredMemberDoc> = {};

    if (options.domain)
     {
        filter.domain = options.domain;
     }
    if (options.branch && BRANCH_OPTIONS.includes(options.branch as BranchCode))
     {
        filter.branch = options.branch as BranchCode;
     }
    if (options.year && YEAR_OPTIONS.includes(options.year as YearLevel))
     {
        filter.year = options.year as YearLevel;
     }

    const trimmedQuery = options.search?.trim();
    if (trimmedQuery)
     {
        const regex = new RegExp(escapeRegExp(trimmedQuery), "i");
        filter.$or = [
            { name: regex },
            { email: regex },
            { enroll: regex },
            { branch: regex },
            { domain: regex },
        ];
     }

    const sortField = SORT_FIELD_MAP[options.sort ?? "ts"] ?? "createdAt";
    const sortDir = options.dir === "asc" ? 1 : -1;
    const sortSpec: Sort = { [sortField]: sortDir, _id: sortDir };

    const docs = await db
        .collection<StoredMemberDoc>("members")
        .find(filter, { projection: { passwordHash: 0 } })
        .sort(sortSpec)
        .toArray();

    return docs.map((doc) => toMemberRecord(doc));
 }

export async function getAdminDashboardStats(): Promise<AdminStatsSummary>
 {
    const db = await getDatabase();
    const members = db.collection<StoredMemberDoc>("members");

    const [totalMembers, firstYearCount, domainAgg, branchAgg, yearAgg, recentDocs] =
        await Promise.all([
            members.countDocuments(),
            members.countDocuments({ year: "1st" }),
            members.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$domain", count: { $sum: 1 } } }]).toArray(),
            members.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$branch", count: { $sum: 1 } } }]).toArray(),
            members.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$year", count: { $sum: 1 } } }]).toArray(),
            members
                .find({}, { projection: { passwordHash: 0 } })
                .sort({ createdAt: -1, _id: -1 })
                .limit(5)
                .toArray(),
        ]);

    const domainMap = new Map(domainAgg.map((entry) => [entry._id, entry.count]));
    const branchMap = new Map(branchAgg.map((entry) => [entry._id, entry.count]));
    const yearMap = new Map(yearAgg.map((entry) => [entry._id, entry.count]));

    const domainCounts = ADMIN_DOMAIN_PALETTE.map(([domain]) => ({
        label: domain,
        count: domainMap.get(domain) ?? 0,
    }));

    const branchCounts = BRANCH_OPTIONS.map((branch) => ({
        label: branch,
        count: branchMap.get(branch) ?? 0,
    }));

    const yearCounts = YEAR_OPTIONS.map((year) => ({
        label: `${year} Year`,
        count: yearMap.get(year) ?? 0,
    }));

    const representedDomains = domainCounts.filter((entry) => entry.count > 0).length;
    const representedBranches = branchCounts.filter((entry) => entry.count > 0).length;

    return {
        totalMembers,
        firstYearCount,
        activeDomains: representedDomains,
        branchCount: representedBranches,
        domainCounts,
        branchCounts,
        yearCounts,
        recentRegistrations: recentDocs.map((doc) => toMemberRecord(doc)),
    };
 }
