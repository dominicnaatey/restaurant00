import { getDb, schema } from './db'

export async function createOtpForPhone(phone: string, ttlMinutes = 5) {
  const code = String(Math.floor(100000 + Math.random() * 900000))
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000)
  const db = getDb()
  await db.insert(schema.otps).values({ phone, code, expiresAt })
  return { code, expiresAt }
}