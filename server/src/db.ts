import { PrismaClient } from '@prisma/client'

// In development the global object is used to preserve a single Prisma instance
// across hot‑reloads. See https://www.prisma.io/docs/guides/database/connecting#avoiding-too-many-connections for more.
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// Use this module to access the Prisma client throughout the application. The
// instance will only be created once in development, preventing "too many
// connections" errors.