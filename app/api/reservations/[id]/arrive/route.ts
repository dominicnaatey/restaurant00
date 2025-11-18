import { NextResponse } from 'next/server'
import { getIO } from '../../../../../../lib/socket-server'

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const io = getIO()
  io.emit('reservation:arrived', { reservationId: params.id })
  return NextResponse.json({ ok: true })
}