import { NextResponse } from 'next/server'
import { createOtpForPhone } from '../../../../lib/otp'

export async function POST(req: Request) {
  const { phone } = await req.json()
  if (!phone) return NextResponse.json({ error: 'phone_required' }, { status: 400 })
  const otp = await createOtpForPhone(phone)
  return NextResponse.json({ success: true })
}