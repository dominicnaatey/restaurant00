import { NextResponse } from 'next/server'
import { getIO } from '../../../../../lib/socket-server'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { status } = await req.json()
  const io = getIO()
  io.emit('order:status_updated', { orderId: params.id, status })
  return NextResponse.json({ ok: true })
}