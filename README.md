# 🎮 FindMate — Gaming Teammate Finder

**FindMate** adalah platform web untuk membantu para gamer menemukan teman bermain (*teammate*) berdasarkan **game**, **rank**, **role**, dan **waktu bermain**. Dilengkapi dengan fitur chat real-time, sistem reputasi, dan panel administrasi.

---

## 🛠️ Tech Stack

| Kategori | Teknologi |
|----------|-----------|
| **Framework** | Next.js 16 (App Router, React Server Components) |
| **Bahasa** | TypeScript |
| **Styling** | Tailwind CSS v4 (Oxide Engine) |
| **Komponen UI** | Shadcn/UI, Radix UI, Lucide Icons |
| **Animasi** | Framer Motion |
| **Database** | PostgreSQL (Neon Cloud) |
| **ORM** | Prisma Client |
| **Autentikasi** | NextAuth.js v5 (Auth.js) — Credentials + Google OAuth |
| **Real-Time** | Pusher (WebSocket) |
| **State Management** | Zustand (Client State), TanStack Query (Server State) |
| **File Upload** | UploadThing |
| **Email** | Nodemailer (Verifikasi Email) |
| **Validasi** | Zod + React Hook Form |
| **Chart** | Recharts |

---

## ✨ Fitur Utama

### 👤 User
- **Registrasi & Login** — Email/Password dengan verifikasi email, atau Google OAuth
- **Profil Pengguna** — Foto profil, bio, preferensi game, status online, area navigasi pengaturan profile clean dengan bottom safe area padding
- **Pencarian Teammate** — Filter berdasarkan game, rank, role, waktu bermain, dan rating. Filter game otomatis mengikuti preference utama user, serta disembunyikan dalam Dialog collapsible yang compact untuk mobile
- **Permintaan Pertemanan** — Kirim/terima/tolak permintaan
- **Chat Privat** — Pesan real-time antar pengguna dengan fitur kirim gambar hingga 5 file sekaligus, caption teks, dan layout chatroom full-screen
- **Chat Global** — Ruang obrolan publik untuk semua pengguna dengan layout full-screen
- **Preview Profil Responsif** — Tap avatar user lain di chat untuk melihat profil dalam modal Dialog di mobile, atau hover di desktop (HoverCard)
- **Review & Rating** — Beri ulasan dan rating reputasi setelah bermain bersama
- **Laporan Pengguna** — Laporkan pelanggaran

### 🛡️ Admin
- **Dashboard Statistik** — Ringkasan data pengguna, game, dan laporan
- **Manajemen Pengguna** — Ban/unban, lihat detail pengguna
- **Manajemen Laporan** — Review, resolve, atau dismiss laporan
- **Live Chat Support** — Sistem inbox untuk obrolan langsung dengan pengguna (mendukung penerimaan multi-gambar dengan penataan grid).
- **Moderasi Chat Global** — Hapus pesan yang melanggar
- **Admin Branding** — Efek visual khusus (animasi teks gradien bercahaya & *dark matter border*) untuk identitas admin

---

## 📁 Struktur Proyek

```
findmate/
├── app/                    # Next.js App Router
│   ├── (admin)/            # Route group: Halaman admin
│   ├── (auth)/             # Route group: Login & Register
│   ├── (dashboard)/        # Route group: Halaman utama user
│   │   ├── chat/           # Chat privat
│   │   ├── dashboard/      # Dashboard user
│   │   ├── find/           # Pencarian teammate
│   │   ├── global-chat/    # Chat publik
│   │   ├── notifications/  # Notifikasi
│   │   └── profile/        # Profil pengguna
│   ├── api/                # API Routes
│   │   ├── admin/          # API admin (stats, users, reports, inbox)
│   │   ├── auth/           # API autentikasi (register, verify)
│   │   ├── chat/           # API pesan privat
│   │   ├── friend/         # API permintaan pertemanan
│   │   ├── games/          # API data game
│   │   ├── global-chat/    # API chat global
│   │   ├── reports/        # API laporan
│   │   ├── reviews/        # API review
│   │   └── users/          # API pengguna & preferensi
│   └── setup-profile/      # Setup profil awal
├── components/             # Komponen React
│   ├── forms/              # Komponen form
│   ├── ui/                 # Komponen Shadcn/UI
│   └── ...                 # Komponen fitur (chat, report, review, dll.)
├── hooks/                  # Custom React hooks
├── lib/                    # Konfigurasi (auth, prisma, pusher, mail)
├── prisma/                 # Schema database & seed data
├── store/                  # Zustand stores (chat, filter, notification, presence)
├── types/                  # TypeScript type definitions
└── utils/                  # Utility functions
```

---

## 🚀 Cara Menjalankan

### Prasyarat
- **Node.js** v18+
- **PostgreSQL** (menggunakan Neon Cloud)
- Akun **Pusher** (untuk real-time chat)
- Akun **UploadThing** (untuk upload gambar)
- Akun **Google Cloud** (untuk OAuth — opsional)

### 1. Clone & Install

```bash
git clone <repository-url>
cd findmate
npm install
```

### 2. Konfigurasi Environment

Salin `.env.example` atau buat file `.env` dengan isi:

```env
# Database - PostgreSQL (Neon Cloud)
DATABASE_URL="postgresql://neondb_owner:<password>@<ep-host>.neon.tech/neondb?sslmode=require"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<secret-minimal-32-karakter>"

# Google OAuth (opsional)
GOOGLE_CLIENT_ID="<google-client-id>"
GOOGLE_CLIENT_SECRET="<google-client-secret>"

# Pusher
NEXT_PUBLIC_PUSHER_APP_KEY="<pusher-app-key>"
NEXT_PUBLIC_PUSHER_CLUSTER="<pusher-cluster>"
PUSHER_APP_ID="<pusher-app-id>"
PUSHER_SECRET="<pusher-secret>"

# UploadThing
UPLOADTHING_TOKEN="<uploadthing-token>"

# Email (Nodemailer)
EMAIL_USER="<email>"
EMAIL_PASS="<app-password>"
```

### 3. Setup Database

Proyek ini menggunakan **Neon Cloud** (PostgreSQL cloud). Pastikan `DATABASE_URL` sudah dikonfigurasi dengan benar.

```bash
# Sinkronkan schema ke database
npx prisma db push

# Isi data awal (admin, games, roles, ranks)
npx prisma db seed
```

### 4. Jalankan Aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

**Akun admin default:**
- Email: `admin@findmate.com`
- Password: `admin123`

---

## 📜 Scripts

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Jalankan development server |
| `npm run build` | Build production |
| `npm run start` | Jalankan production server |
| `npm run db:push` | Sinkronkan schema Prisma ke database |
| `npm run db:seed` | Isi data awal ke database |
| `npm run db:migrate` | Jalankan migrasi database |
| `npm run db:studio` | Buka Prisma Studio (GUI database) |

---

## 🗃️ Database

Proyek ini menggunakan **PostgreSQL** (via Neon Cloud) dengan **Prisma ORM** sebagai query builder.

### Model Utama
- **User** — Data pengguna, profil, dan status
- **Game** — Daftar game (Mobile Legends, Valorant, Dota 2, PUBG Mobile, Free Fire, Apex Legends)
- **GameRole** — Role per game (Tank, Support, dll.)
- **GameRank** — Rank per game (Gold, Diamond, dll.)
- **UserGamePreference** — Preferensi game pengguna
- **FriendRequest** — Permintaan pertemanan (self-referencing)
- **Message** — Pesan privat antar pengguna
- **GlobalMessage** — Pesan di chat publik
- **Review** — Ulasan & rating antar pengguna
- **Report** — Laporan pelanggaran
- **AdminLog** — Log aktivitas admin

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan **skripsi** dan bersifat akademis.
