# Dokumentasi Teknis Mendalam Proyek FindMate (Bahan Skripsi)

Dokumen ini disusun untuk memberikan pemahaman teknis tingkat lanjut mengenai arsitektur dan mekanisme internal sistem FindMate.

---

## 1. Arsitektur Frontend & UI Engineering

### A. Next.js 15 (App Router Architecture)
Next.js 15 dipilih karena mendukung arsitektur **React Server Components (RSC)**. 
*   **Cara Kerja:** Komponen seperti halaman dashboard dirender di server, sehingga mengurangi beban JavaScript yang dikirim ke browser pengguna. Hal ini mempercepat *First Contentful Paint* (FCP).
*   **Routing:** Menggunakan *File-based Routing* di folder `app/`, di mana setiap folder mewakili satu segmen URL. Penggunaan *Route Groups* (folder dengan tanda kurung seperti `(dashboard)`) memungkinkan pengelompokan rute tanpa memengaruhi struktur URL, memudahkan penerapan tata letak (*layout*) yang berbeda.

### B. Tailwind CSS v4 & Styling
Proyek ini menggunakan **Tailwind CSS v4** yang berbasis mesin engine **Oxide**.
*   **Cara Kerja:** Berbeda dengan versi sebelumnya, v4 tidak memerlukan file konfigurasi JavaScript yang rumit. Semua konfigurasi dilakukan langsung di dalam file CSS menggunakan variabel CSS.
*   **Optimasi:** Tailwind hanya menghasilkan CSS yang benar-benar digunakan (*Just-In-Time compilation*), memastikan ukuran file CSS akhir sangat kecil (biasanya di bawah 20KB).

### C. Advanced UI & Animation (Admin Branding)
*   **CSS Animations & Keyframes:** Menggunakan animasi kustom (`@keyframes`) seperti `textShine` secara langsung di file konfigurasi root (`globals.css`) untuk menciptakan efek visual dinamis.
*   **Diferensiasi Visual:** Sistem menerapkan gaya khusus bagi pengguna dengan role `ADMIN`, seperti teks gradasi ungu-fuchsia yang bersinar (*text shine*) dan efek *Dark Matter border* pada gelembung chat.
*   **Implementasi Performa:** Animasi ini menggunakan *hardware-accelerated CSS* (mengandalkan properti `background-position` dan `transform`) sehingga tidak membebani siklus render React (GPU-accelerated) meskipun diterapkan di banyak pesan chat secara bersamaan.

---

## 2. Sistem Keamanan & Autentikasi (NextAuth.js v5)

### A. Alur Autentikasi (Authentication Flow)
Sistem menggunakan **NextAuth.js v5** (juga dikenal sebagai Auth.js) dengan strategi **JSON Web Token (JWT)**.
1.  **Input:** Pengguna memasukkan email dan password (atau via Google).
2.  **Verification:** Di sisi server, sistem mencocokkan email di database PostgreSQL menggunakan **Prisma**.
3.  **Hashing:** Password yang dimasukkan diverifikasi dengan hash yang tersimpan menggunakan library **bcryptjs**.
4.  **Token Generation:** Setelah valid, server menghasilkan JWT yang berisi ID user dan Role (ADMIN/USER).
5.  **Secure Storage:** Token disimpan dalam **HTTP-Only Cookie**. Cookie ini tidak bisa diakses oleh skrip JavaScript di sisi klien, sehingga sangat aman dari serangan *Cross-Site Scripting* (XSS).

### B. Route Protection (Middleware)
Sistem memiliki kontrol akses di tingkat server. Jika pengguna mencoba mengakses `/admin` tanpa memiliki role `ADMIN` di dalam token mereka, sistem secara otomatis akan menolak akses sebelum halaman sempat dirender.

---

## 3. Komunikasi Real-Time (Pusher Architecture)

### A. Mekanisme Event-Driven
FindMate tidak menggunakan sistem *polling* (meminta data setiap beberapa detik), melainkan **Event-Driven Architecture** melalui **Pusher**.
*   **Server Trigger:** Saat ada pesan baru masuk ke `/api/chat`, server akan memanggil fungsi `pusherServer.trigger()`.
*   **Channel & Event:** Data dikirim melalui kanal spesifik (misal: `user-123`) dengan nama event tertentu (misal: `new-message`).
*   **WebSocket Connection:** Klien menjaga satu koneksi WebSocket yang persisten ke server Pusher. Saat event diterima, UI akan diperbarui secara reaktif menggunakan **Zustand** tanpa reload halaman.

---

## 4. Manajemen Data & Database (Prisma + PostgreSQL)

### A. Relational Data Modeling
Database PostgreSQL digunakan untuk memastikan integritas data (ACID Compliance).
*   **Prisma Client:** Digunakan sebagai *type-safe query builder*. Artinya, jika ada perubahan skema database, TypeScript akan langsung menampilkan error di kode yang tidak sesuai, mencegah bug saat runtime.
*   **Schema Design:**
    *   **User Table:** Menyimpan data profil, reputasi (rating), dan status online.
    *   **FriendRequest Table:** Menggunakan relasi *self-referencing* (user merujuk ke user lain) untuk mengelola permintaan pertemanan.
    *   **GlobalMessage Table:** Menyimpan data chat publik dengan relasi ke tabel User untuk menampilkan identitas pengirim.

---

## 5. Manajemen State & Sinkronisasi Data

### A. Zustand (Client State)
Digunakan untuk menyimpan state yang bersifat sementara dan cepat berubah, seperti status buka/tutup sidebar chat atau data pesan yang baru saja diterima via WebSocket sebelum disimpan secara permanen.

### B. TanStack Query (Server State)
Digunakan untuk menangani data yang berasal dari API (Database).
*   **Caching:** Data yang sudah diambil akan disimpan di memori klien. Jika pengguna kembali ke halaman yang sama, data akan langsung tampil tanpa perlu memanggil API lagi.
*   **Revalidation:** Jika ada data baru (misal: user baru saja menambah teman), TanStack Query akan melakukan *background fetch* untuk memastikan data di layar tetap mutakhir.

---

## 6. Penanganan File & Media (UploadThing)

Proyek ini tidak menyimpan gambar langsung di server aplikasi (untuk menjaga skalabilitas).
*   **Workflow:** Klien meminta izin upload → UploadThing memberikan token unik → Klien mengunggah file langsung ke server UploadThing → UploadThing mengirimkan URL file kembali ke aplikasi kita untuk disimpan di database PostgreSQL.
*   **Keuntungan:** Menghemat bandwidth server dan memastikan pemrosesan gambar (seperti pembuatan thumbnail) dilakukan oleh infrastruktur khusus.

---

## 7. Optimasi Performa & Aksesibilitas
*   **Image Optimization:** Menggunakan komponen `next/image` untuk otomatis mengubah ukuran gambar dan mengubah formatnya menjadi WebP yang sangat ringan.
*   **Font Optimization:** Menggunakan `next/font` untuk memuat font Google secara lokal guna menghindari *layout shift*.
*   **Shadcn/UI:** Memastikan semua komponen input, tombol, dan dialog sudah memenuhi standar aksesibilitas (WAI-ARIA).
