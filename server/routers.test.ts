import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@visa.org.au",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// Mock the db module
vi.mock("./db", () => ({
  getPublishedNews: vi.fn().mockResolvedValue([
    { id: 1, title: "Test Article", slug: "test-article", summary: "Summary", content: "Content", category: "general", status: "published", publishedAt: new Date() },
  ]),
  getNewsById: vi.fn().mockResolvedValue({ id: 1, title: "Test Article", slug: "test-article", content: "Content", category: "general", status: "published" }),
  getNewsBySlug: vi.fn().mockResolvedValue({ id: 1, title: "Test Article", slug: "test-article", content: "Content", category: "general", status: "published" }),
  getAllNews: vi.fn().mockResolvedValue([]),
  createNews: vi.fn().mockResolvedValue(1),
  updateNews: vi.fn().mockResolvedValue(undefined),
  deleteNews: vi.fn().mockResolvedValue(undefined),
  getApprovedHousing: vi.fn().mockResolvedValue([]),
  getHousingById: vi.fn().mockResolvedValue({ id: 1, title: "Room", status: "approved" }),
  getAllHousing: vi.fn().mockResolvedValue([]),
  createHousing: vi.fn().mockResolvedValue(1),
  updateHousing: vi.fn().mockResolvedValue(undefined),
  deleteHousing: vi.fn().mockResolvedValue(undefined),
  getActiveJobs: vi.fn().mockResolvedValue([]),
  getJobById: vi.fn().mockResolvedValue({ id: 1, title: "Job", status: "active" }),
  getAllJobs: vi.fn().mockResolvedValue([]),
  createJob: vi.fn().mockResolvedValue(1),
  updateJob: vi.fn().mockResolvedValue(undefined),
  deleteJob: vi.fn().mockResolvedValue(undefined),
  getUpcomingEvents: vi.fn().mockResolvedValue([]),
  getEventById: vi.fn().mockResolvedValue({ id: 1, title: "Event", status: "upcoming", startDate: new Date() }),
  getAllEvents: vi.fn().mockResolvedValue([]),
  createEvent: vi.fn().mockResolvedValue(1),
  updateEvent: vi.fn().mockResolvedValue(undefined),
  deleteEvent: vi.fn().mockResolvedValue(undefined),
  getRsvpCount: vi.fn().mockResolvedValue(5),
  getUserRsvp: vi.fn().mockResolvedValue({ status: "going" }),
  upsertRsvp: vi.fn().mockResolvedValue(undefined),
  getRsvpsByEvent: vi.fn().mockResolvedValue([]),
  getSyncLogs: vi.fn().mockResolvedValue([]),
  createSyncLog: vi.fn().mockResolvedValue(1),
  updateSyncLog: vi.fn().mockResolvedValue(undefined),
  getAdminStats: vi.fn().mockResolvedValue({
    totalUsers: 10, totalNews: 5, totalHousing: 3, totalJobs: 7, totalEvents: 2, pendingHousing: 1,
  }),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

describe("News Router", () => {
  it("lists published news publicly", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.news.list({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("gets a news article by id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.news.getById({ id: 1 });
    expect(result).toBeDefined();
    expect(result.title).toBe("Test Article");
  });

  it("gets a news article by slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.news.getBySlug({ slug: "test-article" });
    expect(result).toBeDefined();
    expect(result.slug).toBe("test-article");
  });

  it("allows admin to create news", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.news.create({
      title: "New Article",
      slug: "new-article",
      content: "Article content here",
      category: "general",
      status: "published",
    });
    expect(result).toHaveProperty("id");
  });

  it("allows admin to update news", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.news.update({ id: 1, title: "Updated Title" });
    expect(result).toEqual({ success: true });
  });

  it("allows admin to delete news", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.news.delete({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("prevents regular users from creating news", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.news.create({ title: "Test", slug: "test", content: "Content" })
    ).rejects.toThrow();
  });
});

describe("Housing Router", () => {
  it("lists approved housing publicly", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.housing.list({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("gets housing by id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.housing.getById({ id: 1 });
    expect(result).toBeDefined();
  });

  it("allows authenticated users to create housing", async () => {
    const caller = appRouter.createCaller(createUserContext());
    const result = await caller.housing.create({
      title: "Room near UniSA",
      description: "Nice room",
      propertyType: "room",
      pricePerWeek: 200,
      suburb: "Adelaide CBD",
      contactName: "John",
    });
    expect(result).toHaveProperty("id");
  });

  it("prevents unauthenticated users from creating housing", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.housing.create({
        title: "Room",
        description: "Nice room",
        pricePerWeek: 200,
        suburb: "CBD",
        contactName: "John",
      })
    ).rejects.toThrow();
  });

  it("allows admin to approve housing", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.housing.approve({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("allows admin to reject housing", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.housing.reject({ id: 1 });
    expect(result).toEqual({ success: true });
  });
});

describe("Jobs Router", () => {
  it("lists active jobs publicly", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.jobs.list({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("gets job by id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.jobs.getById({ id: 1 });
    expect(result).toBeDefined();
    expect(result.title).toBe("Job");
  });

  it("allows admin to create job", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.jobs.create({
      title: "Barista",
      description: "Coffee shop position",
      jobType: "part_time",
    });
    expect(result).toHaveProperty("id");
  });

  it("prevents regular users from creating jobs", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.jobs.create({ title: "Test", description: "Test" })
    ).rejects.toThrow();
  });
});

describe("Events Router", () => {
  it("lists upcoming events publicly", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.events.list({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("gets event by id with rsvp count", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.events.getById({ id: 1 });
    expect(result).toBeDefined();
    expect(result.rsvpCount).toBe(5);
  });

  it("allows authenticated users to RSVP", async () => {
    const caller = appRouter.createCaller(createUserContext());
    const result = await caller.events.rsvp({ eventId: 1, status: "going" });
    expect(result).toEqual({ success: true });
  });

  it("prevents unauthenticated users from RSVPing", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.events.rsvp({ eventId: 1, status: "going" })
    ).rejects.toThrow();
  });

  it("allows admin to create events", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.events.create({
      title: "Welcome Party",
      description: "New student welcome",
      eventType: "social",
      startDate: new Date().toISOString(),
    });
    expect(result).toHaveProperty("id");
  });
});

describe("Facebook Sync Router", () => {
  it("allows admin to view sync logs", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.fbSync.logs({ limit: 10 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("allows admin to trigger sync", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.fbSync.trigger({
      groupName: "VISA Adelaide",
      syncType: "general",
    });
    expect(result).toHaveProperty("logId");
    expect(result).toHaveProperty("message");
  });

  it("prevents regular users from triggering sync", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.fbSync.trigger({ groupName: "Test", syncType: "general" })
    ).rejects.toThrow();
  });
});

describe("Admin Router", () => {
  it("returns stats for admin users", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.stats();
    expect(result).toHaveProperty("totalUsers");
    expect(result).toHaveProperty("totalNews");
    expect(result).toHaveProperty("totalHousing");
    expect(result).toHaveProperty("totalJobs");
    expect(result).toHaveProperty("totalEvents");
    expect(result).toHaveProperty("pendingHousing");
  });

  it("prevents regular users from accessing admin stats", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.admin.stats()).rejects.toThrow();
  });

  it("prevents unauthenticated users from accessing admin stats", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.admin.stats()).rejects.toThrow();
  });
});

describe("Auth Router", () => {
  it("returns null for unauthenticated users", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user data for authenticated users", async () => {
    const caller = appRouter.createCaller(createUserContext());
    const result = await caller.auth.me();
    expect(result).toBeDefined();
    expect(result?.name).toBe("Regular User");
    expect(result?.role).toBe("user");
  });
});
