import { eq, desc, and, like, sql, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  newsArticles, InsertNewsArticle,
  housingListings, InsertHousingListing,
  jobListings, InsertJobListing,
  events, InsertEvent,
  eventRsvps, InsertEventRsvp,
  fbSyncLogs, InsertFbSyncLog,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── News Articles ───────────────────────────────────────────────────────────
export async function getPublishedNews(limit = 20, offset = 0, category?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(newsArticles.status, "published")];
  if (category && category !== "all") conditions.push(eq(newsArticles.category, category as any));
  return db.select().from(newsArticles).where(and(...conditions)).orderBy(desc(newsArticles.publishedAt)).limit(limit).offset(offset);
}

export async function getNewsById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(newsArticles).where(eq(newsArticles.id, id)).limit(1);
  return result[0];
}

export async function getNewsBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(newsArticles).where(eq(newsArticles.slug, slug)).limit(1);
  return result[0];
}

export async function getAllNews(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(newsArticles).orderBy(desc(newsArticles.createdAt)).limit(limit).offset(offset);
}

export async function createNews(data: InsertNewsArticle) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(newsArticles).values(data);
  return result[0].insertId;
}

export async function updateNews(id: number, data: Partial<InsertNewsArticle>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(newsArticles).set(data).where(eq(newsArticles.id, id));
}

export async function deleteNews(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(newsArticles).where(eq(newsArticles.id, id));
}

// ─── Housing Listings ────────────────────────────────────────────────────────
export async function getApprovedHousing(limit = 20, offset = 0, filters?: { propertyType?: string; maxPrice?: number; suburb?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(housingListings.status, "approved")];
  if (filters?.propertyType && filters.propertyType !== "all") conditions.push(eq(housingListings.propertyType, filters.propertyType as any));
  if (filters?.maxPrice) conditions.push(sql`${housingListings.pricePerWeek} <= ${filters.maxPrice}`);
  if (filters?.suburb) conditions.push(like(housingListings.suburb, `%${filters.suburb}%`));
  return db.select().from(housingListings).where(and(...conditions)).orderBy(desc(housingListings.createdAt)).limit(limit).offset(offset);
}

export async function getHousingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(housingListings).where(eq(housingListings.id, id)).limit(1);
  return result[0];
}

export async function getAllHousing(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(housingListings).orderBy(desc(housingListings.createdAt)).limit(limit).offset(offset);
}

export async function createHousing(data: InsertHousingListing) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(housingListings).values(data);
  return result[0].insertId;
}

export async function updateHousing(id: number, data: Partial<InsertHousingListing>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(housingListings).set(data).where(eq(housingListings.id, id));
}

export async function deleteHousing(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(housingListings).where(eq(housingListings.id, id));
}

// ─── Job Listings ────────────────────────────────────────────────────────────
export async function getActiveJobs(limit = 20, offset = 0, filters?: { jobType?: string; search?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(jobListings.status, "active")];
  if (filters?.jobType && filters.jobType !== "all") conditions.push(eq(jobListings.jobType, filters.jobType as any));
  if (filters?.search) conditions.push(or(like(jobListings.title, `%${filters.search}%`), like(jobListings.company, `%${filters.search}%`)) as any);
  return db.select().from(jobListings).where(and(...conditions)).orderBy(desc(jobListings.createdAt)).limit(limit).offset(offset);
}

export async function getJobById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(jobListings).where(eq(jobListings.id, id)).limit(1);
  return result[0];
}

export async function getAllJobs(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobListings).orderBy(desc(jobListings.createdAt)).limit(limit).offset(offset);
}

export async function createJob(data: InsertJobListing) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(jobListings).values(data);
  return result[0].insertId;
}

export async function updateJob(id: number, data: Partial<InsertJobListing>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(jobListings).set(data).where(eq(jobListings.id, id));
}

export async function deleteJob(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(jobListings).where(eq(jobListings.id, id));
}

// ─── Events ──────────────────────────────────────────────────────────────────
export async function getUpcomingEvents(limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(events).where(or(eq(events.status, "upcoming"), eq(events.status, "ongoing")) as any).orderBy(events.startDate).limit(limit).offset(offset);
}

export async function getEventById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(events).where(eq(events.id, id)).limit(1);
  return result[0];
}

export async function getAllEvents(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(events).orderBy(desc(events.createdAt)).limit(limit).offset(offset);
}

export async function createEvent(data: InsertEvent) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(events).values(data);
  return result[0].insertId;
}

export async function updateEvent(id: number, data: Partial<InsertEvent>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(events).set(data).where(eq(events.id, id));
}

export async function deleteEvent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(events).where(eq(events.id, id));
}

// ─── RSVPs ───────────────────────────────────────────────────────────────────
export async function getRsvpsByEvent(eventId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(eventRsvps).where(eq(eventRsvps.eventId, eventId));
}

export async function getRsvpCount(eventId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(eventRsvps).where(and(eq(eventRsvps.eventId, eventId), eq(eventRsvps.status, "going")));
  return result[0]?.count ?? 0;
}

export async function getUserRsvp(eventId: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(eventRsvps).where(and(eq(eventRsvps.eventId, eventId), eq(eventRsvps.userId, userId))).limit(1);
  return result[0];
}

export async function upsertRsvp(data: InsertEventRsvp) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await getUserRsvp(data.eventId, data.userId);
  if (existing) {
    await db.update(eventRsvps).set({ status: data.status }).where(eq(eventRsvps.id, existing.id));
  } else {
    await db.insert(eventRsvps).values(data);
  }
}

// ─── Facebook Sync Logs ─────────────────────────────────────────────────────
export async function getSyncLogs(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fbSyncLogs).orderBy(desc(fbSyncLogs.syncedAt)).limit(limit);
}

export async function createSyncLog(data: InsertFbSyncLog) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(fbSyncLogs).values(data);
  return result[0].insertId;
}

export async function updateSyncLog(id: number, data: Partial<InsertFbSyncLog>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(fbSyncLogs).set(data).where(eq(fbSyncLogs.id, id));
}

// ─── Local Auth ──────────────────────────────────────────────────────────────
export async function getUserByUsername(username: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createLocalUser(data: {
  username: string;
  passwordHash: string;
  salt: string;
  name: string;
  email: string;
  role?: "user" | "admin";
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const openId = `local-${data.username}-${Date.now()}`;
  await db.insert(users).values({
    openId,
    username: data.username,
    passwordHash: data.passwordHash,
    salt: data.salt,
    name: data.name,
    email: data.email,
    loginMethod: "local",
    role: data.role || "user",
    lastSignedIn: new Date(),
  });
  return getUserByUsername(data.username);
}

export async function countUsers() {
  const db = await getDb();
  if (!db) return 0;
  const [result] = await db.select({ count: sql<number>`COUNT(*)` }).from(users);
  return result?.count ?? 0;
}

// ─── Admin Stats ─────────────────────────────────────────────────────────────
export async function getAdminStats() {
  const db = await getDb();
  if (!db) return { totalUsers: 0, totalNews: 0, totalHousing: 0, totalJobs: 0, totalEvents: 0, pendingHousing: 0 };
  const [userCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(users);
  const [newsCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(newsArticles);
  const [housingCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(housingListings);
  const [jobCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(jobListings);
  const [eventCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(events);
  const [pendingCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(housingListings).where(eq(housingListings.status, "pending"));
  return {
    totalUsers: userCount?.count ?? 0,
    totalNews: newsCount?.count ?? 0,
    totalHousing: housingCount?.count ?? 0,
    totalJobs: jobCount?.count ?? 0,
    totalEvents: eventCount?.count ?? 0,
    pendingHousing: pendingCount?.count ?? 0,
  };
}
