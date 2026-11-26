# Alfizar Studio — Creative Digital Agency Platform

Platform pemesanan jasa digital kreatif full-stack yang terdiri dari **Website Publik**, **Customer Dashboard**, dan **Admin Dashboard** dengan CRUD lengkap, keamanan Row Level Security (RLS), transaksi RPC PostgreSQL, serta private file storage berbasis Signed URL.

## Tech Stack

- **Frontend:** React 18, Vite 6, TypeScript (Strict Mode), Tailwind CSS, React Router v6
- **State & Forms:** TanStack Query v5, React Hook Form, Zod
- **UI & Analytics:** Lucide React, Recharts
- **Backend & Database:** Supabase PostgreSQL, Supabase Auth, Supabase Storage (Private + Public buckets)
- **Deployment:** Vercel (`vercel.json` SPA routing + security headers)

---

## Arsitektur Folder

```text
alfizar-studio/
├── supabase/migrations/
│   ├── 001_initial_schema.sql        # 14 tabel utama + enum + index + constraint + trigger
│   ├── 002_rls_policies.sql          # RLS seluruh tabel + helper role + anti-tampering trigger
│   ├── 003_rpc_and_storage.sql       # Generator AS-YYYY-XXXXX, RPC transaksi, Storage buckets & policies
│   └── 004_seed_initial_content.sql  # Konten awal CMS, settings studio & kategori dasar
├── src/
│   ├── config/env.ts                 # Validasi env dengan Zod (hanya anon key)
│   ├── lib/                          # supabase.ts, queryClient.ts, storage.ts (Signed URL), utils.ts
│   ├── types/                        # database.ts, common.ts
│   ├── schemas/index.ts              # Seluruh skema validasi Zod
│   ├── components/
│   │   ├── ui/                       # Design system (Button, Input, DataTable, Modal, ConfirmDialog, Toast, dll.)
│   │   └── layout/                   # PublicLayout, DashboardLayout, ProtectedRoute
│   └── features/
│       ├── auth/                     # AuthContext, LoginPage, RegisterPage
│       ├── public/                   # Landing, Services, ServiceDetail, Portfolio, About, Testimonials, Contact
│       ├── booking/                  # BookingPage (RPC + Promo + Private Upload), BookingSuccessPage
│       ├── customer/                 # Overview, My Orders, Order Detail, Tracking, Payments, Profile, Notifications
│       └── admin/                    # Analytics + 12 modul CRUD (Orders, Payments, Services, Categories, Packages, Customers, Portfolio, Testimonials, Promotions, Content, Admin Users, Settings)
├── vercel.json
└── .env.example
```

---

## Konfigurasi & Menjalankan Secara Lokal

### 1. Install Dependencies

```bash
npm install
```

### 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env` lalu isi kredensial proyek Supabase Anda:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_APP_NAME=Alfizar Studio
VITE_APP_URL=http://localhost:5173
VITE_WHATSAPP_NUMBER=6281234567890
VITE_STUDIO_EMAIL=hello@alfizarstudio.com
```

> **Keamanan:** Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` pada file `.env` frontend atau kode React.

### 3. Jalankan SQL Migrations di Supabase

Buka **Supabase Dashboard → SQL Editor** dan jalankan keempat file migrasi secara berurutan:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_policies.sql`
3. `supabase/migrations/003_rpc_and_storage.sql`
4. `supabase/migrations/004_seed_initial_content.sql`

### 4. Bootstrap Akun Super Admin Pertama

1. Daftarkan akun pertama melalui halaman `/register` pada aplikasi (atau melalui Supabase Auth Users).
2. Jalankan SQL berikut di **Supabase SQL Editor** dengan email akun Anda:

```sql
INSERT INTO public.admin_users (user_id, role, is_active)
SELECT id, 'super_admin', TRUE
FROM public.profiles
WHERE email = 'admin@alfizarstudio.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin', is_active = TRUE;
```

Setelah itu login kembali, maka menu **Admin Panel** (`/admin`) dan **Admin User Management** (`/admin/users`) akan aktif otomatis.

### 5. Jalankan Development Server, Test, dan Build

```bash
npm run dev      # Menjalankan aplikasi di http://localhost:5173
npm run lint     # Pengecekan TypeScript strict mode
npm run test     # Menjalankan unit test Vitest
npm run build    # Production build (tsc -b && vite build)
```

---

## Arsitektur Keamanan

- **Row Level Security (RLS):** Aktif pada seluruh 14 tabel (`profiles`, `admin_users`, `categories`, `services`, `packages`, `orders`, `order_files`, `order_status_history`, `payments`, `portfolio`, `testimonials`, `promotions`, `site_contents`, `notifications`).
- **Isolasi Pelanggan:** Customer hanya bisa membaca dan mengunggah file pada pesanan miliknya sendiri.
- **Anti-Tampering Triggers:** Trigger database `guard_order_customer_update` dan `guard_payment_customer_update` memblokir pelanggan mengubah `final_price`, `quoted_price`, `payment_status`, `status`, maupun memverifikasi pembayaran sendiri.
- **Atomic Booking & Order Number:** Nomor `AS-YYYY-XXXXX` dibuat secara atomik melalui fungsi `generate_order_number()` di dalam RPC `create_booking_order`.
- **Private Storage + Signed URL:** Bucket `order-files` dan `payment-proofs` bersifat privat (`public = false`) dan hanya diakses lewat `createSignedUrl()`.

---

## Deployment ke Vercel

1. Push repository ke GitHub/GitLab/Bitbucket.
2. Import project di [Vercel](https://vercel.com).
3. Framework preset otomatis terdeteksi sebagai **Vite** (menggunakan `vercel.json` yang sudah menyediakan SPA rewrite & security headers).
4. Tambahkan seluruh environment variables dari `.env.example` di **Vercel Project Settings → Environment Variables**.
5. Klik **Deploy**.
