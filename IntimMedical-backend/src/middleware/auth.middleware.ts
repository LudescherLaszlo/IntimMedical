import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AuthPayload {
  sub: string;
  username: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: AuthPayload;
    }
  }
}

/**
 * Protects admin-only routes. Reads the JWT from the http-only cookie set
 * during login, verifies it, and attaches the decoded payload to
 * `req.admin`. Responds with 401 if the cookie is missing or invalid.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    res.status(401).json({ error: "Nincs bejelentkezve." });
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthPayload;
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ error: "Érvénytelen vagy lejárt bejelentkezés." });
  }
}
