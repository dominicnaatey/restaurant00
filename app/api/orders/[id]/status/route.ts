import { NextResponse, NextRequest } from 'next/server'
import { getIO } from '../../../../../lib/socket-server'

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { status } = await req.json()
  const { id } = await context.params
  const io = getIO()
  io.emit('order:status_updated', { orderId: id, status })
  return NextResponse.json({ ok: true })
}