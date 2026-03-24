import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // Local auth: login/register using MySQL database
  {
    const { createHash, randomBytes, timingSafeEqual } = await import("crypto");
    const { sdk: authSdk } = await import("./sdk");
    const { COOKIE_NAME, ONE_YEAR_MS } = await import("@shared/const");
    const { getSessionCookieOptions } = await import("./cookies");
    const db = await import("../db");

    function hashPassword(password: string, salt: string): string {
      return createHash("sha256").update(password + salt).digest("hex");
    }

    function verifyPassword(password: string, salt: string, hash: string): boolean {
      const computed = Buffer.from(hashPassword(password, salt), "hex");
      const stored = Buffer.from(hash, "hex");
      if (computed.length !== stored.length) return false;
      return timingSafeEqual(computed, stored);
    }

    // Seed default admin on first run
    (async () => {
      try {
        const count = await db.countUsers();
        if (count === 0) {
          const salt = randomBytes(16).toString("hex");
          const passwordHash = hashPassword("VIsA-doi-moi!26", salt);
          await db.createLocalUser({
            username: "admin",
            passwordHash,
            salt,
            name: "VISA Admin",
            email: "admin@visa-adelaide.dev",
            role: "admin",
          });
          console.log("[Auth] Created default admin → username: admin / password: VIsA-doi-moi!26");
        }
      } catch (err) {
        console.warn("[Auth] Could not seed admin (DB may not be ready):", (err as Error).message);
      }
    })();

    // POST /api/auth/login
    app.post("/api/auth/login", async (req, res) => {
      try {
        const { username, password } = req.body;
        if (!username || !password) {
          res.status(400).json({ error: "Username and password are required" });
          return;
        }

        const user = await db.getUserByUsername(username);
        if (!user || !user.passwordHash || !user.salt) {
          res.status(401).json({ error: "Invalid username or password" });
          return;
        }

        if (!verifyPassword(password, user.salt, user.passwordHash)) {
          res.status(401).json({ error: "Invalid username or password" });
          return;
        }

        const sessionToken = await authSdk.createSessionToken(user.openId, {
          name: user.name || username,
          expiresInMs: ONE_YEAR_MS,
        });
        const cookieOptions = getSessionCookieOptions(req);
        res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
        res.json({ success: true, user: { name: user.name, role: user.role } });
      } catch (error) {
        console.error("[Auth] Login failed:", error);
        res.status(500).json({ error: "Login failed" });
      }
    });

    console.log("[Auth] MySQL auth routes ready (login only)");
  }
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
