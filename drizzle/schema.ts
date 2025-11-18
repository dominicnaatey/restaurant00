import { pgTable, serial, varchar, integer, boolean, timestamp, numeric, text } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  phone: varchar('phone', { length: 32 }).notNull().unique(),
  name: varchar('name', { length: 128 }),
  role: varchar('role', { length: 16 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const waiters = pgTable('waiters', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  active: boolean('active').default(true).notNull()
})

export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  active: boolean('active').default(true).notNull()
})

export const tables = pgTable('tables', {
  id: serial('id').primaryKey(),
  number: integer('number').notNull().unique(),
  capacity: integer('capacity').notNull(),
  qrCodeUrl: varchar('qr_code_url', { length: 1024 }),
  active: boolean('active').default(true).notNull()
})

export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  tableId: integer('table_id').notNull().references(() => tables.id),
  userId: integer('user_id').references(() => users.id),
  status: varchar('status', { length: 16 }).notNull(),
  openedAt: timestamp('opened_at').defaultNow().notNull(),
  closedAt: timestamp('closed_at')
})

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id').notNull().references(() => sessions.id),
  status: varchar('status', { length: 16 }).notNull(),
  source: varchar('source', { length: 16 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id),
  menuItemId: integer('menu_item_id').notNull(),
  titleSnapshot: varchar('title_snapshot', { length: 256 }).notNull(),
  qty: integer('qty').notNull(),
  unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
  notes: text('notes')
})

export const reservations = pgTable('reservations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  date: varchar('date', { length: 16 }).notNull(),
  time: varchar('time', { length: 16 }).notNull(),
  guests: integer('guests').notNull(),
  status: varchar('status', { length: 20 }).notNull(),
  depositType: varchar('deposit_type', { length: 16 }),
  depositAmount: numeric('deposit_amount', { precision: 10, scale: 2 }),
  qrCodeToken: varchar('qr_code_token', { length: 64 })
})

export const reservationItems = pgTable('reservation_items', {
  id: serial('id').primaryKey(),
  reservationId: integer('reservation_id').notNull().references(() => reservations.id),
  menuItemId: integer('menu_item_id').notNull(),
  titleSnapshot: varchar('title_snapshot', { length: 256 }).notNull(),
  qty: integer('qty').notNull(),
  unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull()
})

export const reservationPayments = pgTable('reservation_payments', {
  id: serial('id').primaryKey(),
  reservationId: integer('reservation_id').notNull().references(() => reservations.id),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  method: varchar('method', { length: 16 }).notNull(),
  status: varchar('status', { length: 16 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 64 }).notNull(),
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  sortOrder: integer('sort_order').default(0).notNull()
})

export const menuItems = pgTable('menu_items', {
  id: serial('id').primaryKey(),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  title: varchar('title', { length: 128 }).notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  imageUrl: varchar('image_url', { length: 1024 }),
  available: boolean('available').default(true).notNull()
})

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id').notNull().references(() => sessions.id),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  method: varchar('method', { length: 16 }).notNull(),
  status: varchar('status', { length: 16 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const invoices = pgTable('invoices', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id').notNull().references(() => sessions.id),
  total: numeric('total', { precision: 10, scale: 2 }).notNull(),
  depositDeduction: numeric('deposit_deduction', { precision: 10, scale: 2 }).default('0').notNull(),
  balance: numeric('balance', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 16 }).notNull(),
  pdfUrl: varchar('pdf_url', { length: 1024 })
})

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  type: varchar('type', { length: 32 }).notNull(),
  payload: text('payload'),
  readAt: timestamp('read_at')
})

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorUserId: integer('actor_user_id').references(() => users.id),
  action: varchar('action', { length: 64 }).notNull(),
  entity: varchar('entity', { length: 64 }).notNull(),
  entityId: integer('entity_id'),
  payload: text('payload'),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const otps = pgTable('otps', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  phone: varchar('phone', { length: 32 }).notNull(),
  code: varchar('code', { length: 6 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  consumedAt: timestamp('consumed_at')
})