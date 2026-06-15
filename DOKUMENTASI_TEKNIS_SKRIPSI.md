# Dokumentasi Teknis Mendalam Proyek FindMate (Bahan Skripsi)

Dokumen ini disusun untuk memberikan pemahaman teknis tingkat tinggi dan mendalam mengenai arsitektur, mekanisme internal, keputusan desain, dan implementasi sistem FindMate.

---

## 1. Spesifikasi Tech Stack & Tujuan Penggunaan

Sistem FindMate memanfaatkan ekosistem web modern untuk memastikan keandalan, skalabilitas, dan responsivitas real-time. Berikut adalah rincian teknologi (*technology stack*) yang digunakan beserta tujuan spesifik penggunaannya dalam proyek ini:

| Kategori | Teknologi | Versi | Tujuan Penggunaan dalam Proyek |
|---|---|---|---|
| **Core Framework** | **Next.js** | `16.2.3` | Kerangka kerja utama berbasis React untuk menangani perutean (*file-based routing*), perenderan hibrida (Server-Side Rendering / Client-Side Rendering), dan optimalisasi performa halaman via *React Server Components* (RSC). |
| **UI Library** | **React** | `19.2.4` | Pustaka dasar untuk membangun antarmuka pengguna berbasis komponen (*component-driven UI*) secara deklaratif dan reaktif. |
| **Programming Language** | **TypeScript** | `^5` | Menyediakan fitur pengecekan tipe statis (*static typing*) untuk mencegah kesalahan logika selama pengembangan dan meningkatkan keandalan kode. |
| **Styling & Design** | **Tailwind CSS** | `^4` | Mesin utilitas CSS berkinerja tinggi (ditenagai Oxide compiler) untuk mendesain antarmuka responsif tanpa menulis berkas CSS mentah yang besar. |
| **Database ORM** | **Prisma Client & CLI** | `^5.22.0` | Pembuat kueri (*query builder*) bertipe aman (*type-safe*) untuk menghubungkan, memetakan skema, dan memproses data dari PostgreSQL tanpa SQL manual. |
| **Database Engine** | **PostgreSQL** | *(Neon/Vercel)* | Sistem manajemen basis data relasional utama untuk menyimpan profil pengguna, relasi pertemanan, kriteria mabar, chat, laporan, dan audit log dengan kepatuhan ACID. |
| **Authentication Service** | **NextAuth.js (Auth.js)** | `^5.0.0-beta.30` | Pustaka pengaman akses untuk memproses login pengguna (kredensial sandi maupun Google OAuth) menggunakan token JWT terenkripsi yang disimpan secara aman di cookie HTTP-Only. |
| **State Management** | **Zustand** | `^5.0.12` | Pustaka manajemen state klien global yang sangat ringan untuk mengelola status kehadiran online real-time dan mempertahankan filter kriteria pencarian teman. |
| **Server State Manager** | **TanStack Query (React Query)** | `^5.96.2` | Pengendali caching, sinkronisasi data database, dan revalidasi data latar belakang pada sisi klien untuk mereduksi beban request HTTP API yang redundan. |
| **Real-Time Pub/Sub** | **Pusher & Pusher JS** | `^5.3.3` / `^8.5.0` | Layanan berbasis WebSocket untuk menyalurkan data pesan obrolan chat dan notifikasi langsung (*real-time pushing*) ke browser tujuan dalam hitungan milidetik. |
| **Cloud File Storage** | **UploadThing** | `^7.7.4` | Solusi penyimpanan berkas cloud *serverless* terotentikasi untuk mengunggah dan menyajikan foto profil serta aset gambar chat secara terpisah dari server utama. |
| **Email Transactor** | **Nodemailer** | `^8.0.6` | Pengirim email verifikasi registrasi akun via SMTP server terenkripsi untuk memitigasi pendaftaran akun palsu (bot). |
| **Cryptography** | **bcryptjs** | `^3.0.3` | Pustaka pengacakan kata sandi menggunakan algoritma salting dan hashing satu arah untuk melindungi kredensial akun pengguna dari kebocoran data. |
| **Data Validation** | **Zod** | `^4.3.6` | Validator skema runtime tipe-aman untuk memverifikasi keabsahan input form di sisi klien dan payload request API di sisi server. |
| **Animations** | **Framer Motion** | `^12.38.0` | Library animasi deklaratif untuk menghadirkan mikro-interaksi responsif, transisi status visual, dan efek transisi halaman. |

---

## 2. Arsitektur Frontend & UI Engineering

### A. Next.js 16 & React 19 (App Router Architecture)
FindMate dibangun di atas **Next.js 16.2.3** dan **React 19.2.4**. Pemilihan versi ini didasarkan pada stabilitas fitur **React Server Components (RSC)** dan model rendering hybrid di sisi server (SSR/ISR) dan klien (CSR).

#### 1. React Server Components (RSC) vs Client Components
Sistem menerapkan pembagian komponen secara ketat berdasarkan prinsip minimalisasi beban JavaScript pada peramban klien:
*   **Server Components (Default):** Halaman layout utama (seperti [layout.tsx](file:///d:/Findmate/app/%28dashboard%29/layout.tsx)) dan halaman dashboard statis dirender seluruhnya di sisi server. Komponen ini memiliki akses langsung ke database melalui Prisma ORM tanpa memerlukan API tambahan, sehingga mengeliminasi *latency* jaringan internal.
*   **Client Components (`"use client"`):** Komponen interaktif (seperti form filter, kotak obrolan, dan tombol interaksi) dideklarasikan menggunakan direktif `"use client"`. Komponen ini dihidrasi (*hydrated*) di sisi browser untuk menangani state lokal React, event handler, dan API bawaan browser.
*   **Pemisahan Boundary:** Data dari Server Components dilewatkan ke Client Components melalui *serialization properties* (props), memastikan *initial page load* tetap cepat dan ramah SEO (Search Engine Optimization).

#### 2. File-Based Routing & Route Groups
Next.js menggunakan sistem rute berbasis struktur folder di dalam direktori `app/`:
*   **Route Groups:** Penggunaan folder bertanda kurung seperti `(dashboard)` dan `(admin)` memungkinkan pemisahan tata letak (*layouting*) tanpa memengaruhi URI rute. Rute `/dashboard` dan `/admin` memiliki struktur UI pembungkus yang berbeda (sidebar player vs sidebar admin panel).
*   **Dynamic Routes:** Rute dinamis seperti `app/(dashboard)/chat/page.tsx` menggunakan URL parameter untuk menentukan konteks percakapan dengan pengguna lain secara reaktif.
*   **Server-side Redirects:** Menggunakan fungsi `redirect` dari `next/navigation` untuk menangani pembatasan akses sebelum siklus rendering HTML selesai dijalankan di server.

---

### B. Tailwind CSS v4 & Styling
Aplikasi ini mengadopsi **Tailwind CSS v4** yang ditenagai oleh mesin kompilasi baru bernama **Oxide**.

#### 1. Cara Kerja & Konfigurasi CSS-First
Berbeda dengan Tailwind v3 yang membutuhkan berkas konfigurasi JavaScript (`tailwind.config.js`), v4 menggunakan pendekatan *CSS-first*:
*   Konfigurasi tema, ekstensi warna, dan animasi dideklarasikan secara deklaratif menggunakan direktif `@theme` langsung di dalam berkas CSS utama ([app/globals.css](file:///d:/Findmate/app/globals.css)).
*   Menggunakan variabel CSS murni (*custom properties*) sehingga perubahan tema (seperti *dark mode*) dapat dikelola langsung lewat DOM tanpa memerlukan restyling JavaScript secara dinamis.

#### 2. Optimasi Mesin Oxide & JIT (Just-In-Time)
*   Oxide ditulis dalam Rust, menghasilkan kompilasi CSS 10x lebih cepat dibanding versi lama berbasis PostCSS JavaScript.
*   Melakukan pemindaian statis (*static analysis*) pada seluruh berkas `.tsx` untuk memetakan class Tailwind yang digunakan, mengeliminasi class yang tidak terpakai, sehingga ukuran berkas CSS akhir berkisar di bawah 20KB.

---

### C. Advanced UI & Animation (Admin Branding & Shadcn/UI)
Visual FindMate dirancang dengan nuansa premium guna meningkatkan daya tarik interaksi (*user engagement*):
*   **CSS Animations & Keyframes:** Implementasi efek teks bersinar (*text shine*) menggunakan properti `@keyframes textShine` di dalam file global CSS. Animasi ini mengubah posisi gradasi latar belakang secara linear, menciptakan transisi gradien warna ungu-fuchsia yang mengalir.
*   **Diferensiasi Peran (Role Branding):** Pengguna dengan peran `ADMIN` memiliki indikator visual khusus untuk menegaskan otoritas mereka. Ini meliputi badge verifikasi biru di samping nama, warna gradasi teks admin, serta efek border bercahaya (*dark matter glow*) pada gelembung pesan.
*   **Optimasi Hardware-Accelerated:** Seluruh animasi transisi dan hover memanfaatkan akselerasi perangkat keras (GPU) dengan membatasi manipulasi properti CSS pada `transform` dan `opacity` saja. Hal ini mencegah terjadinya *reflow* dan *repaint* yang lambat di peramban.
*   **Responsive User Profile Preview (Conditional Dialog):** Penggunaan component `HoverCard` bawaan Radix/Base UI disesuaikan secara dinamis. Pada layar desktop (lebar layar >= 768px), profil pengguna lain ditampilkan dalam bentuk popover melayang menggunakan trigger hover kursor mouse. Sementara pada perangkat mobile (lebar layar < 768px), sistem secara otomatis mengubah perenderan komponen pemicu menjadi modal `Dialog` terpusat yang diaktifkan dengan sekali ketukan (tap) menggunakan properti `nativeButton={false}` untuk menjamin kecocokan semantik aksesibilitas DOM.
*   **Collapsible Game Filters on Mobile:** Form pencarian rekan mabar yang kompleks di halaman `/find` disembunyikan di dalam laci modal collapsible (`Dialog` drawer) pada tampilan mobile. Drawer ini diposisikan tepat di tengah layar dengan ukuran dinamis (`max-w-sm w-[calc(100%-2rem)]`) untuk menjaga agar interface pencarian tetap rapi, ringkas, dan bebas dari distorsi elemen layar terpotong.
*   **Fullscreen Chatroom Layout:** Halaman chatroom privat maupun global chat dirancang dengan layout full-screen (tanpa menggunakan container box shadow / card border) untuk memaksimalkan area pembacaan teks obrolan pada layar handphone yang sempit.
*   **Bottom Safe Area Padding (`pb-16`):** Menambahkan padding bawah statis di halaman profile settings untuk mengeliminasi bentrokan tumpang tindih (*clipping*) tombol penting (seperti tombol Danger Zone - "Delete Account") dengan indicator Next.js dev badge maupun bar menu browser mobile.
*   **Dinamisasi Preferensi Game Awal:** Ketika halaman `/find` pertama kali dimuat oleh pengguna terotentikasi, filter pencarian secara otomatis diatur mengikuti game preference utama (`isMainGame`) milik user tersebut, mereduksi interaksi tap berulang yang tidak diperlukan.
*   **Penutupan Otomatis Drawer Navigasi Mobile & Validasi HTML5:** Menghilangkan penulisan bersarang elemen `<button>` di dalam `<Link>` (yang sebelumnya memblokir propagasi klik pada browser mobile/iOS WebKit). Drawer navigasi mobile (`mobile-nav` dan `admin-mobile-nav`) menggunakan state `open` terkontrol yang diikat langsung pada elemen `<Link>` pembungkus, sehingga drawer secara otomatis menutup ketika navigasi menu diketuk pada perangkat handphone/iOS.
*   **Sidebar Active Highlight Border:** Menyediakan komponen navigasi terpadu di sisi klien (`PlayerDesktopNav` dan `AdminDesktopNav`) yang mendeteksi rute aktif saat ini menggunakan hook `usePathname` dan `useSearchParams` (untuk membedakan chat support `/chat?isSupport=true` dengan chat mabar biasa). Halaman aktif akan secara dinamis ditandai dengan garis tepi ungu vertikal di sisi kiri (`border-l-4 border-primary bg-primary/10`) untuk memberikan penanda navigasi visual yang konsisten di seluruh bagian aplikasi (baik admin maupun player-facing pages).

---

## 3. Sistem Keamanan, Autentikasi & Verifikasi

Aplikasi ini menerapkan pertahanan berlapis untuk melindungi data pengguna dan mengontrol hak akses.

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengguna / Browser
    participant Client as Next.js Client
    participant Auth as NextAuth.js (Server)
    participant DB as Database PostgreSQL
    
    User->>Client: Input Email & Password / Google Login
    Client->>Auth: POST /api/auth/callback/credentials
    Auth->>DB: Query User berdasarkan Email
    DB-->>Auth: Kembalikan Data User & Password Hash
    Auth->>Auth: Verifikasi Password (bcrypt.compare)
    Auth->>Auth: Cek status isBanned & emailVerified
    Auth->>Auth: Generate JWT (Signed & Encrypted)
    Auth-->>User: Set HTTP-Only Cookie (__Secure-next-auth.session-token)
    Note over User,Auth: Akses halaman berikutnya menggunakan Cookie JWT otomatis
```

### A. NextAuth.js v5 (Auth.js) dengan Strategi JWT
Autentikasi diimplementasikan menggunakan **NextAuth.js v5 (Beta-30)** yang mendukung arsitektur *Edge-ready* dan integrasi erat dengan Next.js App Router.

#### 1. Penyimpanan Token & Perlindungan Cookie
Sistem menggunakan sesi berbasis **JSON Web Token (JWT)**:
*   Token ditandatangani menggunakan algoritma enkripsi internal dan disimpan di peramban dalam bentuk **HTTP-Only Cookie**.
*   Properti Cookie dikonfigurasi dengan flag `Secure` (hanya dikirim melalui HTTPS) dan `SameSite=Lax` (melindungi dari serangan *Cross-Site Request Forgery* / CSRF).
*   Flag `HTTP-Only` memastikan bahwa token tidak dapat dibaca oleh skrip klien (mencegah pencurian token via serangan *Cross-Site Scripting* / XSS).

#### 2. Mekanisme Alur Callback Auth
Di dalam berkas konfigurasi auth ([lib/auth.ts](file:///d:/Findmate/lib/auth.ts)), data token diperkaya melalui siklus hidup (*lifecycle callbacks*):
*   `authorize`: Melakukan verifikasi kredensial email dan password (menggunakan **bcryptjs** dengan perbandingan hash salt rounds) serta mengecek apakah user sedang dalam status diblokir (`isBanned === true`) atau belum melakukan verifikasi email (`emailVerified === null`).
*   `jwt`: Mengekstrak informasi dari database seperti `id`, `role`, `username`, dan `image`, lalu menyimpannya di dalam payload JWT. Callback ini juga melayani trigger update dinamis (misal, saat pengguna mengubah profil atau foto).
*   `session`: Menyajikan data JWT terenkripsi ke sisi klien melalui React Hook `useSession` dalam bentuk objek sesi yang aman dan terstruktur.

#### 3. Google OAuth & Auto-Verification
Bagi pengguna yang melakukan autentikasi menggunakan Google OAuth:
*   **Registrasi & Verifikasi Otomatis:** Saat pertama kali login menggunakan Google, sistem akan mendeteksi apakah email tersebut sudah terdaftar. Jika belum, sistem akan membuat record pengguna baru secara otomatis. Karena Google telah menjamin validitas email tersebut, sistem langsung mengisi kolom `emailVerified` dengan timestamp saat pendaftaran (`emailVerified: new Date()`), sehingga pengguna tidak perlu melalui proses verifikasi email SMTP manual.
*   **Setup Username:** Setelah pendaftaran otomatis, pengguna baru akan diarahkan ke halaman `/setup-profile` untuk menentukan username unik sebelum dapat mengakses dashboard utama.

---

### B. Proteksi Rute Tingkat Server (Route Protection)
Sistem membatasi akses ke halaman-halaman sensitif secara deklaratif di tingkat Server Layout:
*   **Admin Route Protection ([layout.tsx](file:///d:/Findmate/app/%28admin%29/layout.tsx)):** Layout admin membaca sesi pengguna secara asinkron di server (`await auth()`). Jika sesi tidak ditemukan atau nilai `session.user.role` tidak sama dengan `ADMIN`, layout langsung memanggil fungsi `redirect("/dashboard")`. Ini menjamin data dashboard admin tidak pernah dirender atau dikirim ke browser ilegal.
*   **Banned User Checking ([layout.tsx](file:///d:/Findmate/app/%28dashboard%29/layout.tsx)):** Setiap kali pengguna mengakses dashboard, layout mengecek status `isBanned` di database. Jika admin baru saja memblokir akun tersebut, sesi akan ditolak dan pengguna diredireksi keluar secara paksa.

---

### C. Sistem Verifikasi Akun & Email (Nodemailer)
Untuk mencegah pendaftaran bot, registrasi membutuhkan verifikasi alamat email.
*   **Penyimpanan Token:** Saat user mendaftar, sistem membuat sebuah token verifikasi acak yang disimpan pada tabel `VerificationToken` lengkap dengan waktu kedaluwarsa (24 jam).
*   **Pengiriman SMTP via Nodemailer ([lib/mail.ts](file:///d:/Findmate/lib/mail.ts)):** Aplikasi terhubung ke SMTP server Google Mail (menggunakan App Passwords) untuk mengirimkan email berisi tautan verifikasi unik:
    `${APP_URL}/verify-email?token=${token}`
*   **Siklus Verifikasi:** Ketika tautan diklik, rute `/verify-email` memvalidasi keberadaan token, mencocokkannya dengan database, menguji kedaluwarsa, lalu menandai field `emailVerified` pada tabel `User` dengan timestamp saat ini, serta menghapus token tersebut untuk mencegah penggunaan ulang.

---

### D. Proteksi Akses Chat Berbasis Hubungan Pertemanan
Untuk meminimalisir spam dan menjamin kenyamanan pengguna, FindMate menerapkan aturan bahwa pengguna biasa hanya diperbolehkan melakukan obrolan pribadi (Direct Message) jika status hubungan pertemanan mereka adalah `ACCEPTED`. Filter keamanan ini diterapkan pada:
*   **API Level (`/api/chat` GET & POST):** Server memverifikasi apakah kedua pengguna berteman atau salah satunya berstatus `ADMIN`. Jika tidak terpenuhi, server mengembalikan status `403 Forbidden`.
*   **Page Level (`/chat` Page):** Validasi di tingkat klien mendeteksi ID parameter URL dan secara dinamis menghentikan navigasi serta mengarahkan kembali pengguna yang tidak berteman ke daftar utama dengan pemberitahuan toast peringatan.
*   **UI Level:** Tombol **Chat** dinonaktifkan atau disembunyikan jika status pertemanan belum disetujui (ACCEPTED).

---

## 4. Komunikasi Real-Time (Pusher Architecture)

FindMate memanfaatkan arsitektur *event-driven* berbasis WebSocket melalui layanan **Pusher** untuk menyalurkan informasi obrolan dan notifikasi secara langsung tanpa tundaan.

### A. Mekanisme Event-Driven & WebSocket
Dibandingkan polling HTTP tradisional yang boros bandwidth dan meningkatkan beban database, sistem ini mengandalkan koneksi persisten berlatensi rendah:
*   **Server Trigger:** Saat terjadi sebuah mutasi data (misalnya pengiriman pesan baru di `/api/chat`), server memicu event menggunakan instansi `pusherServer` dari library `@/lib/pusher-server`:
    `await pusherServer.trigger(channel, eventName, payload)`
*   **Subscription & Routing:**
    *   **Kanal Publik:** `presence-findmate` digunakan untuk melacak kehadiran semua pengguna aktif.
    *   **Kanal Privat/Grup Chat:** `chat-${chatId}` menyalurkan pesan teks spesifik untuk obrolan privat antar dua user.
    *   **Kanal Notifikasi Pribadi:** `user-${userId}` digunakan untuk notifikasi real-time seperti permintaan pertemanan masuk.

---

### B. Integrasi Hook Kustom (`hooks/use-pusher.ts`)
Aplikasi mengabstraksi fungsionalitas WebSocket ke dalam berkas [use-pusher.ts](file:///d:/Findmate/hooks/use-pusher.ts) menggunakan kustom hooks:
*   **`usePusherChat`:** Berlangganan ke kanal obrolan tertentu untuk mendengarkan event `new-message` dan memperbarui state chat.
*   **`usePusherNotifications`:** Berlangganan ke kanal personal pengguna untuk mendengarkan event `new-notification`.
*   **Pola Penggunaan `useRef` untuk Efisiensi:**
    Untuk menghindari pemutusan dan penyambungan ulang koneksi WebSocket yang tidak perlu akibat re-render komponen React, callback handler disimpan di dalam sebuah referensi mutable (`useRef`):
    ```typescript
    const callbackRef = useRef(onNewMessage);
    callbackRef.current = onNewMessage;
    ```
    Hal ini memungkinkan siklus efek `useEffect` hanya bergantung pada ID kanal, sementara callback yang dieksekusi selalu menunjuk ke fungsi reaktif paling mutakhir.

---

## 5. Manajemen Data & Database (Prisma + PostgreSQL)

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : "memiliki"
    USER ||--o{ SESSION : "memiliki"
    USER ||--o{ USER-GAME-PREFERENCE : "mengatur"
    USER ||--o{ FRIEND-REQUEST : "mengirim/menerima"
    USER ||--o{ MESSAGE : "mengirim/menerima"
    USER ||--o{ REVIEW : "memberi/menerima"
    USER ||--o{ REPORT : "melaporkan/dilaporkan"
    USER ||--o{ ADMIN-LOG : "dicatat"
    USER ||--o{ GLOBAL-MESSAGE : "mengirim"
    
    GAME ||--o{ GAME-ROLE : "memiliki"
    GAME ||--o{ GAME-RANK : "memiliki"
    GAME ||--o{ USER-GAME-PREFERENCE : "dikaitkan"
    GAME ||--o{ REVIEW : "diulas"

    USER-GAME-PREFERENCE ||--o{ USER-GAME-ROLE : "menggunakan"
    GAME-ROLE ||--o{ USER-GAME-ROLE : "diasosiasikan"
    GAME-RANK ||--o{ USER-GAME-PREFERENCE : "dipilih"
```

### A. Peran Prisma ORM (Object-Relational Mapping)
Prisma bertindak sebagai jembatan antara aplikasi Next.js (TypeScript) dengan database PostgreSQL, memberikan beberapa keuntungan teknis utama:
*   **Type-Safety Otomatis:** Setiap kali skema database diubah di [schema.prisma](file:///d:/Findmate/prisma/schema.prisma), perintah `prisma generate` akan membuat ulang tipe TypeScript yang cocok dengan tabel. Hal ini meminimalkan terjadinya kesalahan pemanggilan kolom/tabel (*runtime error*) di produksi.
*   **Kueri Deklaratif:** Menghilangkan kebutuhan untuk menulis kueri SQL mentah secara manual. Kueri ditulis dalam sintaks objek TypeScript yang bersih dan ringkas.
*   **Sistem Migrasi (`Prisma Migrate`):** Mengelola perubahan skema secara teratur dengan menghasilkan berkas migrasi SQL otomatis, sehingga riwayat perubahan database tercatat dengan baik di repositori.

### B. Karakteristik & Fitur PostgreSQL yang Digunakan
PostgreSQL dipilih karena memiliki kapabilitas relasional yang matang untuk aplikasi sosial dan *gaming* yang membutuhkan konsistensi data tinggi (ACID Compliance):
*   **Tipe Data `JSONB` (`Json?` pada skema):** Digunakan pada kolom `playTime` di tabel `UserGamePreference`. Kolom ini menyimpan rentang waktu mabar (misal: `[18, 24]` untuk jam 6 sore hingga 12 malam). Dengan `JSONB`, PostgreSQL menyimpan data terstruktur ini dalam format biner yang sangat cepat di-kueri tanpa perlu membuat tabel baru, yang akan memperlambat kueri karena membutuhkan operasi `JOIN` tambahan.
*   **Native `enum` (Tipe Enumerasi):** PostgreSQL mendukung pembuatan tipe data kustom berupa enum secara native di tingkat database. Hal ini menjamin integritas data agar kolom hanya berisi nilai yang valid:
    *   `UserRole` (`USER`, `ADMIN`)
    *   `FriendRequestStatus` (`PENDING`, `ACCEPTED`, `REJECTED`)
    *   `ReportStatus` (`PENDING`, `REVIEWED`, `RESOLVED`, `DISMISSED`)
*   **MVCC (Multi-Version Concurrency Control):** Memungkinkan operasi pembacaan (seperti menampilkan chat dan status online) berjalan bersamaan tanpa memblokir operasi penulisan (seperti pengiriman pesan baru), menjaga performa real-time tetap stabil.

### C. Relational Data Modeling & Hubungan Antar Model
Model data dideklarasikan di [schema.prisma](file:///d:/Findmate/prisma/schema.prisma) dan mencakup 15 model utama:

#### 1. Pembagian Fungsional Model
*   **Autentikasi (NextAuth Standards):** `User`, `Account`, `Session`, `VerificationToken`.
*   **Preferensi Mabar & Game:** `Game`, `GameRole`, `GameRank`, `UserGamePreference`, `UserGameRole`.
*   **Fitur Sosial & Chat:** `FriendRequest`, `Message`, `GlobalMessage`.
*   **Reputasi & Moderasi:** `Review`, `Report`, `AdminLog`.

#### 2. Aturan Relasi Database
*   **Self-Referencing Relation (Relasi Mandiri) pada `FriendRequest`:** Tabel `FriendRequest` menghubungkan satu pengguna dengan pengguna lainnya menggunakan dua relasi satu-ke-banyak ke tabel `User` (`sender` dan `receiver`), memungkinkan sistem melacak arah permintaan pertemanan secara terstruktur.
*   **Junction Table Banyak-ke-Banyak (`UserGameRole`):** Karena seorang pemain bisa menguasai lebih dari satu peran dalam satu game, dibuatlah tabel perantara `UserGameRole` yang menghubungkan preferensi pengguna dengan peran game menggunakan composite primary key `@@id([preferenceId, roleId])`.
*   **Aturan Penghapusan `onDelete: Cascade` vs `SetNull`:**
    *   `Cascade` digunakan pada relasi yang bergantung sepenuhnya pada model utama (misal, jika `User` dihapus, seluruh data `Account`, `FriendRequest`, dan `Message` miliknya ikut terhapus).
    *   `SetNull` digunakan jika data sekunder harus tetap disimpan untuk riwayat pelaporan atau preferensi (misal, jika `GameRank` dihapus, preferensi user pada kolom tersebut diset menjadi `null`/Unranked agar preferensi game lainnya tidak terhapus).

### D. Contoh Implementasi Query Nyata di Aplikasi
Sebagai bukti penerapan kueri relasional yang efisien, berikut adalah kueri pencarian pemain mabar yang dijalankan pada API `/api/users/find` (dipanggil di [page.tsx](file:///d:/Findmate/app/%28dashboard%29/find/page.tsx)):

```typescript
const players = await prisma.user.findMany({
  where: {
    isBanned: false, // Hanya ambil user yang tidak dibanned
    id: { not: currentUserId }, // Jangan tampilkan diri sendiri
    preferences: {
      some: {
        gameId: filteredGameId, // Harus memiliki preferensi game yang dicari
        rankId: filteredRankId || undefined, // Filter peringkat (opsional)
        roles: filteredRoleIds.length > 0 ? {
          some: {
            roleId: { in: filteredRoleIds } // Filter minimal menguasai salah satu role yang dicari
          }
        } : undefined,
      }
    },
    totalRating: { gte: minRating } // Filter batas rating reputasi minimum
  },
  include: {
    preferences: {
      include: {
        game: true,
        rank: true,
        roles: { include: { role: true } }
      }
    }
  }
});
```

*Analisis Alur Kueri:*
Kueri menggunakan operator relasional `some` untuk melakukan pencarian silang pada tabel perantara. Semua data terkait preferensi game, peringkat, dan peran akan diambil dalam **satu panggilan kueri database yang teroptimasi**, meminimalkan penggunaan memori server Next.js.

---

## 6. Manajemen State & Sinkronisasi Data

Manajemen state di dalam FindMate dipisah secara modular untuk mengoptimalkan efisiensi komputasi klien.

### A. Zustand (Client State)
Zustand digunakan untuk memelihara status antarmuka lokal yang persisten dan sinkronisasi reaktif berlatas belakang WebSocket. Zustand dipilih karena kinerjanya yang tinggi, boilerplate minimal, dan tidak memicu render ulang komponen React yang tidak terpengaruh oleh state yang berubah (selective rendering).

#### 1. Manajemen Kehadiran Online (`usePresenceStore`)
Store ini berfungsi melacak ID pengguna yang sedang online secara real-time di seluruh aplikasi. State diwakili menggunakan tipe data ES6 `Set<string>` untuk memastikan pencarian data dengan kompleksitas waktu konstan $O(1)$:
```typescript
interface PresenceState {
  onlineUsers: Set<string>;
  setOnlineUsers: (users: string[]) => void;
  addOnlineUser: (userId: string) => void;
  removeOnlineUser: (userId: string) => void;
}

export const usePresenceStore = create<PresenceState>((set) => ({
  onlineUsers: new Set(),
  setOnlineUsers: (users) => set({ onlineUsers: new Set(users) }),
  addOnlineUser: (userId) => 
    set((state) => {
      const newSet = new Set(state.onlineUsers);
      newSet.add(userId);
      return { onlineUsers: newSet };
    }),
  removeOnlineUser: (userId) => 
    set((state) => {
      const newSet = new Set(state.onlineUsers);
      newSet.delete(userId);
      return { onlineUsers: newSet };
    }),
}));
```
*Analisis Alur Data:*
*   Saat pertama kali koneksi WebSocket terhubung, server Pusher mengirimkan event kehadiran `presence-findmate`. Callback handler langsung memicu `setOnlineUsers`.
*   Ketika pengguna lain masuk (`member_added`) atau keluar (`member_removed`), pusher listener memanggil `addOnlineUser` atau `removeOnlineUser` secara reaktif untuk merubah state global.

#### 2. Penyimpanan Kriteria Pencarian Teman (`useFilterStore`)
Store ini digunakan untuk mengikat form filter pencarian rekan mabar pada halaman `/find` secara global, sehingga kriteria pencarian tidak hilang ketika user berpindah halaman sementara (misal masuk ke halaman room chat):
```typescript
interface FilterState {
  gameId: string | null;
  rankId: string | null;
  roleIds: string[];
  playTime: [number, number]; // [jam_mulai, jam_selesai]
  minRating: number;
  
  setGameId: (id: string | null) => void;
  setRankId: (id: string | null) => void;
  toggleRole: (id: string) => void;
  setPlayTime: (time: [number, number]) => void;
  setMinRating: (rating: number) => void;
  reset: () => void;
}
```
*   Fungsi `setGameId` secara otomatis me-reset pilihan `rankId` dan `roleIds` menjadi kosong untuk mencegah bentrokan kriteria pencarian antar game yang berbeda (misalnya role Valorant tidak sengaja terbawa saat memilih Dota 2).
*   State `gameId` ini juga diinisialisasi secara dinamis dengan preference utama milik user saat pertama kali halaman mabar dimuat untuk menghemat langkah input.

---

### B. TanStack Query v5 (Server State)
**TanStack Query v5 (React Query)** bertanggung jawab penuh atas sinkronisasi data sisi klien dengan basis data (Server State).

#### 1. Mekanisme Caching & Revalidasi
*   **Query Key Dependency:** TanStack Query melacak cache berdasarkan larik kunci (`queryKey`). Saat nilai di dalam kunci tersebut berubah (seperti `filters.gameId` pada halaman pencarian), query akan otomatis melakukan *background fetch* ulang.
*   **Stale-While-Revalidate:** Data lama yang disimpan dalam cache segera ditampilkan ke pengguna terlebih dahulu (*instant load UI*), sementara proses pengambilan data segar berjalan secara asinkron di belakang layar. Setelah data baru diterima, UI diperbarui dengan transisi mulus.
*   **Garbage Collection:** Data cache yang tidak lagi dikonsumsi oleh komponen aktif selama durasi tertentu (`gcTime`, default 5 menit) akan otomatis dihapus dari memori untuk mencegah kebocoran memori (*memory leak*).

#### 2. Siklus Mutasi & Cache Invalidation
Ketika pengguna melakukan aksi tulis/modifikasi data (seperti mengirim rating mabar atau memblokir pengguna), aplikasi menggunakan konsep **Mutation**:
*   Mutasi dipanggil menggunakan hook `useMutation`.
*   Setelah request POST/PATCH selesai diproses di server dengan sukses, callback `onSuccess` dipicu untuk mengeksekusi invalidasi cache secara terarah:
    ```typescript
    const queryClient = useQueryClient();
    queryClient.invalidateQueries({ queryKey: ["users"] });
    ```
*   Ini memberitahu komponen-komponen React untuk segera membuang cache lama dan memicu fetch ulang untuk model data `"users"`, memastikan konsistensi data di layar tanpa memuat ulang halaman secara total (*full reload*).

---

## 7. Penanganan File & Media (UploadThing)

FindMate tidak menyimpan berkas media seperti foto profil atau tangkapan layar chat langsung pada server Next.js demi mempertahankan sifat *stateless* dan skalabilitas tinggi.

```mermaid
sequenceDiagram
    autonumber
    actor Client as Next.js Client
    participant UT as Server UploadThing
    participant API as Next.js API Routes (Server)
    participant DB as Database PostgreSQL

    Client->>API: Validasi Sesi Pengguna
    API-->>Client: Sesi Valid, Beri Izin Unggah (Token)
    Client->>UT: Unggah File Media Langsung + Token
    UT->>UT: Proses File & Simpan di Cloud Storage
    UT->>API: Webhook onUploadComplete (Kirim URL Gambar)
    API->>DB: Update URL Gambar di Tabel User/Message
    DB-->>API: Konfirmasi Simpan
    UT-->>Client: Kembalikan URL Gambar Sukses
    Client->>Client: Perbarui UI dengan Foto Baru
```

### A. Alur Unggah Berkas Terotentikasi
Sistem mengintegrasikan cloud storage **UploadThing** dengan protokol keamanan internal:
1.  **Request Token:** Klien meminta akses unggah. Berkas dikirim langsung dari browser ke server bucket UploadThing, menghindari konsumsi bandwidth server aplikasi.
2.  **Siklus Webhook:** Setelah berkas sukses terunggah dan diproses di cloud, UploadThing mengirimkan POST request secure webhook ke API Next.js `/api/uploadthing` yang berisi payload URL berkas dan metadata pengunggah.
3.  **Database Sync:** Webhook memproses URL tersebut untuk disimpan di PostgreSQL sesuai konteks (misal memperbarui kolom `image` pada model `User`).

---

### B. Konfigurasi FileRouter ([core.ts](file:///d:/Findmate/app/api/uploadthing/core.ts))
Pembatasan berkas dilakukan di tingkat server API menggunakan tipe data statis:
*   **Route `profileImage`:** Membatasi unggahan berkas gambar dengan ukuran maksimal 4MB dan jumlah maksimal 1 berkas.
*   **Route `chatImage`:** Membatasi unggahan berkas gambar dalam chat dengan batas ukuran 8MB dan maksimal 5 berkas secara simultan.
*   **Middleware Protection:** Setiap route memanggil `middleware` asinkron untuk mengecek otentikasi server session. Jika session kosong, proses unggah langsung dibatalkan sebelum berkas sempat dikirim ke cloud:
    ```typescript
    .middleware(async () => {
      const session = await auth();
      if (!session?.user) throw new Error("Unauthorized");
      return { userId: session.user.id };
    })
    ```

---

## 8. Optimasi Performa & Aksesibilitas

### A. Optimasi Media & Font (Next.js Optimization Engine)
*   **`next/image`:** Komponen bawaan Next.js menggantikan tag HTML `<img>` standar. Komponen ini otomatis mendeteksi ukuran layar pengguna, mengompresi gambar, dan menyajikan berkas dalam format **WebP** atau **AVIF** yang jauh lebih ringan. Ia juga menerapkan teknik *lazy loading* (hanya memuat gambar saat mendekati *viewport* pengguna) dan menyertakan properti *placeholder blur* untuk meredam *Cumulative Layout Shift* (CLS).
*   **`next/font`:** Mengimpor font Google (Inter/Outfit) langsung di tingkat server saat proses build sistem. Font dikompilasi secara lokal dan disematkan langsung dalam bundel CSS, mengeliminasi request eksternal ke server Google Fonts saat runtime yang dapat memperlambat rendering teks (*flash of unstyled text*).

---

### B. Komponen Aksesibilitas Shadcn/UI & Radix Primitives
Seluruh elemen interaktif dibangun menggunakan basis pustaka **Radix UI Primitives** (dibungkus oleh Shadcn/UI):
*   **WAI-ARIA Compliance:** Elemen kompleks seperti modal dialog box, dropdown menu, dan form input telah dilengkapi atribut aksesibilitas bawaan (seperti `aria-expanded`, `aria-haspopup`, dan peran `role` semantik).
*   **Keyboard Navigation:** Komponen mendukung navigasi penuh menggunakan keyboard (misalnya navigasi opsi dropdown dengan tombol panah atas/bawah, serta tombol `Esc` untuk menutup dialog).
*   **Focus Trap:** Modal dialog menerapkan *focus trapping* secara otomatis, memaksa fokus pembaca layar tetap berada di dalam modal aktif sampai modal tersebut ditutup, mencegah interaksi tidak disengaja dengan elemen di balik layar.
