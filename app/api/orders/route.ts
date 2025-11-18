import { NextResponse } from 'next/server'
import { getIO } from '../../../lib/socket-server'

export async function POST(req: Request) {
  const body = await req.json()
  const io = getIO()
  io.emit('order:new', body)
  return NextResponse.json({ ok: true })
}