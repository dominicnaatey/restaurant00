import type { Config } from 'drizzle-kit'

export default {
  schema: './drizzle/schema.ts',
  out: './drizzle/migrations',
  driver: 'neon',
  dbCredentials: {
    url: process.env.DATABASE_URL || ''
  }
} satisfies Config