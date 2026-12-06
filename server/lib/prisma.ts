import { PrismaClient } from "../app/generated/prisma/client";
import { withAccelerate } from "@prisma/extension-accelerate";
import path from "node:path";

// On Vercel the build path is gone at runtime, so point Prisma at the engine
// that outputFileTracingIncludes copied next to the generated client.
if (process.env.VERCEL && !process.env.PRISMA_QUERY_ENGINE_LIBRARY) {
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = path.join(
    process.cwd(),
    "app/generated/prisma/libquery_engine-rhel-openssl-3.0.x.so.node",
  );
}

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

// Prisma Accelerate / Prisma Postgres URLs start with "prisma://" or
// "prisma+postgres://". Any other Postgres URL (Neon, Supabase, ...) connects directly.
const url = process.env.DATABASE_URL ?? "";
const usesAccelerate = url.startsWith("prisma://") || url.startsWith("prisma+postgres://");

const createClient = () =>
  usesAccelerate
    ? (new PrismaClient().$extends(withAccelerate()) as unknown as PrismaClient)
    : new PrismaClient();

const prisma = globalForPrisma.prisma || createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
