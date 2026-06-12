# 📄 Product Requirements Document (PRD) — FindMate

Dokumen Kebutuhan Produk (PRD) ini menjelaskan deskripsi, arsitektur, kebutuhan fungsional, kebutuhan non-fungsional, serta skema data untuk **FindMate** — platform pencari teman mabar (*gaming teammate finder*).

---

## 📌 1. Deskripsi Produk & Tujuan Utama

**FindMate** adalah platform web sosial interaktif yang dirancang khusus untuk memecahkan masalah umum yang dihadapi oleh para gamer: kesulitan menemukan teman satu tim (*teammate*) yang cocok dan maraknya perilaku toksik pada sistem pencocokan acak (*random matchmaking*) bawaan game.

### Masalah Utama:
1. **Matchmaking Acak yang Toksik:** Gamer sering dipasangkan dengan pemain yang toksik, egois, atau tidak komunikatif.
2. **Kesenjangan Peran (Role Mismatch):** Sering kali dalam tim acak terdapat penumpukan peran yang sama (misal: semua ingin menjadi DPS/Carry), sehingga menurunkan peluang kemenangan.
3. **Kesenjangan Kemampuan (Rank/Skill Mismatch):** Perbedaan tingkat kemahiran yang terlalu jauh membuat jalannya permainan menjadi tidak seimbang dan kurang dinamis.
4. **Waktu Bermain yang Tidak Cocok:** Kesulitan mencocokkan jadwal bermain mabar antar pemain.

### Solusi FindMate:
FindMate menyediakan platform pencarian berbasis preferensi mendalam di mana gamer dapat mencari pemain lain berdasarkan **Game**, **Rank**, **Role**, **Rating Reputasi**, serta **Waktu Bermain**. Dilengkapi dengan komunikasi obrolan real-time privat dan global, sistem rating pasca-mabar, pelaporan perilaku buruk, dan panel admin terpusat untuk menjaga ekosistem tetap bersih dan positif.

---

## 👥 2. Aktor & Target Pengguna

Sistem FindMate mendefinisikan tiga aktor utama yang berinteraksi dengan sistem:

1. **Guest (Pengunjung Belum Login):**
   * Pengguna umum internet yang mengakses landing page FindMate.
   * Dapat menjelajahi daftar pemain yang tersedia namun tidak dapat melakukan interaksi sosial (seperti menambah teman atau memulai chat).
   * Dapat mendaftar akun baru secara credentials atau menggunakan akun Google.

2. **User (Pengguna Terdaftar):**
   * Gamer aktif yang telah memverifikasi akun mereka.
   * Dapat mengatur preferensi mabar (game, rank, role, jam bermain).
   * Dapat berinteraksi secara real-time dengan mengirim permintaan pertemanan, melakukan chat privat dengan gambar, menulis review mabar, mengirim pesan di global chat, serta melaporkan pengguna toksik.

3. **Admin (Administrator):**
   * Pengguna dengan hak akses khusus untuk mengawasi dan memoderasi platform.
   * Dapat melihat statistik platform, mengelola daftar game, memblokir/membatalkan blokir pengguna, menyelesaikan laporan pengguna, membalas chat bantuan support, serta melakukan moderasi global chat.

---

## ⚙️ 3. Spesifikasi Kebutuhan Fungsional (Functional Requirements)

Berikut adalah daftar spesifikasi kebutuhan fungsional (Functional Requirements) dari sistem FindMate:

| No | SRS-ID | Modul / Fitur | Deskripsi Kebutuhan |
|----|--------|---------------|---------------------|
| 1 | SRS-FM-F-01 | Autentikasi | Sistem harus memfasilitasi pembuatan akun baru menggunakan email dan password. |
| 2 | SRS-FM-F-02 | Autentikasi | Sistem harus mengirimkan link verifikasi email melalui SMTP server saat registrasi untuk memastikan email valid. |
| 3 | SRS-FM-F-03 | Autentikasi | Sistem harus memvalidasi login menggunakan email dan password terdaftar. |
| 4 | SRS-FM-F-04 | Autentikasi | Sistem harus mendukung login alternatif cepat menggunakan Google OAuth. |
| 5 | SRS-FM-F-05 | Registrasi Profil | Sistem harus mewajibkan pengguna baru via Google OAuth untuk mengeset username yang unik sebelum masuk ke dashboard. |
| 6 | SRS-FM-F-06 | Profil Pengguna | Sistem harus membatasi perubahan username dengan cooldown selama 14 hari sejak perubahan terakhir. |
| 7 | SRS-FM-F-07 | Profil Pengguna | Sistem harus memungkinkan pengguna memperbarui bio, nama lengkap, dan foto profil. |
| 8 | SRS-FM-F-08 | Profil Pengguna | Sistem harus mengintegrasikan pihak ketiga (UploadThing) untuk upload foto profil secara aman. |
| 9 | SRS-FM-F-09 | Profil Pengguna | Pengguna harus dapat menghapus akun mereka sendiri secara permanen (menghapus preferensi, pesan, dan data secara cascade). |
| 10 | SRS-FM-F-10 | Preferensi Game | Pengguna harus dapat mengatur preferensi bermain game (pilihan game, rank terakhir, role yang dikuasai, dan jam bermain). |
| 11 | SRS-FM-F-11 | Preferensi Game | Pengguna harus dapat menghapus preferensi game tertentu dari profilnya. |
| 12 | SRS-FM-F-12 | Pencarian Teammate | Pengguna harus dapat mencari pemain lain berdasarkan filter game, rank, role, rating, dan teks pencarian. |
| 13 | SRS-FM-F-13 | Profil Publik | Pengguna harus dapat melihat profil publik pemain lain termasuk preferensi game mereka, rata-rata rating, dan review yang pernah diterima. |
| 14 | SRS-FM-F-14 | Pertemanan | Pengguna harus dapat mengirimkan permintaan pertemanan ke pengguna lain. |
| 15 | SRS-FM-F-15 | Pertemanan | Pengguna harus dapat menerima atau menolak permintaan pertemanan yang masuk. |
| 16 | SRS-FM-F-16 | Pertemanan | Pengguna harus dapat melihat daftar teman mereka yang terdaftar dan memantau status online mereka secara real-time. |
| 17 | SRS-FM-F-17 | Chat Privat | Pengguna yang berteman harus dapat berkirim pesan pribadi secara real-time menggunakan WebSocket (Pusher). |
| 18 | SRS-FM-F-18 | Chat Privat | Pengguna harus dapat mengirimkan gambar (maksimal 3 file) di dalam ruang chat pribadi. |
| 19 | SRS-FM-F-19 | Chat Privat | Pengguna harus dapat menghapus pesan pribadi yang dikirimnya dalam batas waktu maksimal 3 menit sejak pesan dikirim (soft-delete). |
| 20 | SRS-FM-F-20 | Chat Global | Pengguna harus dapat berkirim pesan di saluran obrolan global komunitas. |
| 21 | SRS-FM-F-21 | Notifikasi | Sistem harus mengirimkan notifikasi real-time untuk pesan baru, permintaan pertemanan baru, dan review baru. |
| 22 | SRS-FM-F-22 | Live Chat Support | Pengguna harus dapat menghubungi administrator secara langsung melalui inbox bantuan support. |
| 23 | SRS-FM-F-23 | Review & Rating | Pengguna harus dapat memberikan rating bintang (1-5) dan ulasan teks kepada pengguna lain setelah bermain bersama. |
| 24 | SRS-FM-F-24 | Review & Rating | Sistem secara otomatis menghitung ulang rata-rata rating pengguna setiap kali menerima review baru. |
| 25 | SRS-FM-F-25 | Admin Panel | Admin harus dapat memantau statistik platform (total user, user terbanned, jumlah game, laporan tertunda, review, dan total pesan global). |
| 26 | SRS-FM-F-26 | Admin Panel | Admin harus dapat melihat daftar pengguna, memblokir (*ban*), membuka blokir (*unban*), serta menghapus akun pengguna secara paksa. |
| 27 | SRS-FM-F-27 | Admin Panel | Admin harus memiliki akses CRUD penuh untuk mengelola game, beserta role dan rank terkait untuk masing-masing game. |
| 28 | SRS-FM-F-28 | Admin Panel | Admin harus dapat meninjau laporan pelanggaran dari pengguna, menolak laporan (*dismiss*), atau melakukan tindakan blokir langsung terhadap pelanggar. |
| 29 | SRS-FM-F-29 | Admin Panel | Admin harus dapat menghapus pesan yang melanggar aturan di global chat secara fisik (hard-delete). |
| 30 | SRS-FM-F-30 | Admin Panel | Admin harus dapat melihat dan membalas pesan bantuan dari pengguna di Support Inbox. |
| 31 | SRS-FM-F-31 | Admin Panel | Admin harus dapat mengirim pesan siaran sistem (*broadcast*) yang akan disematkan (*pinned*) di bagian atas global chat komunitas. |
| 32 | SRS-FM-F-32 | Audit System | Sistem harus mencatat setiap tindakan administratif yang dilakukan admin ke dalam log aktivitas admin (`AdminLog`) disertai dengan IP address. |

---

## 🔒 4. Kebutuhan Non-Fungsional (Non-Functional Requirements)

Berikut adalah spesifikasi kebutuhan non-fungsional (Non-Functional Requirements) untuk memastikan keandalan sistem:

| No | SRS-ID | Kategori | Deskripsi Kebutuhan |
|----|--------|----------|---------------------|
| 1 | SRS-FM-NF-01 | Performa / Real-time | Pengiriman pesan di global chat dan private chat harus memiliki latensi di bawah 1 detik (menggunakan WebSocket Pusher). |
| 2 | SRS-FM-NF-02 | Keamanan Data | Sandi pengguna wajib dienkripsi menggunakan algoritma hashing satu arah yang aman (`bcryptjs`) sebelum disimpan di database. |
| 3 | SRS-FM-NF-03 | Manajemen Sesi | Sesi autentikasi dikelola aman menggunakan JSON Web Token (JWT) yang ditandatangani dan disimpan dalam cookie browser bertipe `httpOnly` dengan flag `Secure` dan `SameSite=Lax`. |
| 4 | SRS-FM-NF-04 | Arsitektur & Deployment | Sistem harus dibangun di atas arsitektur serverless (Next.js App Router) dan dideploy ke Vercel dengan koneksi database PostgreSQL terkelola (Neon Cloud) untuk menjamin respons cepat. |
| 5 | SRS-FM-NF-05 | Antarmuka Pengguna | Antarmuka pengguna (UI) wajib menggunakan prinsip desain responsif (TailwindCSS & Shadcn UI) agar dapat diakses secara optimal melalui desktop maupun mobile. |
| 6 | SRS-FM-NF-06 | Validasi Media | File gambar yang diupload ke UploadThing harus divalidasi tipe filenya (hanya format gambar) dan ukuran maksimal 4MB (profil) / 8MB (chat). |

---

## 🗺️ 5. Matriks Use Case & Traceability

Sistem FindMate mendefinisikan **37 Use Cases** untuk merepresentasikan seluruh fungsionalitas platform:

### A. Pengunjung (Guest)
* **UC-FM-01:** Melihat Landing Page
* **UC-FM-02:** Registrasi Akun
* **UC-FM-03:** Login (Credentials)
* **UC-FM-04:** Login via Google OAuth
* **UC-FM-05:** Verifikasi Email
* **UC-FM-06:** Melihat Daftar Pemain (Read-only)
* **UC-FM-07:** Melihat Halaman Terms & Privacy Policy
* **UC-FM-07a:** Melihat Global Chat (Read-only)

### B. Pengguna Terdaftar (User)
* **UC-FM-08:** Setup Username (Awal masuk Google OAuth)
* **UC-FM-09:** Mengelola Profil
* **UC-FM-09a:** Upload Foto Profil (via UploadThing)
* **UC-FM-09b:** Melihat Review yang Diterima di Profil
* **UC-FM-10:** Menghapus Akun Sendiri
* **UC-FM-11:** Mengatur Preferensi Game (pilihan game, rank, role, jam main)
* **UC-FM-12:** Menghapus Preferensi Game
* **UC-FM-13:** Mencari Pemain (dengan filter multi-kriteria)
* **UC-FM-14:** Mengirim Permintaan Pertemanan
* **UC-FM-15:** Menerima/Menolak Permintaan Pertemanan
* **UC-FM-16:** Melihat Daftar Teman & Status Online
* **UC-FM-17:** Mengirim Pesan Pribadi (Private Chat)
* **UC-FM-18:** Mengirim Gambar di Chat
* **UC-FM-19:** Menghapus Pesan Sendiri (Cooldown 3 menit)
* **UC-FM-20:** Mengirim Pesan di Global Chat
* **UC-FM-21:** Memberikan Review & Rating ke Pengguna Lain
* **UC-FM-22:** Melaporkan Pengguna Lain (Toksik/Cheat)
* **UC-FM-23:** Melihat Notifikasi Real-time
* **UC-FM-24:** Menghubungi Admin (Chat Support)
* **UC-FM-24a:** Melihat Profil Publik User Lain (Hover Card/Public Page)
* **UC-FM-25:** Logout

### C. Administrator (Admin)
* **UC-FM-26:** Melihat Dashboard Statistik & Log Aktivitas
* **UC-FM-27:** Mengelola Pengguna (Ban/Unban/Delete)
* **UC-FM-28:** Mengelola Katalog Game (CRUD Game, Ranks, Roles)
* **UC-FM-29:** Mengelola Laporan Pengguna (Review, Resolve/Ban, Dismiss)
* **UC-FM-30:** Moderasi Global Chat (Hard-Delete Pesan)
* **UC-FM-31:** Membalas Keluhan User via Support Inbox
* **UC-FM-31a:** Melihat Log Audit Administratif (`AdminLog`)
* **UC-FM-32:** Mengirim System Broadcast (Banner sematan di Global Chat)

---

## 🛠️ 6. Arsitektur Sistem & Integrasi Pihak Ketiga

FindMate mengadopsi arsitektur modern berbasis Next.js App Router dengan model rendering hybrid untuk menjamin efisiensi server dan kecepatan waktu pemuatan.

```mermaid
graph TD
    Client[Next.js Client-side Browser]
    Server[Next.js Server-side App Router]
    DB[(PostgreSQL Neon Cloud)]
    Pusher[Pusher WebSockets]
    UploadThing[UploadThing Cloud Storage]
    Nodemailer[SMTP Gmail Server]

    Client -->|API Requests & Mutations| Server
    Client -->|Upload File| UploadThing
    Server -->|ORM Queries| DB
    Server -->|Trigger Events| Pusher
    Server -->|Send Mail| Nodemailer
    Pusher -->|Push Real-time Events| Client
    UploadThing -->|Webhook Callback| Server
```

### Integrasi Utama:
1. **NextAuth.js v5:** Menangani alur autentikasi credentials dan Google OAuth dengan enkripsi token JWT terproteksi.
2. **Prisma ORM:** Digunakan sebagai penghubung bertipe aman (*type-safe*) antara aplikasi Next.js dengan basis data PostgreSQL.
3. **Pusher:** Layanan Pub/Sub WebSocket pihak ketiga untuk menyalurkan event obrolan (global/privat) dan notifikasi masuk secara real-time.
4. **UploadThing:** Digunakan untuk mengunggah media (foto profil dan gambar chat) secara langsung dari peramban klien tanpa melalui server aplikasi, menjaga arsitektur server tetap *stateless*.
5. **Nodemailer:** Digunakan untuk memproses pengiriman email transaksi berisi tautan verifikasi email saat pendaftaran akun baru.

---

## 🗃️ 7. Model Data & Skema Database

Skema database relasional diimplementasikan menggunakan PostgreSQL dengan struktur relasi sebagai berikut:

```mermaid
erDiagram
    User ||--o{ Account : "memiliki"
    User ||--o{ Session : "memiliki"
    User ||--o{ UserGamePreference : "mengatur"
    User ||--o{ FriendRequest : "mengirim/menerima"
    User ||--o{ Message : "mengirim/menerima"
    User ||--o{ Review : "memberi/menerima"
    User ||--o{ Report : "melaporkan/dilaporkan"
    User ||--o{ AdminLog : "dicatat"
    User ||--o{ GlobalMessage : "mengirim"
    
    Game ||--o{ GameRole : "memiliki"
    Game ||--o{ GameRank : "memiliki"
    Game ||--o{ UserGamePreference : "dikaitkan"
    Game ||--o{ Review : "diulas"

    UserGamePreference ||--o{ UserGameRole : "menggunakan"
    GameRole ||--o{ UserGameRole : "diasosiasikan"
    GameRank ||--o{ UserGamePreference : "dipilih"
```

### Rincian Tabel Utama:
* **User:** Menyimpan kredensial pengguna, profil (bio, foto), reputasi (totalRating, totalMatches), status online (isOnline, lastSeen), dan status pemblokiran (isBanned).
* **Game, GameRole, GameRank:** Katalog game beserta tingkatan peringkat (rank) dan peran bermain (role) yang dikelola oleh Admin.
* **UserGamePreference:** Preferensi bermain gamer, menyimpan relasi `userId`, `gameId`, `rankId`, status `isMainGame`, dan waktu mabar (`playTime` dalam format JSONB).
* **UserGameRole:** Tabel persimpangan banyak-ke-banyak (*junction table*) yang menyimpan asosiasi antara `UserGamePreference` dengan beberapa `GameRole`.
* **FriendRequest:** Menyimpan status permintaan pertemanan (`PENDING`, `ACCEPTED`, `REJECTED`) yang menghubungkan dua objek `User` (sender & receiver).
* **Message:** Menyimpan data obrolan privat antar dua pengguna berupa teks atau URL gambar. Dilengkapi status baca (`isRead`) dan status hapus (`isDeleted`).
* **GlobalMessage:** Obrolan publik terbuka yang dapat diakses seluruh pengguna di platform.
* **Review:** Penilaian bintang (1-5) dan ulasan tertulis pasca-mabar.
* **Report:** Laporan pengaduan tindakan melanggar aturan dengan status (`PENDING`, `REVIEWED`, `RESOLVED`, `DISMISSED`).
* **AdminLog:** Log aktivitas administratif admin (seperti pemblokiran user atau penambahan game) untuk keamanan audit internal, lengkap dengan IP Address pelaku.

---

## 🛡️ 8. Aturan Bisnis & Mekanisme Khusus

1. **Cooldown Perubahan Username:** Pengguna hanya diperbolehkan mengubah username profil mereka maksimal sekali setiap 14 hari guna meminimalkan penyalahgunaan reputasi atau pembingungan pemain lain.
2. **Batas Waktu Penghapusan Pesan (Unsend):** Pengguna dapat melakukan penghapusan pesan pribadi (*unsend*) maksimal dalam waktu **3 menit** sejak pesan dikirimkan. Setelah lewat 3 menit, opsi hapus disembunyikan. Untuk obrolan global, Admin dapat menghapus pesan kapan saja tanpa batasan waktu.
3. **Penghitungan Rating Reputasi Rata-rata:** Setiap kali ulasan baru (`Review`) disimpan untuk seorang pemain, sistem secara otomatis menghitung ulang rata-rata rating pengguna tersebut:
   $$\text{totalRating} = \frac{\sum \text{bintang ulasan}}{\text{jumlah ulasan}}$$
   Nilai ini langsung di-cache di kolom `totalRating` pada tabel `User` untuk optimalisasi kueri pencarian.
4. **Verifikasi Otomatis Google OAuth:** Login pertama kali via Google OAuth akan secara otomatis menandai email terverifikasi (`emailVerified: new Date()`) karena validitas email dijamin oleh pihak Google. Pendaftaran credentials manual wajib melakukan klik tautan verifikasi email yang dikirim melalui SMTP Nodemailer.
5. **Kebijakan Penghapusan Akun (Cascade Delete):** Penghapusan akun pengguna terdaftar akan secara otomatis menghapus seluruh data terkait (preferensi game, log, pesan chat) dari database demi melindungi privasi data pribadi pengguna (kepatuhan regulasi GDPR/PDPA).
6. **Bloking Akun (Banned Status):** Pengguna dengan status `isBanned: true` akan langsung dikeluarkan dari sesi aktifnya, ditolak saat login, dan tidak dapat mengirim pesan di global chat atau melakukan pencarian teman.

---

## 🎨 9. Alur Desain & Aspek Estetika (UI/UX)

FindMate dirancang dengan visual premium dan modern untuk menjamin kepuasan pengguna:
* **Tema Gelap Sleek:** Menggunakan palet warna gelap (*dark mode*) yang harmonis (violet, fuchsia, slate) yang nyaman di mata untuk gamer saat bermain di kondisi cahaya minim.
* **Diferensiasi Peran Visual (Admin Branding):** Identitas khusus untuk pengguna dengan peran `ADMIN` dalam bentuk badge verifikasi biru di samping nama, warna gradasi teks admin (ungu-fuchsia mengalir menggunakan efek `textShine` CSS), serta efek border berpendar (*dark matter glow*) pada balon chat.
* **Animasi Mikro Interaktif:** Hover efek interaktif pada tombol, kartu profil pengguna, dan menu dropdown menggunakan **Framer Motion** untuk memberikan feedback taktil yang memuaskan.
* **Kompatibilitas Aksesibilitas (a11y):** Navigasi antarmuka mematuhi standar WAI-ARIA menggunakan Radix UI Primitives, mendukung navigasi keyboard penuh, serta fitur *focus trapping* otomatis saat dialog modal sedang aktif.

---

## 🚀 10. Rencana Pengembangan (Roadmap)

### Fase 1: Fondasi & Sistem Inti (Selesai)
* Implementasi Autentikasi aman (Credentials + Google OAuth).
* Sistem Profil Pengguna dan Preferensi Game detail.
* Pencarian Teammate dengan filter game, rank, dan role.
* Real-time Private Chat (Pusher) dan upload gambar (UploadThing).

### Fase 2: Ekosistem Sosial & Moderasi (Selesai)
* Sistem pertemanan (Friend Request) dan pelacakan status online real-time.
* Global Chat komunitas dengan system broadcast.
* Sistem Review mabar & kalkulasi rating reputasi secara otomatis.
* Panel Admin untuk moderasi user, game, laporan, audit log, dan support inbox.

### Fase 3: Skalabilitas & Fitur Lanjutan (Masa Depan)
* **Integrasi Discord:** Menghubungkan akun Discord pengguna dan memungkinkan pembuatan *voice channel* mabar secara otomatis.
* **Algoritma Kecocokan (Compatibility Matching):** Rekomendasi teammate otomatis menggunakan analisis kecocokan profil, rating, kesamaan jam bermain, dan playstyle.
* **Sistem Room/Lobby Mabar:** Pengguna dapat membuat lobby mabar terbuka dan mengundang teman atau pemain lain untuk bergabung dalam satu grup tim sebelum mulai bermain.
* **Mobile App (React Native):** Porting aplikasi web ke platform seluler (Android & iOS) dengan fitur push notification native.
