/**
 * Local authentication system using a JSON file as the user database.
 * No MySQL or external dependencies needed — just works with a JSON file.
 *
 * Users are stored in ./data/users.json with hashed passwords.
 */
import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

export type LocalUser = {
  id: number;
  username: string;
  passwordHash: string;
  salt: string;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(password + salt).digest("hex");
}

function verifyPassword(password: string, salt: string, hash: string): boolean {
  const computed = Buffer.from(hashPassword(password, salt), "hex");
  const stored = Buffer.from(hash, "hex");
  if (computed.length !== stored.length) return false;
  return timingSafeEqual(computed, stored);
}

// ─── File DB ──────────────────────────────────────────────────────────────────

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readUsers(): LocalUser[] {
  ensureDataDir();
  if (!existsSync(USERS_FILE)) {
    writeFileSync(USERS_FILE, "[]", "utf-8");
    return [];
  }
  try {
    return JSON.parse(readFileSync(USERS_FILE, "utf-8"));
  } catch {
    return [];
  }
}

function writeUsers(users: LocalUser[]) {
  ensureDataDir();
  writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function findUserByUsername(username: string): LocalUser | undefined {
  return readUsers().find(u => u.username.toLowerCase() === username.toLowerCase());
}

export function findUserById(id: number): LocalUser | undefined {
  return readUsers().find(u => u.id === id);
}

export function registerUser(
  username: string,
  password: string,
  name: string,
  email: string,
  role: "user" | "admin" = "user"
): { success: true; user: LocalUser } | { success: false; error: string } {
  const users = readUsers();

  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, error: "Username already exists" };
  }

  if (password.length < 4) {
    return { success: false, error: "Password must be at least 4 characters" };
  }

  const salt = randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);
  const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;

  const newUser: LocalUser = {
    id: nextId,
    username,
    passwordHash,
    salt,
    name,
    email,
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);

  return { success: true, user: newUser };
}

export function authenticateUser(
  username: string,
  password: string
): { success: true; user: LocalUser } | { success: false; error: string } {
  const user = findUserByUsername(username);

  if (!user) {
    return { success: false, error: "Invalid username or password" };
  }

  if (!verifyPassword(password, user.salt, user.passwordHash)) {
    return { success: false, error: "Invalid username or password" };
  }

  return { success: true, user };
}

// ─── Seed default admin on first run ──────────────────────────────────────────
export function seedDefaultAdmin() {
  const users = readUsers();
  if (users.length === 0) {
    const result = registerUser("admin", "admin123", "VISA Admin", "admin@visa-adelaide.dev", "admin");
    if (result.success) {
      console.log("[Local Auth] Created default admin account → username: admin / password: admin123");
    }
  }
}
