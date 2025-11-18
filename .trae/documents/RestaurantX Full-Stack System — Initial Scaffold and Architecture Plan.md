## Scope & Outcomes
- Single Next.js (App Router) monorepo delivering two apps: `restaurant.com` (customer) and `admin.restaurant.com` (admin + waiter)
- Initial project structure, typed components, shared libs, database schema with Drizzle + Neon/Postgres, Cloudflare R2 upload API, Socket.io real-time events
- Role-based auth (customer/waiter/admin) with OTP login for customers, sessionized table ordering, reservations with deposit, invoice generation, and partial payments

## Tech Stack
- Next.js 14 App Router, TypeScript, Tailwind CSS, Shadcn UI
- Database: Neon/Postgres via `@neondatabase/serverless` + Drizzle ORM
- Realtime: Socket.io (Node runtime) with a custom Next server
- Storage: Cloudflare R2 (AWS SDK v3 S3 client)
- Auth: NextAuth (Credentials provider for OTP, and role enforcement)
- Validation: Zod; Forms: React Hook Form; State: React Server Components + client hooks

## Project Structure
- `app/`
  - `(customer)/`
    - `layout.tsx` (brand, mobile-first navbar)
    - `menu/` (list by category; details)
    - `table/` (enter table, join session)
    - `order/` (cart, place orders)
    - `status/` (live order status)
    - `reservations/` (book + pre-order)
    - `history/` (purchase history)
  - `(admin)/`
    - `layout.tsx` (sidebar layout)
    - `dashboard/` (realtime board: by table/status)
    - `orders/` (manage orders lifecycle)
    - `reservations/` (arrivals, no-shows, pre-order trigger)
    - `menu/` (CRUD items, categories, R2 uploads)
    - `tables/` (CRUD tables, QR generation)
    - `invoices/` (generate/print, settle payments)
  - `api/`
    - `auth/` (NextAuth handlers)
    - `r2/upload/` (multipart upload)
    - `socket/` (bootstrap Socket.io server)
    - `menu/` (CRUD routes)
    - `orders/` (create/update/status)
    - `reservations/` (create/pay/arrive)
    - `invoices/` (generate/mark-paid)
- `components/` (shared UI)
- `lib/` (db, auth, socket, r2, otp)
- `utils/` (formatting, currency, qr)
- `hooks/` (client sockets, forms)
- `types/` (DB, API, socket payloads)
- `drizzle/` (schema + migrations)
- `middleware.ts` (domain-based routing)

## Domain Routing (Host-based)
- Use `middleware.ts` to route subdomains to route groups:
  - `admin.restaurant.com` → `/ (admin)` group
  - `restaurant.com` → `/ (customer)` group
- Fallback to route groups directly in dev (no subdomain) via nav links

## Database Schema (Drizzle + Neon/Postgres)
- `users` (id, phone, name, role, created_at)
- `waiters` (id, user_id, active)
- `admins` (id, user_id, active)
- `tables` (id, number, capacity, qr_code_url, active)
- `sessions` (id, table_id, user_id, status: active/ended, opened_at, closed_at)
- `orders` (id, session_id, status: pending/preparing/ready/served, source: walkin/preorder, created_at)
- `order_items` (id, order_id, menu_item_id, title_snapshot, qty, unit_price, notes)
- `reservations` (id, user_id, date, time, guests, status: pending_payment/confirmed/active/no_show/cancelled, deposit_type: fixed/percent, deposit_amount, qr_code_token)
- `reservation_items` (id, reservation_id, menu_item_id, title_snapshot, qty, unit_price)
- `reservation_payments` (id, reservation_id, amount, method, status: pending/succeeded/refunded)
- `menu_items` (id, category_id, title, description, price, image_url, available)
- `categories` (id, name, slug, sort_order)
- `payments` (id, session_id, amount, method, status, created_at)
- `invoices` (id, session_id, total, deposit_deduction, balance, status: ready/paid, pdf_url)
- `notifications` (id, user_id, type, payload, read_at)
- `audit_logs` (id, actor_user_id, action, entity, entity_id, payload, created_at)
- `otps` (id, user_id, phone, code, expires_at, consumed_at)
- Indices on `status`, `created_at`, and foreign keys. Use snapshots in line items to persist titles/prices.

## Auth & Authorization
- NextAuth with Credentials provider for phone OTP
- DB session with cookies; user carries `role: customer|waiter|admin`
- Route protection: `middleware.ts` checks session and restricts `(admin)` to waiter/admin
- Server actions and API enforce role via helper: `requireRole([...])`

## Cloudflare R2 Integration
- AWS SDK v3 S3 client configured for R2 endpoint
- Signed uploads via server API (`POST /api/r2/upload`) accepting multipart, returning public URL
- Bucket public-read or signed URL generation based on policy

## Realtime (Socket.io)
- Bootstrap a singleton `io` attached to the custom Node server (Next prepared app)
- Namespaces/rooms: `table:<table_id>`, `reservation:<id>`, `menu`
- Events
  - Customer → Waiter: `order:new`, `invoice:requested`, `reservation:new`, `reservation:paid`, `reservation:arrived`
  - Waiter → Customer: `order:confirmed`, `order:status_updated`, `invoice:ready`, `session:ended`
  - Admin → All Users: `menu:updated`
- Client hooks in `(customer)` and `(admin)` subscribe to table/reservation rooms

## API Design (Server Actions + REST)
- Use server actions for simple mutations from RSC pages
- REST routes for eventful operations and file uploads
- Endpoints:
  - `POST /api/orders` → create (first requires waiter confirmation)
  - `PATCH /api/orders/:id/status` → update status
  - `POST /api/invoices/request` → mark request, emit socket
  - `POST /api/invoices/:sessionId/generate` → build invoice, emit `invoice:ready`
  - `POST /api/reservations` → create
  - `POST /api/reservations/:id/pay` → deposit
  - `POST /api/reservations/:id/arrive` → activate + pre-order → kitchen
  - `POST /api/menu` / `PUT /api/menu/:id` / `DELETE`
  - `POST /api/r2/upload` → image upload

## UI Pages & Flows
- Customer
  - Menu by category with availability badges
  - Enter table → start session (OTP required on first order)
  - Cart → place order → awaiting confirmation → realtime status updates
  - Request invoice → live notification
  - Reservations: date/time/guests, check tables, optional pre-order, deposit, QR confirmation, arrival scan
  - History: past orders, total spend, favorites
- Admin/Waiter
  - Realtime board: grouped by table/status, new orders and reservation arrivals stream in
  - Order actions: confirm first order, status progression, add custom items
  - Invoices: generate, print, mark payment (cash/MoMo/card), end session
  - Reservations: upcoming, mark arrived, assign tables, no-shows, trigger pre-order
  - Menu management: CRUD items/categories, R2 upload
  - Table management: CRUD tables, QR generation

## Socket Payloads (Types)
- `OrderNewPayload`: `{ sessionId, orderId, items: [...], notes }`
- `OrderStatusPayload`: `{ orderId, status }`
- `InvoiceRequestedPayload`: `{ sessionId }`
- `InvoiceReadyPayload`: `{ sessionId, invoiceId, total, balance }`
- `ReservationNewPayload`: `{ reservationId, date, time, guests }`
- `ReservationPaidPayload`: `{ reservationId, amount }`
- `ReservationArrivedPayload`: `{ reservationId, tableId }`
- `MenuUpdatedPayload`: `{ itemId?, categoryId?, action }`

## QR & No-Show Handling
- Generate QR per reservation (`qr_code_token` encoded)
- Arrival flow: waiter scans → validates token → activates reservation and sends pre-order to kitchen
- No-show: scheduled job checks expirations; mark no-show and optionally keep deposit

## Environment & Secrets
- `.env.local` keys:
  - `DATABASE_URL` (Neon)
  - `NEXTAUTH_SECRET`
  - `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`, `R2_BUCKET`
  - `OTP_PROVIDER` + provider credentials (e.g., SMS)
  - `NEXT_PUBLIC_SOCKET_URL`

## Initialization Steps (Commands)
1. Create Next.js app with TypeScript and App Router
2. Install deps: `tailwindcss`, `@shadcn/ui` CLI, `drizzle-orm`, `@neondatabase/serverless`, `next-auth`, `socket.io`, `socket.io-client`, `zod`, `react-hook-form`, `aws-sdk/client-s3`, `qrcode`
3. Init Tailwind and Shadcn, configure `tailwind.config.js`, theme
4. Configure Drizzle `drizzle.config.ts`, define schema, generate migrations, push to Neon
5. Setup NextAuth credentials provider for OTP, DB adapter via Drizzle
6. Implement `middleware.ts` for host routing and auth gate for `(admin)`
7. Add custom `server/index.ts` to attach Socket.io to Next prepared server; start via `node server/index.ts`
8. Implement `lib/socket.ts` client and server helpers; `hooks/useSocket.ts`
9. Implement R2 upload API and image component using public URLs
10. Scaffold pages, layouts, and server actions for both route groups
11. Wire reservation deposit flow and status transitions; emit sockets accordingly
12. Add basic tests (unit: schema, services; e2e: critical flows)

## Testing & Verification
- Unit tests: helpers (auth, sockets, otp, invoice math)
- Integration: API routes (orders, reservations, invoices)
- E2E (Playwright): customer order, waiter confirmation, status updates, reservation booking/arrival/no-show

## Performance & Security
- Index hot tables; avoid N+1 via Drizzle relations
- Validate inputs via Zod; strict role checks on server-side
- Avoid logging secrets; use signed URLs when bucket is private
- Debounce socket emissions; use rooms per table/reservation

## Deliverables in Initial Scaffold
- Project structure with typed pages/layouts for `(customer)` and `(admin)`
- Drizzle schema + migrations applied to Neon
- NextAuth OTP auth plumbing
- R2 upload API with S3 client configured
- Socket.io server bootstrap + client hooks
- Minimal UI screens: Menu/List, Table Join, Order Cart, Status; Admin Dashboard, Orders, Menu CRUD, Reservations list

## Follow-ups
- Kitchen dashboard page
- Analytics and audit log viewers
- SMS reminders scheduler
- PDF invoice generation and printing integration

Confirm to proceed and I will generate the repository with the structure, core pages, API routes, schema, and realtime wiring, then run verification steps.