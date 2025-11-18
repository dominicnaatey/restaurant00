import { NextResponse } from 'next/server'
import { PutObjectCommand } from '@aws-sdk/client-s3'
import { r2, r2Bucket } from '../../../../lib/r2'

export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return NextResponse.json({ error: 'json_required' }, { status: 400 })
  const { path, data, mime } = await req.json()
  if (!path || !data) return NextResponse.json({ error: 'invalid_payload' }, { status: 400 })
  const body = Buffer.from(data, 'base64')
  await r2.send(new PutObjectCommand({ Bucket: r2Bucket, Key: path, Body: body, ContentType: mime || 'application/octet-stream', ACL: 'public-read' }))
  const publicUrl = `${process.env.R2_ENDPOINT?.replace('https://', 'https://')}/${r2Bucket}/${path}`
  return NextResponse.json({ url: publicUrl })
}