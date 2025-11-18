import NextAuth from 'next-auth'
import type { NextAuthOptions } from 'next-auth'
import type { Session } from 'next-auth'
import type { JWT } from 'next-auth/jwt'
import Credentials from 'next-auth/providers/credentials'
import { db, schema } from './db'
import { eq, and } from 'drizzle-orm'

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      name: 'Phone OTP',
      credentials: {
        phone: { label: 'Phone', type: 'text' },
        code: { label: 'Code', type: 'text' }
      },
      authorize: async (credentials) => {
        if (!credentials?.phone || !credentials?.code) return null
        const [otp] = await db.select().from(schema.otps).where(and(eq(schema.otps.phone, credentials.phone), eq(schema.otps.code, credentials.code)))
        if (!otp) return null
        const now = new Date()
        if (otp.expiresAt && new Date(otp.expiresAt) < now) return null
        const [userExisting] = await db.select().from(schema.users).where(eq(schema.users.phone, credentials.phone))
        let userId = userExisting?.id
        if (!userId) {
          const inserted = await db.insert(schema.users).values({ phone: credentials.phone, role: 'customer' }).returning({ id: schema.users.id })
          userId = inserted[0]?.id
        }
        if (!userId) return null
        await db.update(schema.otps).set({ consumedAt: new Date() }).where(eq(schema.otps.id, otp.id))
        return { id: String(userId), name: userExisting?.name || credentials.phone, phone: credentials.phone, role: userExisting?.role || 'customer' }
      }
    })
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: any }) {
      if (user) {
        token.role = (user as any).role || 'customer'
        token.phone = (user as any).phone
      }
      return token
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      ;(session as any).role = (token as any).role
      ;(session as any).phone = (token as any).phone
      return session
    }
  }
}

export const { handlers: authHandlers } = NextAuth(authOptions as any)