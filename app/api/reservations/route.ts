import { NextResponse } from 'next/server'
import { getIO } from '../../../lib/socket-server'

export async function POST(req: Request) {
  const payload = await req.json()
  const io = getIO()
  io.emit('reservation:new', payload)
  return NextResponse.json({ ok: true })
}