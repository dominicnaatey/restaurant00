import { NextResponse } from 'next/server'
import { getIO } from '../../../../lib/socket-server'

export async function POST(req: Request) {
  const { sessionId } = await req.json()
  const io = getIO()
  io.emit('invoice:requested', { sessionId })
  return NextResponse.json({ ok: true })
}