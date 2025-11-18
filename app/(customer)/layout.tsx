import type { ReactNode } from 'react'

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="p-4 border-b">
        <div className="font-semibold">RestaurantX</div>
      </header>
      <main className="p-4">{children}</main>
    </div>
  )
}