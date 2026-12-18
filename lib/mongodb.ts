import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  _gdgcMongoClientPromise?: Promise<MongoClient>;
  _gdgcIndexesPromise?: Promise<void>;
};

async function ensureIndexes(db: Db): Promise<void>
 {
    const members = db.collection("members");
    const sessions = db.collection("sessions");

    await Promise.all([
        members.createIndex({ email: 1 }, { unique: true, name: "uniq_member_email" }),
        members.createIndex({ enroll: 1 }, { unique: true, name: "uniq_member_enroll" }),
        members.createIndex({ createdAt: -1 }, { name: "idx_member_created_desc" }),
        sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "ttl_session_expiry" }),
        sessions.createIndex({ sessionId: 1 }, { unique: true, name: "uniq_session_id" }),
    ]);
 }

export function stripSurroundingQuotes(raw: string | undefined): string
 {
    const trimmed = (raw ?? "").trim();
    if (
        (trimmed.startsWith("\"") && trimmed.endsWith("\"")) ||
        (trimmed.startsWith("'") && trimmed.endsWith("'"))
    )
     {
        return trimmed.slice(1, -1).trim();
     }

    return trimmed;
 }

export async function getDatabase(): Promise<Db>
 {
    const uri = stripSurroundingQuotes(process.env.MONGODB_URI);
    if (!uri)
     {
        throw new Error("MONGODB_URI environment variable is not configured.");
     }

    if (!globalForMongo._gdgcMongoClientPromise)
     {
        const client = new MongoClient(uri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 8000,
        });
        globalForMongo._gdgcMongoClientPromise = client.connect().catch((err) =>
         {
            globalForMongo._gdgcMongoClientPromise = undefined;
            console.error("[mongodb] connection stage failed", {
                message: err instanceof Error ? err.message : "Unknown MongoDB error",
            });
            throw err;
         });
     }

    const client = await globalForMongo._gdgcMongoClientPromise;
    const dbName = stripSurroundingQuotes(process.env.MONGODB_DB_NAME) || "gdgc_msit";
    const db = client.db(dbName);

    if (!globalForMongo._gdgcIndexesPromise)
     {
        globalForMongo._gdgcIndexesPromise = ensureIndexes(db).catch((err) =>
         {
            globalForMongo._gdgcIndexesPromise = undefined;
            throw err;
         });
     }

    await globalForMongo._gdgcIndexesPromise;
    return db;
 }
