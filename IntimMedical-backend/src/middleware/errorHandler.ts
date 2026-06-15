import { NextFunction, Request, Response } from "express";

/**
 * A typed error that carries an HTTP status code. Throw this (or pass it to
 * `next()`) from controllers/services to return a specific status code and
 * message to the client.
 */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Az erőforrás nem található." });
}

// Express recognizes this as an error-handling middleware because it takes
// four arguments. It must be registered last, after all routes.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Váratlan szerverhiba történt." });
}
