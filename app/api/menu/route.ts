import { NextResponse } from 'next/server'
import { getIO } from '../../../lib/socket-server'

export async function POST(req: Request) {
  const io = getIO()
  const body = await req.json()
  io.emit('menu:updated', { action: 'create', ...body })
  return NextResponse.json({ ok: true })
}

export async function PUT(req: Request) {
  const io = getIO()
  const body = await req.json()
  io.emit('menu:updated', { action: 'update', ...body })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const io = getIO()
  const body = await req.json()
  io.emit('menu:updated', { action: 'delete', ...body })
  return NextResponse.json({ ok: true })
}