import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Admin guard
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── News ────────────────────────────────────────────────────────────────
  news: router({
    list: publicProcedure.input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
      category: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return db.getPublishedNews(input?.limit ?? 20, input?.offset ?? 0, input?.category);
    }),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const article = await db.getNewsById(input.id);
      if (!article) throw new TRPCError({ code: "NOT_FOUND" });
      return article;
    }),
    getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ input }) => {
      const article = await db.getNewsBySlug(input.slug);
      if (!article) throw new TRPCError({ code: "NOT_FOUND" });
      return article;
    }),
    // Admin
    listAll: adminProcedure.input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }).optional()).query(async ({ input }) => {
      return db.getAllNews(input?.limit ?? 50, input?.offset ?? 0);
    }),
    create: adminProcedure.input(z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      summary: z.string().optional(),
      content: z.string().min(1),
      category: z.enum(["visa_policy", "scholarship", "university", "community", "event", "general"]).default("general"),
      imageUrl: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).default("draft"),
      featured: z.boolean().default(false),
    })).mutation(async ({ input, ctx }) => {
      const id = await db.createNews({
        ...input,
        authorId: ctx.user.id,
        publishedAt: input.status === "published" ? new Date() : undefined,
      });
      return { id };
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      title: z.string().optional(),
      slug: z.string().optional(),
      summary: z.string().optional(),
      content: z.string().optional(),
      category: z.enum(["visa_policy", "scholarship", "university", "community", "event", "general"]).optional(),
      imageUrl: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
      featured: z.boolean().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      if (data.status === "published") (data as any).publishedAt = new Date();
      await db.updateNews(id, data);
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deleteNews(input.id);
      return { success: true };
    }),
  }),

  // ─── Housing ─────────────────────────────────────────────────────────────
  housing: router({
    list: publicProcedure.input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
      propertyType: z.string().optional(),
      maxPrice: z.number().optional(),
      suburb: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return db.getApprovedHousing(input?.limit ?? 20, input?.offset ?? 0, {
        propertyType: input?.propertyType,
        maxPrice: input?.maxPrice,
        suburb: input?.suburb,
      });
    }),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const listing = await db.getHousingById(input.id);
      if (!listing) throw new TRPCError({ code: "NOT_FOUND" });
      return listing;
    }),
    create: protectedProcedure.input(z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      propertyType: z.enum(["room", "studio", "apartment", "house", "shared"]).default("room"),
      pricePerWeek: z.number().min(0),
      suburb: z.string().min(1),
      address: z.string().optional(),
      bedrooms: z.number().min(0).default(1),
      bathrooms: z.number().min(0).default(1),
      imageUrls: z.array(z.string()).default([]),
      contactName: z.string().min(1),
      contactPhone: z.string().optional(),
      contactEmail: z.string().optional(),
      availableFrom: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const id = await db.createHousing({
        ...input,
        authorId: ctx.user.id,
        availableFrom: input.availableFrom ? new Date(input.availableFrom) : undefined,
      });
      return { id };
    }),
    // Admin
    listAll: adminProcedure.input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }).optional()).query(async ({ input }) => {
      return db.getAllHousing(input?.limit ?? 50, input?.offset ?? 0);
    }),
    approve: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.updateHousing(input.id, { status: "approved" });
      return { success: true };
    }),
    reject: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.updateHousing(input.id, { status: "rejected" });
      return { success: true };
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      propertyType: z.enum(["room", "studio", "apartment", "house", "shared"]).optional(),
      pricePerWeek: z.number().optional(),
      suburb: z.string().optional(),
      status: z.enum(["pending", "approved", "rejected", "expired"]).optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateHousing(id, data);
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deleteHousing(input.id);
      return { success: true };
    }),
  }),

  // ─── Jobs ────────────────────────────────────────────────────────────────
  jobs: router({
    list: publicProcedure.input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
      jobType: z.string().optional(),
      search: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return db.getActiveJobs(input?.limit ?? 20, input?.offset ?? 0, {
        jobType: input?.jobType,
        search: input?.search,
      });
    }),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const job = await db.getJobById(input.id);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      return job;
    }),
    submit: protectedProcedure.input(z.object({
      title: z.string().min(1),
      company: z.string().optional(),
      description: z.string().min(1),
      jobType: z.enum(["full_time", "part_time", "casual", "internship", "volunteer"]).default("part_time"),
      location: z.string().optional(),
      salary: z.string().optional(),
      contactInfo: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const id = await db.createJob({ ...input, authorId: ctx.user.id, sourceType: "manual" });
      return { id };
    }),
    // Admin
    listAll: adminProcedure.input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }).optional()).query(async ({ input }) => {
      return db.getAllJobs(input?.limit ?? 50, input?.offset ?? 0);
    }),
    create: adminProcedure.input(z.object({
      title: z.string().min(1),
      company: z.string().optional(),
      description: z.string().min(1),
      jobType: z.enum(["full_time", "part_time", "casual", "internship", "volunteer"]).default("part_time"),
      location: z.string().optional(),
      salary: z.string().optional(),
      contactInfo: z.string().optional(),
      sourceType: z.enum(["manual", "facebook_sync", "external"]).default("manual"),
      sourceUrl: z.string().optional(),
      tags: z.array(z.string()).default([]),
    })).mutation(async ({ input, ctx }) => {
      const id = await db.createJob({ ...input, authorId: ctx.user.id });
      return { id };
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      title: z.string().optional(),
      company: z.string().optional(),
      description: z.string().optional(),
      jobType: z.enum(["full_time", "part_time", "casual", "internship", "volunteer"]).optional(),
      location: z.string().optional(),
      salary: z.string().optional(),
      status: z.enum(["active", "expired", "removed"]).optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateJob(id, data);
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deleteJob(input.id);
      return { success: true };
    }),
  }),

  // ─── Events ──────────────────────────────────────────────────────────────
  events: router({
    list: publicProcedure.input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
    }).optional()).query(async ({ input }) => {
      return db.getUpcomingEvents(input?.limit ?? 20, input?.offset ?? 0);
    }),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const event = await db.getEventById(input.id);
      if (!event) throw new TRPCError({ code: "NOT_FOUND" });
      const rsvpCount = await db.getRsvpCount(input.id);
      return { ...event, rsvpCount };
    }),
    rsvp: protectedProcedure.input(z.object({
      eventId: z.number(),
      status: z.enum(["going", "interested", "not_going"]),
    })).mutation(async ({ input, ctx }) => {
      await db.upsertRsvp({ eventId: input.eventId, userId: ctx.user.id, status: input.status });
      return { success: true };
    }),
    myRsvp: protectedProcedure.input(z.object({ eventId: z.number() })).query(async ({ input, ctx }) => {
      return db.getUserRsvp(input.eventId, ctx.user.id);
    }),
    // Admin
    listAll: adminProcedure.input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }).optional()).query(async ({ input }) => {
      return db.getAllEvents(input?.limit ?? 50, input?.offset ?? 0);
    }),
    create: adminProcedure.input(z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      eventType: z.enum(["social", "academic", "career", "cultural", "sports", "other"]).default("social"),
      imageUrl: z.string().optional(),
      location: z.string().optional(),
      startDate: z.string(),
      endDate: z.string().optional(),
      maxAttendees: z.number().optional(),
      featured: z.boolean().default(false),
    })).mutation(async ({ input, ctx }) => {
      const id = await db.createEvent({
        ...input,
        authorId: ctx.user.id,
        startDate: new Date(input.startDate),
        endDate: input.endDate ? new Date(input.endDate) : undefined,
      });
      return { id };
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      eventType: z.enum(["social", "academic", "career", "cultural", "sports", "other"]).optional(),
      imageUrl: z.string().optional(),
      location: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      maxAttendees: z.number().optional(),
      status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).optional(),
      featured: z.boolean().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      const updateData: any = { ...data };
      if (data.startDate) updateData.startDate = new Date(data.startDate);
      if (data.endDate) updateData.endDate = new Date(data.endDate);
      await db.updateEvent(id, updateData);
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deleteEvent(input.id);
      return { success: true };
    }),
    rsvps: adminProcedure.input(z.object({ eventId: z.number() })).query(async ({ input }) => {
      return db.getRsvpsByEvent(input.eventId);
    }),
  }),

  // ─── Facebook Sync ───────────────────────────────────────────────────────
  fbSync: router({
    logs: adminProcedure.input(z.object({ limit: z.number().default(20) }).optional()).query(async ({ input }) => {
      return db.getSyncLogs(input?.limit ?? 20);
    }),
    trigger: adminProcedure.input(z.object({
      groupName: z.string(),
      groupUrl: z.string().optional(),
      syncType: z.enum(["housing", "jobs", "events", "general"]).default("general"),
    })).mutation(async ({ input }) => {
      // Simulate a sync operation
      const logId = await db.createSyncLog({
        groupName: input.groupName,
        groupUrl: input.groupUrl,
        syncType: input.syncType,
        status: "running",
      });
      // Simulate async sync completion
      setTimeout(async () => {
        const postsFound = Math.floor(Math.random() * 15) + 3;
        const postsImported = Math.floor(Math.random() * postsFound);
        await db.updateSyncLog(logId, {
          postsFound,
          postsImported,
          status: "completed",
        });
      }, 3000);
      return { logId, message: "Sync started" };
    }),
  }),

  // ─── Admin ───────────────────────────────────────────────────────────────
  admin: router({
    stats: adminProcedure.query(async () => {
      return db.getAdminStats();
    }),
  }),
});

export type AppRouter = typeof appRouter;
