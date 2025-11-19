import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import * as schema from '../drizzle/schema'

let cached: ReturnType<typeof drizzle> | null = null

export function getDb() {
  if (cached) return cached
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL not set')
  const connection = neon(url)
  cached = drizzle(connection, { schema })
  return cached
}

export { schema }