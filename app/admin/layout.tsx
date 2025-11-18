import type { ReactNode } from 'react'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr]">
      <aside className="border-r p-4">
        <div className="font-semibold mb-4">RestaurantX Admin</div>
        <nav className="space-y-2 text-sm">
          <a href="/admin/dashboard" className="block">Dashboard</a>
          <a href="/admin/orders" className="block">Orders</a>
          <a href="/admin/reservations" className="block">Reservations</a>
          <a href="/admin/menu" className="block">Menu</a>
          <a href="/admin/tables" className="block">Tables</a>
          <a href="/admin/invoices" className="block">Invoices</a>
        </nav>
      </aside>
      <main className="p-6">{children}</main>
    </div>
  )
}