import { PrismaClient } from "@prisma/client";

// A single shared Prisma client instance. For a low-traffic site like this
// one, a single PrismaClient (with its built-in connection pool) is plenty.
export const prisma = new PrismaClient();
