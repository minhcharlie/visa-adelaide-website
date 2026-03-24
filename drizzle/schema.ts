import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  username: varchar("username", { length: 100 }).unique(),
  passwordHash: varchar("passwordHash", { length: 128 }),
  salt: varchar("salt", { length: 64 }),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  avatarUrl: text("avatarUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── News Articles ───────────────────────────────────────────────────────────
export const newsArticles = mysqlTable("news_articles", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  summary: text("summary"),
  content: text("content").notNull(),
  category: mysqlEnum("category", ["visa_policy", "scholarship", "university", "community", "event", "general"]).default("general").notNull(),
  imageUrl: text("imageUrl"),
  authorId: int("authorId"),
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  featured: boolean("featured").default(false).notNull(),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NewsArticle = typeof newsArticles.$inferSelect;
export type InsertNewsArticle = typeof newsArticles.$inferInsert;

// ─── Housing Listings ────────────────────────────────────────────────────────
export const housingListings = mysqlTable("housing_listings", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  propertyType: mysqlEnum("propertyType", ["room", "studio", "apartment", "house", "shared"]).default("room").notNull(),
  pricePerWeek: int("pricePerWeek").notNull(),
  suburb: varchar("suburb", { length: 200 }).notNull(),
  address: text("address"),
  bedrooms: int("bedrooms").default(1),
  bathrooms: int("bathrooms").default(1),
  imageUrls: json("imageUrls").$type<string[]>().default([]),
  contactName: varchar("contactName", { length: 200 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 50 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  authorId: int("authorId"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "expired"]).default("pending").notNull(),
  featured: boolean("featured").default(false).notNull(),
  availableFrom: timestamp("availableFrom"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HousingListing = typeof housingListings.$inferSelect;
export type InsertHousingListing = typeof housingListings.$inferInsert;

// ─── Job Listings ────────────────────────────────────────────────────────────
export const jobListings = mysqlTable("job_listings", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  company: varchar("company", { length: 300 }),
  description: text("description").notNull(),
  jobType: mysqlEnum("jobType", ["full_time", "part_time", "casual", "internship", "volunteer"]).default("part_time").notNull(),
  location: varchar("location", { length: 300 }),
  salary: varchar("salary", { length: 200 }),
  contactInfo: text("contactInfo"),
  sourceType: mysqlEnum("sourceType", ["manual", "facebook_sync", "external"]).default("manual").notNull(),
  sourceUrl: text("sourceUrl"),
  sourcePostId: varchar("sourcePostId", { length: 200 }),
  authorId: int("authorId"),
  status: mysqlEnum("status", ["active", "expired", "removed"]).default("active").notNull(),
  tags: json("tags").$type<string[]>().default([]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobListing = typeof jobListings.$inferSelect;
export type InsertJobListing = typeof jobListings.$inferInsert;

// ─── Events ──────────────────────────────────────────────────────────────────
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  eventType: mysqlEnum("eventType", ["social", "academic", "career", "cultural", "sports", "other"]).default("social").notNull(),
  imageUrl: text("imageUrl"),
  location: varchar("location", { length: 500 }),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate"),
  maxAttendees: int("maxAttendees"),
  authorId: int("authorId"),
  status: mysqlEnum("status", ["upcoming", "ongoing", "completed", "cancelled"]).default("upcoming").notNull(),
  featured: boolean("featured").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

// ─── Event RSVPs ─────────────────────────────────────────────────────────────
export const eventRsvps = mysqlTable("event_rsvps", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("eventId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["going", "interested", "not_going"]).default("going").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EventRsvp = typeof eventRsvps.$inferSelect;
export type InsertEventRsvp = typeof eventRsvps.$inferInsert;

// ─── Facebook Sync Logs ─────────────────────────────────────────────────────
export const fbSyncLogs = mysqlTable("fb_sync_logs", {
  id: int("id").autoincrement().primaryKey(),
  groupName: varchar("groupName", { length: 300 }).notNull(),
  groupUrl: text("groupUrl"),
  syncType: mysqlEnum("syncType", ["housing", "jobs", "events", "general"]).default("general").notNull(),
  postsFound: int("postsFound").default(0),
  postsImported: int("postsImported").default(0),
  status: mysqlEnum("status", ["running", "completed", "failed"]).default("running").notNull(),
  errorMessage: text("errorMessage"),
  syncedAt: timestamp("syncedAt").defaultNow().notNull(),
});

export type FbSyncLog = typeof fbSyncLogs.$inferSelect;
export type InsertFbSyncLog = typeof fbSyncLogs.$inferInsert;
