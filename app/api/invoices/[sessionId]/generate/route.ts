import { NextResponse } from 'next/server'
import { getIO } from '../../../../../../lib/socket-server'

export async function POST(_: Request, { params }: { params: { sessionId: string } }) {
  const io = getIO()
  io.emit('invoice:ready', { sessionId: params.sessionId })
  return NextResponse.json({ ok: true })
}