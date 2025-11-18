import type { ReactNode } from 'react'

export function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border p-4 bg-white">{children}</div>
}

export function CardHeader({ children }: { children: ReactNode }) {
  return <div className="mb-2 font-semibold">{children}</div>
}

export function CardContent({ children }: { children: ReactNode }) {
  return <div>{children}</div>
}