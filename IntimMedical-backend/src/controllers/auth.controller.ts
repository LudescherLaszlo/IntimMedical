import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { env } from "../config/env";
import { ApiError } from "../middleware/errorHandler";

const loginSchema = z.object({
  username: z.string().trim().min(1, "A felhasználónév megadása kötelező."),
  password: z.string().min(1, "A jelszó megadása kötelező."),
});

const AUTH_COOKIE_MAX_AGE_MS = 8 * 60 * 60 * 1000; // 8 hours

function authCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: (env.cookieSecure ? "none" : "lax") as "none" | "lax",
    path: "/",
  };
}

// POST /api/auth/login
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = loginSchema.parse(req.body);

    const admin = await prisma.adminUser.findUnique({ where: { username } });
    if (!admin) {
      throw new ApiError(401, "Hibás felhasználónév vagy jelszó.");
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordMatches) {
      throw new ApiError(401, "Hibás felhasználónév vagy jelszó.");
    }

    const token = jwt.sign({ sub: admin.id, username: admin.username }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn,
    });

    res.cookie(env.cookieName, token, {
      ...authCookieOptions(),
      maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });

    res.json({ username: admin.username });
  } catch (err) {
    if (err instanceof z.ZodError) {
      next(new ApiError(400, err.errors[0]?.message ?? "Érvénytelen kérés."));
      return;
    }
    next(err);
  }
}

// POST /api/auth/logout
export function logout(_req: Request, res: Response) {
  res.clearCookie(env.cookieName, authCookieOptions());
  res.status(204).send();
}

// GET /api/auth/me
export function me(req: Request, res: Response) {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    res.json({ authenticated: false });
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as { username: string };
    res.json({ authenticated: true, username: payload.username });
  } catch {
    res.json({ authenticated: false });
  }
}
