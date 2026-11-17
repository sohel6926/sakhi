import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { User } from "@prisma/client";
import { config } from "./config.js";
import { prisma } from "./db.js";
import { HttpError } from "./http.js";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export function signToken(userId: string) {
  return jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: "90d" });
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) throw new HttpError(401, "Please sign in");
    const payload = jwt.verify(token, config.jwtSecret) as { sub: string };
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new HttpError(401, "Account not found");
    req.user = user;
    next();
  } catch (e) {
    next(e instanceof HttpError ? e : new HttpError(401, "Session expired, please sign in again"));
  }
}

export function me(req: Request): User {
  if (!req.user) throw new HttpError(401, "Please sign in");
  return req.user;
}

/** Selling, hosting, urgent help and DMs are locked until face + ID verification passes. */
export function requireVerified(req: Request, _res: Response, next: NextFunction) {
  const u = me(req);
  if (u.verification !== "VERIFIED") {
    return next(new HttpError(403, "This unlocks once your verification is complete (usually 2–4 hours).", "NOT_VERIFIED"));
  }
  next();
}

export function requireCommunity(req: Request): string {
  const u = me(req);
  if (!u.communityId) throw new HttpError(400, "Pick your community first", "NO_COMMUNITY");
  return u.communityId;
}

export function publicUser(u: Pick<User, "id" | "name" | "tower" | "occupation" | "verification">) {
  // Flat number and phone are never exposed to other users.
  return { id: u.id, name: u.name, tower: u.tower, occupation: u.occupation, verified: u.verification === "VERIFIED" };
}
