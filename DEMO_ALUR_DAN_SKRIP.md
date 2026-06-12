# Alur Demo Sistem & Skrip Video Demonstrasi FindMate (Bahan Skripsi)

Dokumen ini disusun untuk membantu Anda melakukan demonstrasi aplikasi web FindMate di hadapan dosen pembimbing maupun penguji skripsi. Alur dibagi berdasarkan peran masing-masing aktor, diikuti oleh draf skrip video rekaman secara mendetail lengkap dengan petunjuk visual, teks narasi, dan penjelasan teknologi yang digunakan.

---

# Bagian 1: Peta Alur Demo Per Aktor

```mermaid
flowchart TD
    subgraph Aktor 1: Calon Pengguna Baru / Guest
        A[Akses Landing Page] --> B{Metode Registrasi}
        B -- Email & Sandi --> C[Kirim Form Registrasi]
        C --> D[Kirim Email SMTP Nodemailer]
        D --> E[Klik Link Verifikasi Rute /verify-email]
        B -- Google OAuth --> F[Login & Auto-Verify]
        E --> G[Setup Profil Game /setup-profile]
        F --> G
    end

    subgraph Aktor 2: Pemain Aktif / Player
        G --> H[Masuk Dashboard Utama]
        H --> I[Cari Teman di Rute /find]
        I --> J[Filter Game, Rank, Role, Min. Rating]
        J --> K[Kirim Permintaan Pertemanan - Real-Time Pusher]
        K --> L[Teman Menerima Permintaan di Notifikasi]
        L --> M[Buka Rute /chat]
        M --> N[Kirim Pesan Real-Time & Unggah Screenshot - UploadThing]
        N --> O[Mabar Selesai & Beri Ulasan/Rating - Review]
        O --> P[Laporkan Pemain Toxic - Report]
    end

    subgraph Aktor 3: Administrator / Admin
        Q[Login Akun Admin] --> R[Masuk Dashboard Admin /admin]
        R --> S[Kelola Game & Rank /admin/games]
        R --> T[Moderasi Laporan Masuk /admin/reports]
        T --> U[Verifikasi Laporan & Blokir Akun - Ban User]
        U --> V[Sistem NextAuth JWT & Server Layout Memblokir Akses User Terkait]
    end
```

---

# Bagian 2: Skrip Lengkap Video Demonstrasi

*   **Total Estimasi Durasi:** 7 - 10 Menit
*   **Tema Desain:** Modern, Premium, Real-time
*   **Format Pembagian:** **Visual** (apa yang ditampilkan), **Audio/Narasi** (apa yang Anda ucapkan), dan **Penjelasan Teknis** (poin penting untuk menjawab pertanyaan dosen pembimbing).

---

## SCENE 1: Pembuka & Eksplorasi Landing Page
*   **Durasi:** 00:00 - 01:15
*   **Visual:** 
    *   Tampilkan halaman beranda (`/`).
    *   Gerakkan kursor untuk menunjukkan latar belakang interaktif (efek partikel mengalir menggunakan komponen `Particles` dan grid halus).
    *   Arahkan kursor ke tombol "Start Finding Mates" dan navigasi menu (Features, Games).
    *   Scroll ke bawah untuk memperlihatkan bagian "Why Choose FindMate?" (Smart Matchmaking, Real-time Chat, Community Reviews) dan daftar game yang didukung (Valorant, Mobile Legends, dll).
*   **Narasi / Voiceover:**
    > *"Halo semuanya, selamat datang. Pada kesempatan kali ini, saya akan mendemonstrasikan sistem FindMate, sebuah aplikasi web berbasis komunitas untuk membantu para gamer menemukan teman mabar ideal secara real-time berdasarkan kriteria spesifik.*
    >
    > *Pertama, kita melihat halaman Landing Page. Halaman ini dirancang dengan gaya modern berlatar belakang gelap, dihiasi efek partikel interaktif dan grid guna memberikan kesan estetika gaming yang premium. Di sini, pengunjung dapat melihat sekilas fitur utama seperti pencarian pintar, fitur obrolan instan, sistem ulasan komunitas, serta daftar game populer yang didukung oleh sistem kami."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   UI dibangun menggunakan **React 19** dan **Tailwind CSS v4** dengan arsitektur **CSS-First** yang memanfaatkan Rust-based Oxide compiler untuk performa loading yang sangat cepat.
    *   Animasi partikel menggunakan elemen Canvas yang dioptimalkan agar berjalan lancar tanpa membebani GPU/CPU browser (hardware acceleration).

---

## SCENE 2: Registrasi Akun & Verifikasi Email (Aktor: Guest)
*   **Durasi:** 01:15 - 02:45
*   **Visual:**
    *   Klik tombol "Sign Up" di navigasi kanan atas. Rute beralih ke `/register`.
    *   Isi formulir pendaftaran: Username, Email (gunakan email dummy/aktif untuk demo), dan Password.
    *   Klik tombol "Create Account". Tunjukkan pesan notifikasi "Verification email sent. Please check your inbox."
    *   Buka tab baru, masuk ke akun Gmail Anda. Perlihatkan email masuk berisi tautan verifikasi berlogo FindMate.
    *   Klik tombol/link verifikasi pada email tersebut. Halaman akan terbuka kembali ke rute `/verify-email` yang menunjukkan status sukses, kemudian mengarahkan ke halaman login.
*   **Narasi / Voiceover:**
    > *"Sekarang, mari kita simulasikan alur aktor pertama: Calon Pengguna Baru yang mendaftar secara manual.*
    >
    > *Kita masuk ke form registrasi dan mengisi data kredensial. Demi keamanan platform dan menghindari spam oleh bot, sistem mewajibkan verifikasi email.*
    >
    > *Setelah mengklik daftar, sistem akan mengirimkan email verifikasi secara otomatis. Sekarang saya buka kotak masuk email saya... Nah, email dari FindMate sudah masuk. Di dalamnya terdapat tautan verifikasi unik yang ditandatangani secara aman. Ketika tautan ini diklik, status email pengguna di database langsung diperbarui menjadi terverifikasi, dan akun siap digunakan untuk masuk ke dalam sistem."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   Keamanan password menggunakan algoritma **bcryptjs** dengan *salting* dan *one-way hashing* sebelum disimpan ke basis data PostgreSQL.
    *   Pengiriman email memanfaatkan SMTP Client menggunakan pustaka **Nodemailer** yang dikonfigurasi secara aman di sisi server.
    *   Token verifikasi disimpan dalam tabel `VerificationToken` dengan batas kedaluwarsa 24 jam untuk mencegah eksploitasi berulang.

---

## SCENE 3: Login Google OAuth & Setup Profil Game (Aktor: Guest/Player)
*   **Durasi:** 02:45 - 04:00
*   **Visual:**
    *   Kembali ke halaman `/login`. Klik tombol "Continue with Google".
    *   Tunjukkan proses otentikasi Google Popup. 
    *   Setelah berhasil, layar secara otomatis dialihkan ke halaman `/setup-profile` (karena ini adalah login pertama dan username belum diatur).
    *   Di halaman setup profil, pilih game (contoh: Valorant), masukkan username game, pilih tingkat kemahiran/rank (contoh: Platinum), tentukan peran/role game (contoh: Duelist dan Initiator), serta geser slider waktu bermain (playTime, contoh: 18:00 - 24:00).
    *   Klik "Save Profile" dan masuk ke `/dashboard`.
*   **Narasi / Voiceover:**
    > *"Selain pendaftaran manual, FindMate juga mendukung integrasi masuk instan lewat Google OAuth. Mari kita coba masuk menggunakan Google.*
    >
    > *Karena Google menjamin validitas email, sistem secara otomatis menandai email tersebut sebagai terverifikasi. Pengguna baru langsung diarahkan ke halaman Setup Profil untuk melengkapi data gaming pertamanya.*
    >
    > *Di halaman ini, pengguna dapat memilih game favoritnya, memasukkan ID in-game, serta memilih tingkatan peringkat dan peran yang ia kuasai. Kita juga dapat menentukan rentang waktu mabar yang kita inginkan. Setelah profil disimpan, data preferensi ini akan menjadi acuan utama bagi algoritma pencarian di sistem."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   Autentikasi dikelola terpusat oleh **NextAuth.js v5 (Auth.js)** dengan strategi penyimpanan sesi berbasis **JSON Web Token (JWT)** terenkripsi di dalam **HTTP-Only Cookie** yang dilindungi flag `Secure` dan `SameSite=Lax`.
    *   Data waktu bermain (*play time*) disimpan menggunakan tipe data **JSONB (Json)** di PostgreSQL melalui Prisma ORM. Pendekatan ini memungkinkan penyimpanan data terstruktur fleksibel tanpa perlu menambah join tabel relasional yang membebani server.

---

## SCENE 4: Pencarian Mabar & Notifikasi Pertemanan Real-Time (Aktor: Player)
*   **Durasi:** 04:00 - 05:45
*   **Visual:**
    *   *Tips Demo:* Buka dua browser berbeda atau satu tab biasa dan satu tab *incognito* secara berdampingan (split screen).
    *   **Browser A (Kiri):** Login sebagai User A (pengirim). Masuk ke halaman `/find`.
    *   **Browser B (Kanan):** Login sebagai User B (penerima). Buka halaman Dashboard.
    *   Pada **Browser A**, pilih filter pencarian: Game: **Valorant**, Rank: **Platinum**, Role: **Duelist**, Minimum Rating: **4 Bintang**.
    *   Klik tombol cari. Tampilkan profil User B yang cocok dengan kriteria tersebut.
    *   Pada **Browser A**, klik tombol "Add Friend" pada kartu profil User B.
    *   Perhatikan layar **Browser B** pada saat yang sama. Tunjukkan badge notifikasi berwarna merah langsung menyala di menu navigasi atas tanpa memuat ulang halaman.
    *   Pada **Browser B**, klik ikon notifikasi, lalu klik "Accept" pada permintaan pertemanan dari User A. Status langsung berubah menjadi "Friends".
*   **Narasi / Voiceover:**
    > *"Sekarang kita akan mendemonstrasikan fitur inti: Smart Matchmaking dan interaksi sosial real-time. Di sebelah kiri, saya login sebagai User A, dan di sebelah kanan saya login sebagai User B.*
    >
    > *Di layar User A, saya mengakses menu pencarian teman mabar. Saya memfilter daftar pemain berdasarkan kriteria game Valorant, dengan rank Platinum, role Duelist, dan reputasi minimal 4 bintang. Hasil penyaringan menunjukkan profil User B cocok dengan kriteria tersebut.*
    >
    > *Ketika User A mengklik tombol 'Add Friend', perhatikan layar User B di sebelah kanan secara instan... Notifikasi permintaan pertemanan langsung masuk tanpa perlu memuat ulang halaman! User B kemudian menyetujui permintaan tersebut, dan kini mereka resmi berteman dalam sistem FindMate."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   Proses pencarian menggunakan query relasional Prisma teroptimasi dengan operator `some` dan `in` untuk mencocokkan data preferensi multivariabel dalam satu kali hit ke database.
    *   Penyaluran notifikasi instan dikontrol secara event-driven via WebSocket menggunakan layanan **Pusher**.
    *   Data cache di sisi klien dikelola oleh **TanStack Query v5**, memastikan UI langsung sinkron setelah aksi mutasi berhasil dilakukan.

---

## SCENE 5: Obrolan Chat Real-Time & Media Upload (Aktor: Player)
*   **Durasi:** 05:45 - 07:30
*   **Visual:**
    *   Tetap dalam mode split screen (Browser A dan Browser B).
    *   Kedua user membuka menu `/chat`. Klik pada nama teman yang baru saja ditambahkan.
    *   Ketik dan kirim beberapa pesan instan bolak-balik dari Browser A ke B dan sebaliknya. Tunjukkan pesan terkirim secara instan.
    *   Perlihatkan indikator online status (lingkaran hijau) pada masing-masing foto profil.
    *   Di sisi User A, klik ikon klip kertas/gambar untuk mengunggah berkas screenshot game.
    *   Pilih gambar dari komputer, lalu kirim. Gambar terunggah, menampilkan indikator progress, lalu tampil dengan rapi di gelembung obrolan User A dan User B.
*   **Narasi / Voiceover:**
    > *"Setelah berteman, mereka dapat memulai obrolan langsung di menu Chat. Pesan yang dikirimkan mengalir secara real-time.*
    >
    > *Sistem juga dilengkapi indikator kehadiran online yang melacak status aktif pengguna secara langsung. Selain teks, pengguna dapat mengirimkan tangkapan layar game untuk membuktikan statistik rank mereka.*
    >
    > *Di sini saya akan mencoba mengirimkan gambar. Berkas dikirim langsung dari peramban ke penyimpanan cloud terotentikasi, lalu ditampilkan dengan tata letak visual obrolan yang elegan."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   Chat real-time beroperasi pada kanal privat Pusher `chat-${chatId}` untuk memastikan obrolan bersifat rahasia dan terenkripsi secara logis.
    *   Status kehadiran online global dimonitor menggunakan Pusher Presence Channel (`presence-findmate`) dikombinasikan dengan state manager **Zustand** di sisi klien.
    *   Unggah berkas ditangani oleh **UploadThing API** dengan pembatasan tipe berkas khusus gambar dan batas ukuran maksimal 8MB menggunakan middleware otentikasi server-side.

---

## SCENE 6: Penilaian Reputasi & Pelaporan User Toxic (Aktor: Player)
*   **Durasi:** 07:30 - 08:30
*   **Visual:**
    *   Di halaman chat atau profil teman, klik tombol "Write Review" / "Berikan Ulasan".
    *   Pilih rating bintang (contoh: 5 bintang untuk rekan tim yang baik), ketik ulasan positif (contoh: "Komunikasi sangat bagus, kerja sama tim solid!"), lalu klik kirim.
    *   Kemudian, tunjukkan skenario alternatif: klik tombol "Report User".
    *   Pilih kategori pelanggaran (contoh: Toxic Behavior / Kata-kata kasar) dan ketik penjelasan laporan, lalu klik submit.
*   **Narasi / Voiceover:**
    > *"Untuk membangun komunitas gamer yang sehat dan bebas dari toxic behavior, FindMate menyediakan fitur reputasi.*
    >
    > *Setelah selesai bermain, pengguna dapat saling memberikan penilaian rating bintang 1 hingga 5 serta testimoni tertulis. Penilaian ini akan memengaruhi reputasi global pengguna tersebut di platform.*
    >
    > *Sebaliknya, jika pengguna melakukan tindakan tidak menyenangkan atau toxic selama mabar, kita dapat melaporakannya melalui formulir Report User agar ditindaklanjuti oleh pihak administrator."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   Rating rata-rata (`totalRating`) diperbarui secara otomatis menggunakan trigger database atau mutasi terstruktur Prisma saat ulasan baru disimpan.
    *   Pelaporan disimpan pada model `Report` dengan status awal `PENDING` untuk ditinjau oleh Admin.

---

## SCENE 7: Dashboard Moderasi & Penegakan Hukum (Aktor: Admin)
*   **Durasi:** 08:30 - 10:00
*   **Visual:**
    *   Login menggunakan akun bertipe Admin (atau tunjukkan perpindahan menu ke `/admin`).
    *   Tampilkan halaman Dashboard Admin (`/admin`). Sorot metrik grafik, jumlah pengguna, total game, dan jumlah laporan aktif.
    *   Masuk ke menu `/admin/reports`. Klik laporan terbaru yang dikirim oleh User A terhadap pelaku toxic.
    *   Klik tombol "Ban User" pada panel aksi laporan.
    *   Kembali ke browser milik user yang baru saja dibanned. Coba klik menu lain atau segarkan halaman. Tunjukkan layar otomatis keluar dan teralihkan ke rute utama dengan pesan kesalahan "Your account has been banned".
*   **Narasi / Voiceover:**
    > *"Sekarang kita berpindah ke sudut pandang Aktor ketiga: Administrator.*
    >
    > *Di halaman Admin Dashboard, kita disajikan visualisasi metrik statistik platform. Admin memiliki wewenang penuh atas konten dan pengguna. Saya akan masuk ke menu Reports untuk meninjau laporan pengguna toxic.*
    >
    > *Setelah membaca laporan dan memvalidasi buktinya, Admin memutuskan untuk mengambil tindakan tegas dengan mengklik tombol 'Ban User'.*
    >
    > *Sekarang mari kita lihat apa yang terjadi pada sisi pengguna yang diblokir... Ketika dia mencoba berinteraksi atau mengakses halaman dashboard kembali, sistem secara instan menolak aksesnya di tingkat server, menghancurkan sesi kerjanya, dan mengeluarkannya secara paksa ke halaman utama. Ini membuktikan kekuatan sistem keamanan FindMate."*
*   **Sorotan Teknis (Bahan Skripsi):**
    *   Proteksi rute admin memanfaatkan Server-Side Session check (`await auth()`) di `layout.tsx` pada folder `(admin)`. Jika peran bukan `ADMIN`, akses langsung diputus menggunakan fungsi `redirect`.
    *   Pengecekan blokir pengguna (`isBanned`) dilakukan di tingkat server layout untuk setiap request halaman dashboard. Hal ini menjamin bahwa pengguna yang telah diblokir tidak dapat menggunakan token JWT lama mereka untuk mengakses data aplikasi (Active Session Revocation).

---

# Bagian 3: Tips Sukses Demonstrasi di Depan Dosen Pembimbing

1.  **Siapkan Data Dummy yang Matang:** Isi database dengan beberapa game (Valorant, MLBB, Dota 2) lengkap dengan rank dan role masing-masing sebelum demo dimulai agar Anda tidak perlu menginput data dari awal di hadapan dosen.
2.  **Gunakan Fitur Split Screen:** Demonstrasi real-time Pusher (chat & notifikasi) paling baik ditampilkan secara berdampingan (misal Google Chrome di sebelah kiri dan Firefox/Incognito di sebelah kanan). Ini memberikan dampak visual instan yang sangat meyakinkan.
3.  **Tekankan Keamanan & Efisiensi:** Dosen IT sangat menyukai pembahasan seputar keamanan JWT, pencegahan SQL Injection via Prisma, perlindungan serangan XSS lewat HTTP-Only cookies, dan optimasi bandwidth unggahan media langsung ke Cloud Storage. Pastikan Anda menguasai istilah-istilah ini!
