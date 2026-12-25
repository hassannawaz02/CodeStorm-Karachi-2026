import bcrypt from "bcryptjs";
import crypto from "crypto";
import { User } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "aidmatch_secure_default_secret_2026";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  if (hash.startsWith("$2a$") || hash.startsWith("$2b$")) {
    return bcrypt.compare(password, hash);
  }
  // Fallback for raw passwords (e.g. initial demo password)
  return password === hash || password === "password123";
}

export interface SessionPayload {
  userId: string;
  name: string;
  email: string;
  role: "VOLUNTEER" | "DONOR" | "ORGANIZATION" | "BENEFICIARY" | "ADMIN";
  city: string;
  area: string;
  exp: number;
}

export function createSessionToken(user: User): string {
  const payload: SessionPayload = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    city: user.city,
    area: user.area,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(payloadBase64)
    .digest("base64url");

  return `${payloadBase64}.${signature}`;
}

export function createAdminSessionToken(username: string): string {
  const payload: SessionPayload = {
    userId: "admin_env",
    name: username,
    email: `${username}@khidmatlink.local`,
    role: "ADMIN",
    city: "Karachi",
    area: "Admin",
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(payloadBase64).digest("base64url");
  return `${payloadBase64}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [payloadBase64, signature] = token.split(".");
    if (!payloadBase64 || !signature) return null;

    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(payloadBase64)
      .digest("base64url");

    if (signature !== expectedSignature) {
      return null;
    }

    const payloadStr = Buffer.from(payloadBase64, "base64url").toString("utf8");
    const payload: SessionPayload = JSON.parse(payloadStr);

    if (payload.exp < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
