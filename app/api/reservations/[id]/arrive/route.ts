import { NextResponse, NextRequest } from 'next/server'
import { getIO } from '../../../../../lib/socket-server'

export async function POST(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const io = getIO()
  io.emit('reservation:arrived', { reservationId: id })
  return NextResponse.json({ ok: true })
}