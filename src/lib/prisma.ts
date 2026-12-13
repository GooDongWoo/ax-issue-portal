import { PrismaClient } from "@prisma/client";

/**
 * PrismaClient singleton pattern for Next.js development mode.
 *
 * Next.js Hot Module Replacement (HMR) re-evaluates modules on save; caching
 * the instance on `globalThis` prevents opening too many database connections.
 */
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
