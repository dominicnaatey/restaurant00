import { NextResponse, NextRequest } from 'next/server'
import { getIO } from '../../../../../lib/socket-server'

export async function POST(_: NextRequest, context: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await context.params
  const io = getIO()
  io.emit('invoice:ready', { sessionId })
  return NextResponse.json({ ok: true })
}