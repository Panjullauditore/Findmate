# Panduan Diagram Skripsi — FindMate

Dokumen ini berisi daftar lengkap apa saja yang perlu dibuat untuk setiap jenis diagram berdasarkan analisis sistem FindMate.

---

## 0. Software Requirements Specification (SRS)

Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS) ini merangkum kebutuhan fungsional dan non-fungsional dari sistem FindMate.

### 0.1. Deskripsi Umum Sistem
FindMate adalah platform berbasis web yang dirancang untuk membantu para gamer menemukan teman satu tim (teammates) yang cocok berdasarkan kecocokan game, rank, role, dan rating. Sistem ini mendukung interaksi real-time seperti global chat, private chat dengan gambar, review pemain, notifikasi instan, serta dashboard administrasi penuh.

### 0.2. Kebutuhan Fungsional (Functional Requirements)

Tabel di bawah ini menjelaskan daftar spesifikasi kebutuhan fungsional (Functional Requirements) dari sistem FindMate:

| No | SRS-ID | Deskripsi |
|----|--------|-----------|
| 1 | SRS-FM-F-01 | Sistem harus memfasilitasi pembuatan akun baru menggunakan email dan password. |
| 2 | SRS-FM-F-02 | Sistem harus mengirimkan link verifikasi email melalui SMTP server saat registrasi untuk memastikan email valid. |
| 3 | SRS-FM-F-03 | Sistem harus memvalidasi login menggunakan email dan password terdaftar. |
| 4 | SRS-FM-F-04 | Sistem harus mendukung login alternatif cepat menggunakan Google OAuth. |
| 5 | SRS-FM-F-05 | Sistem harus mewajibkan pengguna baru via Google OAuth untuk mengeset username yang unik. |
| 6 | SRS-FM-F-06 | Sistem harus membatasi perubahan username dengan cooldown selama 14 hari sejak perubahan terakhir. |
| 7 | SRS-FM-F-07 | Sistem harus memungkinkan pengguna memperbarui bio, nama lengkap, dan foto profil. |
| 8 | SRS-FM-F-08 | Sistem harus mengintegrasikan pihak ketiga (UploadThing) untuk upload foto profil secara aman. |
| 9 | SRS-FM-F-09 | Pengguna harus dapat menghapus akun mereka sendiri secara permanen (menghapus preferensi, pesan, dan data secara cascade). |
| 10 | SRS-FM-F-10 | Pengguna harus dapat mengatur preferensi bermain game (pilihan game, rank terakhir, role yang dikuasai, dan jam bermain). |
| 11 | SRS-FM-F-11 | Pengguna harus dapat menghapus preferensi game tertentu dari profilnya. |
| 12 | SRS-FM-F-12 | Pengguna harus dapat mencari pemain lain berdasarkan filter game, rank, role, rating, dan teks pencarian. |
| 13 | SRS-FM-F-13 | Pengguna harus dapat melihat profil publik pemain lain termasuk preferensi game mereka, rata-rata rating, dan review yang pernah diterima. |
| 14 | SRS-FM-F-14 | Pengguna harus dapat mengirimkan permintaan pertemanan ke pengguna lain. |
| 15 | SRS-FM-F-15 | Pengguna harus dapat menerima atau menolak permintaan pertemanan yang masuk. |
| 16 | SRS-FM-F-16 | Pengguna harus dapat melihat daftar teman mereka yang terdaftar dan memantau status online mereka secara real-time. |
| 17 | SRS-FM-F-17 | Pengguna yang berteman harus dapat berkirim pesan pribadi secara real-time menggunakan WebSocket (Pusher). |
| 18 | SRS-FM-F-18 | Pengguna harus dapat mengirimkan gambar (maksimal 3 file) di dalam ruang chat pribadi. |
| 19 | SRS-FM-F-19 | Pengguna harus dapat menghapus pesan pribadi yang dikirimnya dalam batas waktu maksimal 3 menit sejak pesan dikirim. |
| 20 | SRS-FM-F-20 | Pengguna harus dapat berkirim pesan di saluran obrolan global komunitas. |
| 21 | SRS-FM-F-21 | Sistem harus mengirimkan notifikasi real-time untuk pesan baru, permintaan pertemanan baru, dan review baru. |
| 22 | SRS-FM-F-22 | Pengguna harus dapat menghubungi administrator secara langsung melalui inbox bantuan support. |
| 23 | SRS-FM-F-23 | Pengguna harus dapat memberikan rating bintang (1-5) dan ulasan teks kepada pengguna lain setelah bermain bersama. |
| 24 | SRS-FM-F-24 | Sistem secara otomatis menghitung ulang rata-rata rating pengguna setiap kali menerima review baru. |
| 25 | SRS-FM-F-25 | Admin harus dapat memantau statistik platform (total user, user terbanned, jumlah game, laporan tertunda, review, dan total pesan global). |
| 26 | SRS-FM-F-26 | Admin harus dapat melihat daftar pengguna, memblokir (*ban*), membuka blokir (*unban*), serta menghapus akun pengguna. |
| 27 | SRS-FM-F-27 | Admin harus memiliki akses CRUD penuh untuk mengelola game, beserta role dan rank terkait untuk masing-masing game. |
| 28 | SRS-FM-F-28 | Admin harus dapat meninjau laporan pelanggaran dari pengguna, menolak laporan (*dismiss*), atau melakukan tindakan blokir langsung terhadap pelanggar. |
| 29 | SRS-FM-F-29 | Admin harus dapat menghapus pesan yang melanggar aturan di global chat. |
| 30 | SRS-FM-F-30 | Admin harus dapat melihat dan membalas pesan bantuan dari pengguna di Support Inbox. |
| 31 | SRS-FM-F-31 | Admin harus dapat mengirim pesan siaran sistem (*broadcast*) yang akan disematkan (*pinned*) di bagian atas global chat komunitas. |
| 32 | SRS-FM-F-32 | Sistem harus mencatat setiap tindakan administratif yang dilakukan admin ke dalam log aktivitas admin (`AdminLog`) disertai dengan IP address. |

### 0.3. Kebutuhan Non-Fungsional (Non-Functional Requirements)

Tabel di bawah ini menjelaskan daftar spesifikasi kebutuhan non-fungsional (Non-Functional Requirements) dari sistem FindMate:

| No | SRS-ID | Deskripsi |
|----|--------|-----------|
| 1 | SRS-FM-NF-01 | Pengiriman pesan di global chat dan private chat harus memiliki latensi di bawah 1 detik (menggunakan WebSocket Pusher). |
| 2 | SRS-FM-NF-02 | Sandi pengguna harus dienkripsi menggunakan algoritma hashing satu arah yang aman (`bcrypt`) sebelum disimpan di database. |
| 3 | SRS-FM-NF-03 | Sesi autentikasi harus dikelola dengan aman menggunakan JSON Web Token (JWT) yang disimpan dalam cookie terenkripsi (`httpOnly`). |
| 4 | SRS-FM-NF-04 | Sistem harus dibangun di atas arsitektur serverless (Next.js App Router) dan dideploy ke Vercel dengan koneksi database PostgreSQL terkelola (Neon Cloud) untuk memastikan responsivitas yang tinggi. |
| 5 | SRS-FM-NF-05 | Antarmuka pengguna (UI) wajib menggunakan prinsip desain responsif (TailwindCSS & Shadcn UI) agar dapat diakses dengan baik melalui perangkat desktop maupun mobile. |
| 6 | SRS-FM-NF-06 | File gambar yang diupload ke UploadThing harus divalidasi tipe filenya (hanya format gambar) dan ukuran maksimal 4MB per file. |

### 0.4. Hubungan Traceability (SRS FR $\leftrightarrow$ Use Case ID)

Berikut adalah tabel penelusuran dari spesifikasi kebutuhan fungsional (FR) ke ID Use Case:

| No | SRS-ID | Use Case ID |
|----|--------|-------------|
| 1 | SRS-FM-F-01 | UC-FM-02 |
| 2 | SRS-FM-F-02 | UC-FM-02, UC-FM-05 |
| 3 | SRS-FM-F-03 | UC-FM-03 |
| 4 | SRS-FM-F-04 | UC-FM-04 |
| 5 | SRS-FM-F-05 | UC-FM-08 |
| 6 | SRS-FM-F-06 | UC-FM-09 |
| 7 | SRS-FM-F-07 | UC-FM-09 |
| 8 | SRS-FM-F-08 | UC-FM-09a |
| 9 | SRS-FM-F-09 | UC-FM-10 |
| 10 | SRS-FM-F-10 | UC-FM-11 |
| 11 | SRS-FM-F-11 | UC-FM-12 |
| 12 | SRS-FM-F-12 | UC-FM-13 |
| 13 | SRS-FM-F-13 | UC-FM-24a |
| 14 | SRS-FM-F-14 | UC-FM-14 |
| 15 | SRS-FM-F-15 | UC-FM-15 |
| 16 | SRS-FM-F-16 | UC-FM-16 |
| 17 | SRS-FM-F-17 | UC-FM-17 |
| 18 | SRS-FM-F-18 | UC-FM-18 |
| 19 | SRS-FM-F-19 | UC-FM-19 |
| 20 | SRS-FM-F-20 | UC-FM-20 |
| 21 | SRS-FM-F-21 | UC-FM-14, UC-FM-17, UC-FM-21, UC-FM-22, UC-FM-23 |
| 22 | SRS-FM-F-22 | UC-FM-24 |
| 23 | SRS-FM-F-23 | UC-FM-21 |
| 24 | SRS-FM-F-24 | UC-FM-09b, UC-FM-21 |
| 25 | SRS-FM-F-25 | UC-FM-26 |
| 26 | SRS-FM-F-26 | UC-FM-27, UC-FM-29 |
| 27 | SRS-FM-F-27 | UC-FM-28 |
| 28 | SRS-FM-F-28 | UC-FM-29 |
| 29 | SRS-FM-F-29 | UC-FM-30 |
| 30 | SRS-FM-F-30 | UC-FM-31 |
| 31 | SRS-FM-F-31 | UC-FM-32 |
| 32 | SRS-FM-F-32 | UC-FM-27, UC-FM-28, UC-FM-29, UC-FM-30, UC-FM-31a, UC-FM-32 |

---

## 1. Daftar Use Case

### Aktor:
1. **Guest** (pengunjung belum login)
2. **User** (pengguna terdaftar)
3. **Admin** (administrator sistem)
4. **Sistem Eksternal**: Google OAuth, Pusher (WebSocket), UploadThing (File Storage), SMTP Mail Server

### Use Case per Aktor:

#### Guest:
- UC-FM-01: Melihat halaman landing page
- UC-FM-02: Registrasi akun (email/password)
- UC-FM-03: Login (email/password)
- UC-FM-04: Login via Google OAuth
- UC-FM-05: Verifikasi email
- UC-FM-06: Melihat daftar pemain (Find Teammates) — tanpa aksi add/chat
- UC-FM-07: Melihat halaman Terms of Service & Privacy Policy
- UC-FM-07a: Melihat global chat (read-only, tanpa bisa kirim pesan)

#### User:
- UC-FM-08: Setup username (pertama kali login Google)
- UC-FM-09: Mengelola profil (edit bio, username)
- UC-FM-09a: Upload foto profil (via UploadThing)
- UC-FM-09b: Melihat review yang diterima di halaman profil
- UC-FM-10: Menghapus akun sendiri
- UC-FM-11: Mengatur preferensi game (pilih game, rank, role)
- UC-FM-12: Menghapus preferensi game
- UC-FM-13: Mencari pemain (filter berdasarkan game, rank, role, rating)
- UC-FM-14: Mengirim friend request
- UC-FM-15: Menerima/menolak friend request
- UC-FM-16: Melihat daftar teman
- UC-FM-17: Mengirim pesan pribadi (private chat)
- UC-FM-18: Mengirim gambar di chat (upload via UploadThing)
- UC-FM-19: Menghapus pesan sendiri (dalam 3 menit)
- UC-FM-20: Mengirim pesan di global chat
- UC-FM-21: Memberikan review & rating ke pemain lain
- UC-FM-22: Melaporkan pengguna (submit report)
- UC-FM-23: Melihat notifikasi real-time
- UC-FM-24: Menghubungi admin (chat support/inbox)
- UC-FM-24a: Melihat profil publik user lain (hover card)
- UC-FM-25: Logout

#### Admin:
- UC-FM-26: Melihat dashboard statistik (total user, game, report)
- UC-FM-27: Mengelola pengguna (lihat daftar, ban/unban, hapus user)
- UC-FM-28: Mengelola game (CRUD game, roles, ranks)
- UC-FM-29: Mengelola laporan (lihat, dismiss, ban user dari report)
- UC-FM-30: Moderasi global chat (hapus pesan)
- UC-FM-31: Membalas pesan user via Support Inbox
- UC-FM-31a: Melihat admin log/audit trail di dashboard
- UC-FM-32: Mengirim system broadcast di global chat

---

### Tabel 1.1 Daftar Use Case

| No | UC-FM-ID | Nama Use case | Aktor |
|----|-------|---------------|-------|
| 1 | UC-FM-01 | Melihat Landing Page | Guest |
| 2 | UC-FM-02 | Registrasi Akun | Guest |
| 3 | UC-FM-03 | Login (Credentials) | Guest |
| 4 | UC-FM-04 | Login via Google OAuth | Guest |
| 5 | UC-FM-05 | Verifikasi Email | Guest |
| 6 | UC-FM-06 | Melihat Daftar Pemain | Guest |
| 7 | UC-FM-07 | Melihat Terms & Privacy | Guest |
| 8 | UC-FM-07a | Melihat Global Chat (Read-only) | Guest |
| 9 | UC-FM-08 | Setup Username | User |
| 10 | UC-FM-09 | Mengelola Profil | User |
| 11 | UC-FM-09a | Upload Foto Profil | User |
| 12 | UC-FM-09b | Melihat Review Diterima | User |
| 13 | UC-FM-10 | Menghapus Akun | User |
| 14 | UC-FM-11 | Mengatur Preferensi Game | User |
| 15 | UC-FM-12 | Menghapus Preferensi Game | User |
| 16 | UC-FM-13 | Mencari Pemain | User |
| 17 | UC-FM-14 | Mengirim Friend Request | User |
| 18 | UC-FM-15 | Menerima/Menolak Friend Request | User |
| 19 | UC-FM-16 | Melihat Daftar Teman | User |
| 20 | UC-FM-17 | Mengirim Pesan Pribadi | User |
| 21 | UC-FM-18 | Mengirim Gambar di Chat | User |
| 22 | UC-FM-19 | Menghapus Pesan Sendiri | User |
| 23 | UC-FM-20 | Mengirim Pesan Global Chat | User |
| 24 | UC-FM-21 | Memberikan Review & Rating | User |
| 25 | UC-FM-22 | Melaporkan Pengguna | User |
| 26 | UC-FM-23 | Melihat Notifikasi Real-time | User |
| 27 | UC-FM-24 | Menghubungi Admin (Support) | User |
| 28 | UC-FM-24a | Melihat Profil Publik User Lain | User |
| 29 | UC-FM-25 | Logout | User |
| 30 | UC-FM-26 | Melihat Dashboard Statistik | Admin |
| 31 | UC-FM-27 | Mengelola Pengguna | Admin |
| 32 | UC-FM-28 | Mengelola Game | Admin |
| 33 | UC-FM-29 | Mengelola Laporan | Admin |
| 34 | UC-FM-30 | Moderasi Global Chat | Admin |
| 35 | UC-FM-31 | Membalas Pesan via Support Inbox | Admin |
| 36 | UC-FM-31a | Melihat Admin Log/Audit Trail | Admin |
| 37 | UC-FM-32 | Mengirim System Broadcast | Admin |

---

## 2. Use Case Diagram

Buat **3 diagram terpisah** per aktor + 1 hubungan antar aktor:

### 2.1. Use Case Diagram — Guest

**Aktor**: Guest, Sistem Eksternal (Google OAuth, SMTP)

| Use Case | Relasi |
|----------|--------|
| UC-FM-01 Melihat Landing Page | — |
| UC-FM-02 Registrasi Akun | `<<include>>` → UC-FM-05 Verifikasi Email |
| UC-FM-03 Login (Credentials) | — |
| UC-FM-04 Login via Google OAuth | — |
| UC-FM-05 Verifikasi Email | `<<include>>` → SMTP Mail Server |
| UC-FM-06 Melihat Daftar Pemain | — |
| UC-FM-07 Melihat Terms & Privacy | — |
| UC-FM-07a Melihat Global Chat (read-only) | — |

### 2.2. Use Case Diagram — User

**Aktor**: User, Sistem Eksternal (Pusher, UploadThing)

| Use Case | Relasi |
|----------|--------|
| UC-FM-08 Setup Username | — |
| UC-FM-09 Mengelola Profil | — |
| UC-FM-09a Upload Foto Profil | `<<include>>` → UploadThing |
| UC-FM-09b Melihat Review yang Diterima | — |
| UC-FM-10 Menghapus Akun | — |
| UC-FM-11 Mengatur Preferensi Game | — |
| UC-FM-12 Menghapus Preferensi Game | — |
| UC-FM-13 Mencari Pemain | `<<extend>>` → UC-FM-14 Kirim Friend Request |
| | `<<extend>>` → UC-FM-22 Laporkan Pengguna |
| UC-FM-14 Mengirim Friend Request | `<<include>>` → UC-FM-23 Notifikasi Real-time |
| UC-FM-15 Menerima/Menolak Friend Request | — |
| UC-FM-16 Melihat Daftar Teman | — |
| UC-FM-17 Mengirim Pesan Pribadi | `<<include>>` → Pusher (real-time) |
| UC-FM-18 Mengirim Gambar di Chat | `<<include>>` → UploadThing |
| UC-FM-19 Menghapus Pesan Sendiri | — |
| UC-FM-20 Mengirim Pesan Global Chat | `<<include>>` → Pusher (broadcast) |
| UC-FM-21 Memberikan Review & Rating | — |
| UC-FM-22 Melaporkan Pengguna | — |
| UC-FM-23 Melihat Notifikasi Real-time | `<<include>>` → Pusher |
| UC-FM-24 Menghubungi Admin (Support) | `<<include>>` → Pusher (real-time) |
| UC-FM-24a Melihat Profil Publik User Lain | — |
| UC-FM-25 Logout | — |

### 2.3. Use Case Diagram — Admin

**Aktor**: Admin, Sistem Eksternal (Pusher)

| Use Case | Relasi |
|----------|--------|
| UC-FM-26 Melihat Dashboard Statistik | — |
| UC-FM-27 Mengelola Pengguna (ban/unban/hapus) | — |
| UC-FM-28 Mengelola Game (CRUD) | — |
| UC-FM-29 Mengelola Laporan | `<<extend>>` → UC-FM-27 Ban User |
| UC-FM-30 Moderasi Global Chat (hapus pesan) | — |
| UC-FM-31 Membalas Pesan via Support Inbox | `<<include>>` → Pusher (real-time) |
| UC-FM-31a Melihat Admin Log/Audit Trail | — |
| UC-FM-32 Mengirim System Broadcast | `<<include>>` → Pusher (broadcast) |

### 2.4. Hubungan Generalization Antar Aktor

```
Guest ◁—— User ◁—— Admin
```

- **User** mewarisi semua use case milik **Guest** (UC-FM-01 s.d. UC-FM-07a)
- **Admin** mewarisi beberapa use case milik **User** (UC-FM-20 Global Chat, UC-FM-17 Private Chat, dll.)

---

## 3. Use Case Scenario

Berikut adalah skenario naratif (Use Case Scenario) untuk setiap use case utama sistem FindMate, menggunakan format tabel terperinci:

### Tabel 3.1 Use Case Scenario Registrasi Akun
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-02 |
| **Mencakup SRS** | SRS-FM-F-01, SRS-FM-F-02 |
| **Deskripsi** | Guest melakukan registrasi akun baru menggunakan email dan password. |
| **Aktor** | Guest |
| **Kondisi Awal** | Guest berada pada halaman registrasi akun. |
| **Skenario Utama** | 1. Pengguna memasukkan email, password, dan konfirmasi password.<br>2. Pengguna mengeklik tombol 'Daftar'.<br>3. Sistem memvalidasi kelengkapan dan format data masukan.<br>4. Sistem melakukan enkripsi hashing password menggunakan bcrypt.<br>5. Sistem menyimpan data pengguna ke database dengan status email belum terverifikasi.<br>6. Sistem membuat token verifikasi email.<br>7. Sistem mengirim email verifikasi berisi tautan konfirmasi via SMTP Server.<br>8. Sistem menampilkan notifikasi sukses dan menginstruksikan pengguna memeriksa inbox email. |
| **Skenario Alternatif** | 1. Validasi input gagal karena format email salah atau password kurang dari 8 karakter.<br>2. Sistem menampilkan pesan kesalahan sesuai dengan jenis validasi yang gagal.<br>3. ATAU jika alamat email sudah terdaftar sebelumnya, sistem membatalkan penyimpanan, mengembalikan status error 409 (Conflict), dan menampilkan pesan bahwa email telah terpakai. |

### Tabel 3.2 Use Case Scenario Login (Credentials)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-03 |
| **Mencakup SRS** | SRS-FM-F-03 |
| **Deskripsi** | Guest masuk ke sistem menggunakan kredensial email dan password terdaftar. |
| **Aktor** | Guest |
| **Kondisi Awal** | Guest berada pada halaman login. |
| **Skenario Utama** | 1. Pengguna memasukkan email dan password.<br>2. Pengguna mengeklik tombol 'Masuk'.<br>3. Sistem mencari data pengguna di database berdasarkan email.<br>4. Sistem memverifikasi kecocokan password menggunakan bcrypt.compare().<br>5. Sistem memverifikasi status banned pengguna.<br>6. Sistem membuat sesi JSON Web Token (JWT) yang aman.<br>7. Sistem menyimpan JWT ke cookie browser bertipe httpOnly.<br>8. Sistem mengalihkan pengguna ke halaman beranda utama (Find Teammates). |
| **Skenario Alternatif** | 1. Autentikasi gagal karena email belum diverifikasi.<br>2. Sistem membatalkan login dan menampilkan pesan untuk memverifikasi email.<br>3. ATAU jika password salah / user tidak ditemukan, sistem menampilkan pesan error kredensial salah.<br>4. ATAU jika akun berstatus banned, sistem menampilkan pesan error pemblokiran. |

### Tabel 3.3 Use Case Scenario Login via Google OAuth
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-04 |
| **Mencakup SRS** | SRS-FM-F-04 |
| **Deskripsi** | Guest masuk ke sistem menggunakan integrasi akun Google OAuth. |
| **Aktor** | Guest |
| **Kondisi Awal** | Guest berada pada halaman login. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol 'Login dengan Google'.<br>2. Sistem mengarahkan pengguna ke halaman persetujuan Google OAuth.<br>3. Pengguna memilih akun Google yang akan digunakan.<br>4. Google OAuth memproses otentikasi dan mengembalikan token serta data profil (email, nama, foto) ke sistem.<br>5. Sistem mengecek di database apakah email pengguna sudah terdaftar.<br>6. Jika belum, sistem mendaftarkan pengguna baru (create user) secara otomatis serta menandai email langsung sebagai terverifikasi (emailVerified diisi dengan timestamp saat ini).<br>7. Sistem membuat sesi JWT dan menyimpan ke cookie httpOnly.<br>8. Sistem mengalihkan pengguna ke halaman Setup Username jika login pertama kali, atau ke halaman beranda jika sudah pernah login. |
| **Skenario Alternatif** | 1. Pengguna membatalkan proses otentikasi di halaman Google.<br>2. Google OAuth mengembalikan kode error pembatalan.<br>3. Sistem menampilkan pesan error bahwa masuk dengan Google dibatalkan.<br>4. ATAU jika akun Google terkait berstatus banned, sistem menampilkan pesan error pemblokiran. |

### Tabel 3.4 Use Case Scenario Verifikasi Email
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-05 |
| **Mencakup SRS** | SRS-FM-F-02 |
| **Deskripsi** | Guest mengaktifkan akunnya melalui token verifikasi yang dikirimkan ke email. |
| **Aktor** | Guest |
| **Kondisi Awal** | Guest membuka tautan verifikasi di email dari sistem. |
| **Skenario Utama** | 1. Pengguna mengeklik link verifikasi email.<br>2. Halaman verifikasi email terbuka di browser.<br>3. Sistem mengekstrak token dari parameter URL.<br>4. Sistem mencari token verifikasi di database dan mengecek tanggal kedaluwarsa.<br>5. Sistem memperbarui field emailVerified pada User dengan tanggal saat ini.<br>6. Sistem menghapus token verifikasi dari database.<br>7. Halaman menampilkan pesan sukses verifikasi akun. |
| **Skenario Alternatif** | 1. Token tidak ditemukan di database atau tidak cocok.<br>2. Sistem menampilkan pesan error bahwa tautan verifikasi tidak valid.<br>3. ATAU jika token telah kedaluwarsa, sistem menampilkan pesan kedaluwarsa dan menampilkan tombol untuk mengirim ulang tautan verifikasi baru. |

### Tabel 3.5 Use Case Scenario Setup Username
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-08 |
| **Mencakup SRS** | SRS-FM-F-05 |
| **Deskripsi** | User baru dari login Google membuat username unik pertamanya. |
| **Aktor** | User |
| **Kondisi Awal** | User baru pertama kali masuk via Google OAuth dan berada pada halaman Setup Username. |
| **Skenario Utama** | 1. Pengguna memasukkan username yang diinginkan.<br>2. Pengguna mengeklik tombol 'Simpan'.<br>3. Sistem memvalidasi format username (tanpa karakter khusus).<br>4. Sistem mengecek keunikan username ke database.<br>5. Sistem menyimpan username baru ke database.<br>6. Sistem mengalihkan pengguna ke beranda utama. |
| **Skenario Alternatif** | 1. Username yang dimasukkan sudah dipakai oleh pengguna lain.<br>2. Sistem membatalkan penyimpanan dan menampilkan pesan error username telah terpakai.<br>3. ATAU jika input kosong atau format tidak sesuai, sistem meminta pengguna memperbaikinya. |

### Tabel 3.6 Use Case Scenario Mengelola Profil
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-09 |
| **Mencakup SRS** | SRS-FM-F-07 |
| **Deskripsi** | User mengubah informasi profil seperti bio, nama lengkap, atau username. |
| **Aktor** | User |
| **Kondisi Awal** | User berada di halaman pengaturan profil. |
| **Skenario Utama** | 1. Pengguna mengubah data bio, nama lengkap, atau mengedit username.<br>2. Pengguna mengeklik tombol 'Simpan Perubahan'.<br>3. Sistem memvalidasi input data.<br>4. Jika username diubah, sistem mengecek cooldown perubahan (maksimal 1 kali dalam 14 hari).<br>5. Sistem mengecek keunikan username ke database.<br>6. Sistem memperbarui data profil pengguna di database.<br>7. Sistem menampilkan notifikasi sukses pembaruan profil. |
| **Skenario Alternatif** | 1. Pengguna mengubah username dalam rentang waktu kurang dari 14 hari sejak perubahan terakhir.<br>2. Sistem membatalkan penyimpanan dan menampilkan error cooldown aktif.<br>3. ATAU jika username baru sudah terdaftar untuk user lain, sistem menampilkan error username duplikat. |

### Tabel 3.7 Use Case Scenario Upload Foto Profil
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-09a |
| **Mencakup SRS** | SRS-FM-F-08 |
| **Deskripsi** | User mengunggah foto profil baru menggunakan pihak ketiga UploadThing. |
| **Aktor** | User |
| **Kondisi Awal** | User berada pada tab pengeditan foto profil. |
| **Skenario Utama** | 1. Pengguna mengeklik area unggah foto profil.<br>2. Pengguna memilih file gambar dari galeri perangkat.<br>3. Sistem memvalidasi tipe file (harus image/*) dan ukuran (maksimal 4MB).<br>4. Sistem mengunggah file tersebut ke UploadThing secara asinkron.<br>5. UploadThing menyimpan file dan mengembalikan URL gambar.<br>6. Sistem memperbarui URL foto profil di database pengguna.<br>7. Sistem memperbarui tampilan foto profil di UI secara instan. |
| **Skenario Alternatif** | 1. Ukuran file melebihi 4MB atau format bukan gambar.<br>2. Sistem menghentikan upload dan memunculkan error file tidak valid.<br>3. ATAU unggahan gagal karena masalah koneksi, sistem mengembalikan pesan kegagalan unggah. |

### Tabel 3.8 Use Case Scenario Melihat Review yang Diterima
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-09b |
| **Mencakup SRS** | SRS-FM-F-24 |
| **Deskripsi** | User mengunjungi halaman profilnya sendiri atau profil user lain untuk melihat ulasan. |
| **Aktor** | User |
| **Kondisi Awal** | User mengunjungi profil target. |
| **Skenario Utama** | 1. Pengguna membuka tab ulasan di halaman profil.<br>2. Sistem mengirimkan request untuk memuat daftar ulasan pengguna terkait.<br>3. Sistem mengambil data review dan rating dari database.<br>4. Sistem menampilkan daftar ulasan berupa bintang rating, tanggal ulasan, nama pengulas, dan teks komentar. |
| **Skenario Alternatif** | 1. Pengguna belum memiliki ulasan sama sekali.<br>2. Sistem menampilkan pesan informasi bahwa ulasan masih kosong. |

### Tabel 3.9 Use Case Scenario Menghapus Akun
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-10 |
| **Mencakup SRS** | SRS-FM-F-09 |
| **Deskripsi** | User menghapus akunnya sendiri secara permanen dari sistem. |
| **Aktor** | User |
| **Kondisi Awal** | User berada di halaman pengaturan akun tingkat lanjut. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol 'Hapus Akun'.<br>2. Sistem menampilkan modal peringatan dan konfirmasi.<br>3. Pengguna mengeklik tombol konfirmasi 'Hapus Permanen'.<br>4. Sistem menghapus data pengguna di database secara cascade (preferensi game, log, pesan chat terhapus otomatis).<br>5. Sistem menghapus cookie sesi aktif dari browser.<br>6. Sistem mengalihkan pengguna kembali ke halaman landing page. |
| **Skenario Alternatif** | 1. Penghapusan gagal akibat kendala transaksi database.<br>2. Sistem membatalkan proses dan menampilkan pesan error sistem sedang sibuk. |

### Tabel 3.10 Use Case Scenario Mengatur Preferensi Game
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-11 |
| **Mencakup SRS** | SRS-FM-F-10 |
| **Deskripsi** | User mengatur preferensi bermain game (game, rank, role) untuk pencarian teman. |
| **Aktor** | User |
| **Kondisi Awal** | User berada di halaman preferensi game. |
| **Skenario Utama** | 1. Pengguna mengeklik 'Tambah Preferensi'.<br>2. Pengguna memilih nama game, rank terkini, role utama, dan jam bermain.<br>3. Pengguna mengeklik tombol 'Simpan'.<br>4. Sistem memvalidasi kelengkapan pilihan preferensi.<br>5. Sistem menyimpan atau memperbarui preferensi game tersebut ke database.<br>6. Sistem memperbarui kartu preferensi di halaman profil pengguna. |
| **Skenario Alternatif** | 1. Game ID yang dipilih tidak valid atau belum diisi.<br>2. Sistem membatalkan penyimpanan dan menampilkan error input tidak lengkap. |

### Tabel 3.11 Use Case Scenario Menghapus Preferensi Game
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-12 |
| **Mencakup SRS** | SRS-FM-F-11 |
| **Deskripsi** | User menghapus salah satu preferensi game dari profilnya. |
| **Aktor** | User |
| **Kondisi Awal** | User melihat daftar preferensi game di profilnya. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol hapus (ikon X) pada salah satu preferensi game.<br>2. Sistem menampilkan dialog konfirmasi penghapusan.<br>3. Pengguna mengeklik konfirmasi hapus.<br>4. Sistem menghapus baris preferensi terkait di database.<br>5. Sistem memperbarui UI dengan menghapus kartu preferensi tersebut. |
| **Skenario Alternatif** | 1. Preferensi yang ingin dihapus tidak ditemukan.<br>2. Sistem menampilkan pesan error data tidak ditemukan. |

### Tabel 3.12 Use Case Scenario Mencari Pemain
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-13 |
| **Mencakup SRS** | SRS-FM-F-12 |
| **Deskripsi** | User mencari teman satu tim dengan filter game, rank, role, dan rating. |
| **Aktor** | User |
| **Kondisi Awal** | User berada di halaman pencarian (Find Teammates). |
| **Skenario Utama** | 1. Pengguna memilih game yang ingin dicari pemainnya.<br>2. Pengguna memilih kriteria filter (rank, role, rating, atau mengetik username).<br>3. Sistem mendeteksi perubahan filter secara dinamis.<br>4. Sistem mengambil data pemain dari database yang cocok dengan kriteria filter.<br>5. Sistem mengambil status online terbaru dari PresenceStore.<br>6. Sistem merender kartu profil pemain lengkap dengan indikator status online. |
| **Skenario Alternatif** | 1. Tidak ada pemain yang cocok dengan filter yang ditentukan.<br>2. Sistem menampilkan pesan 'Pemain tidak ditemukan, coba ubah filter pencarian'. |

### Tabel 3.13 Use Case Scenario Mengirim Friend Request
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-14 |
| **Mencakup SRS** | SRS-FM-F-14, SRS-FM-F-21 |
| **Deskripsi** | User mengirimkan permintaan pertemanan kepada pengguna lain. |
| **Aktor** | User |
| **Kondisi Awal** | User melihat kartu profil pengguna lain di pencarian atau profil publik. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol 'Add Friend'.<br>2. Sistem memeriksa apakah sudah ada hubungan pertemanan aktif atau request tertunda.<br>3. Sistem menyimpan permintaan pertemanan ke database dengan status 'PENDING'.<br>4. Sistem memicu event WebSocket Pusher ke kanal notifikasi penerima.<br>5. Penerima menerima pemberitahuan permintaan pertemanan secara real-time.<br>6. Tombol berubah menjadi 'Request Sent / Pending'. |
| **Skenario Alternatif** | 1. Hubungan pertemanan sudah ada atau permintaan pertemanan sudah pernah dikirim sebelumnya.<br>2. Sistem membatalkan aksi dan memunculkan notifikasi request sudah terkirim. |

### Tabel 3.14 Use Case Scenario Menerima/Menolak Friend Request
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-15 |
| **Mencakup SRS** | SRS-FM-F-15, SRS-FM-F-21 |
| **Deskripsi** | User menyetujui atau menolak permintaan pertemanan masuk. |
| **Aktor** | User |
| **Kondisi Awal** | User membuka tab permintaan pertemanan masuk di halaman notifikasi. |
| **Skenario Utama** | 1. Pengguna melihat daftar permintaan pertemanan masuk.<br>2. Pengguna mengeklik tombol 'Accept' (Terima).<br>3. Sistem mengubah status FriendRequest terkait menjadi 'ACCEPTED' di database.<br>4. Sistem memicu event Pusher untuk memberi tahu pengirim awal secara real-time.<br>5. Sistem menambahkan kedua user ke daftar teman masing-masing.<br>6. Tampilan notifikasi diperbarui secara instan. |
| **Skenario Alternatif** | 1. Pengguna mengeklik tombol 'Reject' (Tolak).<br>2. Sistem menghapus baris permintaan pertemanan tersebut dari database.<br>3. Sistem memperbarui UI tanpa memicu notifikasi balik ke pengirim awal. |

### Tabel 3.15 Use Case Scenario Melihat Daftar Teman
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-16 |
| **Mencakup SRS** | SRS-FM-F-16 |
| **Deskripsi** | User melihat daftar temannya beserta indikator status online real-time. |
| **Aktor** | User |
| **Kondisi Awal** | User membuka halaman chat pribadi atau tab teman. |
| **Skenario Utama** | 1. Pengguna membuka tab 'Teman'.<br>2. Sistem memuat daftar relasi pertemanan berstatus 'ACCEPTED' dari database.<br>3. Sistem mencocokkan ID teman dengan daftar user aktif di PresenceStore.<br>4. Sistem menampilkan daftar teman lengkap dengan foto profil dan dot indikator status online (hijau jika online). |
| **Skenario Alternatif** | 1. Pengguna belum memiliki teman terdaftar.<br>2. Halaman menampilkan teks informasi bahwa daftar teman masih kosong. |

### Tabel 3.16 Use Case Scenario Mengirim Pesan Pribadi
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-17 |
| **Mencakup SRS** | SRS-FM-F-17, SRS-FM-F-21 |
| **Deskripsi** | User mengirimkan pesan teks pribadi real-time ke teman terpilih. |
| **Aktor** | User |
| **Kondisi Awal** | User sedang berada di ruang percakapan chat pribadi dengan temannya. |
| **Skenario Utama** | 1. Pengguna mengetik pesan teks pada input obrolan.<br>2. Pengguna mengeklik 'Kirim' atau menekan Enter.<br>3. Sistem mengirim pesan teks ke API chat.<br>4. Sistem menyimpan pesan ke database dengan status belum dibaca.<br>5. Sistem memicu event Pusher ke saluran chat terkait.<br>6. Pesan langsung muncul di layar penerima secara real-time. |
| **Skenario Alternatif** | 1. Input pesan kosong.<br>2. Sistem menonaktifkan tombol kirim dan tidak memproses pesan.<br>3. ATAU jika pengirim dan penerima belum berteman (status 'ACCEPTED') dan tidak ada yang berstatus ADMIN, sistem menolak pengiriman dan mengembalikan error 403 Forbidden. |

### Tabel 3.17 Use Case Scenario Mengirim Gambar di Chat
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-18 |
| **Mencakup SRS** | SRS-FM-F-18 |
| **Deskripsi** | User mengunggah dan mengirimkan gambar (maks 3 file) di chat pribadi. |
| **Aktor** | User |
| **Kondisi Awal** | User sedang berada di ruang chat pribadi dan mengeklik tombol unggah gambar. |
| **Skenario Utama** | 1. Pengguna memilih hingga maksimal 3 file gambar dari perangkat.<br>2. Sistem menampilkan pratinjau gambar.<br>3. Pengguna mengeklik tombol 'Kirim'.<br>4. Sistem mengunggah file gambar ke UploadThing storage.<br>5. UploadThing memproses penyimpanan dan mengembalikan tautan URL gambar.<br>6. Sistem mengirim data pesan berupa URL gambar tersebut ke API chat.<br>7. Sistem menyimpan pesan gambar ke database dan memicu event Pusher real-time. |
| **Skenario Alternatif** | 1. Ukuran file melebihi batas 4MB atau format file tidak sesuai.<br>2. Sistem membatalkan unggahan dan memunculkan notifikasi kesalahan.<br>3. ATAU jika pengguna memilih lebih dari 3 file, sistem menolak seleksi file tersebut. |

### Tabel 3.18 Use Case Scenario Menghapus Pesan Sendiri
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-19 |
| **Mencakup SRS** | SRS-FM-F-19 |
| **Deskripsi** | User menghapus pesan chat pribadi miliknya dalam batas waktu 3 menit. |
| **Aktor** | User |
| **Kondisi Awal** | User melihat pesannya sendiri di riwayat chat pribadi. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol menu pada pesan lalu mengeklik 'Hapus Pesan'.<br>2. Sistem memvalidasi perbedaan waktu pengiriman pesan dengan waktu saat ini (maks 3 menit).<br>3. Sistem mengubah konten pesan menjadi penanda bahwa pesan telah dihapus di database (soft delete).<br>4. Sistem memicu event Pusher untuk memperbarui balon pesan tersebut di layar penerima secara real-time. |
| **Skenario Alternatif** | 1. Pesan dikirim lebih dari 3 menit yang lalu.<br>2. Tombol hapus disembunyikan oleh sistem, atau API membatalkan request dengan status error 403 Forbidden. |

### Tabel 3.19 Use Case Scenario Mengirim Pesan Global Chat
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-20 |
| **Mencakup SRS** | SRS-FM-F-20 |
| **Deskripsi** | User berpartisipasi mengirimkan pesan teks di saluran obrolan global. |
| **Aktor** | User |
| **Kondisi Awal** | User berada di halaman Global Chat. |
| **Skenario Utama** | 1. Pengguna mengetik pesan teks pada input global chat.<br>2. Pengguna mengeklik tombol 'Kirim'.<br>3. Sistem mengecek status pemblokiran (banned) user di database.<br>4. Sistem menyimpan pesan global ke database.<br>5. Sistem memicu broadcast Pusher ke saluran global chat.<br>6. Pesan muncul secara real-time di layar seluruh pengguna aktif yang sedang membuka global chat. |
| **Skenario Alternatif** | 1. Pengguna berstatus banned.<br>2. Sistem membatalkan pengiriman pesan dan memunculkan notifikasi bahwa akun pengguna diblokir. |

### Tabel 3.20 Use Case Scenario Memberikan Review & Rating
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-21 |
| **Mencakup SRS** | SRS-FM-F-23, SRS-FM-F-24 |
| **Deskripsi** | User memberikan ulasan teks dan rating bintang (1-5) kepada pengguna lain. |
| **Aktor** | User |
| **Kondisi Awal** | User membuka profil pengguna lain yang sudah pernah bermain bersama. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol 'Beri Review'.<br>2. Sistem menampilkan modal ulasan.<br>3. Pengguna memilih game, nilai bintang (1-5), dan mengetik ulasan teks.<br>4. Pengguna mengeklik 'Kirim Review'.<br>5. Sistem menyimpan review baru ke database.<br>6. Sistem secara otomatis menghitung ulang rata-rata rating (totalRating) dari pengguna penerima ulasan.<br>7. Sistem memperbarui nilai rating pada profil penerima di database dan memicu notifikasi Pusher. |
| **Skenario Alternatif** | 1. Pengguna sudah pernah menulis review untuk game yang sama kepada pengguna tersebut.<br>2. Sistem membatalkan pengiriman dan menampilkan notifikasi kesalahan review duplikat. |

### Tabel 3.21 Use Case Scenario Melaporkan Pengguna
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-22 |
| **Mencakup SRS** | SRS-FM-F-21, SRS-FM-F-28 |
| **Deskripsi** | User melaporkan profil atau tindakan pengguna lain yang melanggar aturan. |
| **Aktor** | User |
| **Kondisi Awal** | User membuka profil pengguna lain yang melanggar aturan. |
| **Skenario Utama** | 1. Pengguna mengeklik tombol 'Laporkan'.<br>2. Sistem menampilkan modal pelaporan.<br>3. Pengguna memilih alasan laporan dan menulis deskripsi pelanggaran.<br>4. Pengguna mengeklik 'Kirim Laporan'.<br>5. Sistem menyimpan data laporan ke database dengan status 'PENDING'.<br>6. Sistem mengirimkan notifikasi Pusher real-time ke admin panel. |
| **Skenario Alternatif** | 1. Pengguna mencoba melaporkan dirinya sendiri.<br>2. Sistem menolak pengiriman laporan dan memunculkan error laporan tidak valid. |

### Tabel 3.22 Use Case Scenario Kelola Pengguna (Admin)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-27 |
| **Mencakup SRS** | SRS-FM-F-26, SRS-FM-F-32 |
| **Deskripsi** | Admin melakukan tindakan blokir (ban) atau hapus akun pengguna. |
| **Aktor** | Admin |
| **Kondisi Awal** | Admin membuka menu manajemen pengguna di panel admin. |
| **Skenario Utama** | 1. Admin mencari nama pengguna pada tabel manajemen user.<br>2. Admin mengeklik tombol 'Ban' pada baris pengguna pelanggar.<br>3. Sistem mengubah status isBanned menjadi true di database.<br>4. Sistem mencatat tindakan administratif ini ke tabel AdminLog lengkap dengan detail tindakan dan IP address admin.<br>5. Sistem memperbarui tabel pengguna dan menampilkan pesan sukses. |
| **Skenario Alternatif** | 1. Admin mencoba memblokir akunnya sendiri atau akun admin lain.<br>2. Sistem mendeteksi kesamaan level otorisasi, membatalkan aksi, dan menampilkan pesan error hak akses ditolak. |

### Tabel 3.23 Use Case Scenario Kelola Game (Admin)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-28 |
| **Mencakup SRS** | SRS-FM-F-27, SRS-FM-F-32 |
| **Deskripsi** | Admin menambah, mengedit, atau menghapus data game, role, dan rank game. |
| **Aktor** | Admin |
| **Kondisi Awal** | Admin berada di menu manajemen katalog game. |
| **Skenario Utama** | 1. Admin mengeklik tombol 'Tambah Game Baru'.<br>2. Admin mengisi nama game, slug, ikon, max team size, daftar tingkatan rank, dan daftar role game.<br>3. Admin mengeklik 'Simpan'.<br>4. Sistem memeriksa keunikan nama dan slug game di database.<br>5. Sistem menyimpan data game beserta relasi role dan rank ke database.<br>6. Sistem mencatat riwayat penambahan ini ke AdminLog.<br>7. Katalog game baru siap digunakan di preferensi pemain. |
| **Skenario Alternatif** | 1. Slug game yang dimasukkan sudah terdaftar di database.<br>2. Sistem membatalkan proses penyimpanan dan menampilkan pesan error duplikasi data slug. |

### Tabel 3.24 Use Case Scenario Kelola Laporan (Admin)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-29 |
| **Mencakup SRS** | SRS-FM-F-26, SRS-FM-F-28, SRS-FM-F-32 |
| **Deskripsi** | Admin memproses laporan pengguna masuk (dismiss atau ban). |
| **Aktor** | Admin |
| **Kondisi Awal** | Admin berada di dashboard daftar laporan pelanggaran masuk. |
| **Skenario Utama** | 1. Admin meninjau data laporan pelanggaran yang masuk.<br>2. Admin mengeklik tombol 'Ban User' untuk menindaklanjuti laporan valid.<br>3. Sistem memperbarui status laporan menjadi 'RESOLVED'.<br>4. Sistem mengubah status isBanned pada user terlapor menjadi true.<br>5. Sistem mencatat aksi pemblokiran ke AdminLog.<br>6. Sistem memperbarui daftar laporan pelanggaran di layar. |
| **Skenario Alternatif** | 1. Admin memilih tombol 'Dismiss' karena laporan dianggap tidak melanggar aturan.<br>2. Sistem memperbarui status laporan menjadi 'DISMISSED' di database tanpa memblokir user.<br>3. Sistem mencatat riwayat penolakan laporan ke AdminLog. |

### Tabel 3.25 Use Case Scenario Moderasi Global Chat (Admin)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-30 |
| **Mencakup SRS** | SRS-FM-F-29, SRS-FM-F-32 |
| **Deskripsi** | Admin menghapus pesan melanggar aturan yang dikirim user di global chat. |
| **Aktor** | Admin |
| **Kondisi Awal** | Admin memantau halaman Live Global Chat admin. |
| **Skenario Utama** | 1. Admin melihat pesan yang melanggar aturan komunitas di feed chat.<br>2. Admin mengeklik tombol hapus pada pesan tersebut.<br>3. Sistem menghapus baris pesan global tersebut dari database secara fisik.<br>4. Sistem memicu event WebSocket Pusher ke semua pengguna aktif.<br>5. Balon pesan tersebut terhapus dari tampilan seluruh user secara real-time.<br>6. Sistem mencatat riwayat tindakan moderasi ini ke AdminLog. |
| **Skenario Alternatif** | 1. Pesan sudah dihapus terlebih dahulu oleh admin lain.<br>2. Sistem mengembalikan notifikasi pesan tidak ditemukan. |

### Tabel 3.26 Use Case Scenario Membalas Pesan via Support Inbox (Admin)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-31 |
| **Mencakup SRS** | SRS-FM-F-30 |
| **Deskripsi** | Admin menjawab obrolan keluhan bantuan support dari pengguna. |
| **Aktor** | Admin |
| **Kondisi Awal** | Admin membuka menu Support Inbox pada dashboard admin. |
| **Skenario Utama** | 1. Admin melihat daftar tiket keluhan pengguna.<br>2. Admin mengeklik salah satu pengguna untuk membuka chat.<br>3. Admin mengetikkan solusi bantuan pada input balasan.<br>4. Admin mengeklik 'Kirim'.<br>5. Sistem menyimpan pesan ke database.<br>6. Sistem memicu event Pusher real-time untuk merender pesan balasan tersebut di layar chatting bantuan milik pengguna. |
| **Skenario Alternatif** | 1. Pengguna terkait sudah menghapus akunnya.<br>2. Sistem menampilkan notifikasi akun pengguna tidak aktif dan menonaktifkan kolom balasan. |

### Tabel 3.27 Use Case Scenario Mengirim System Broadcast (Admin)
| Nama | Deskripsi |
| --- | --- |
| **ID Use case** | UC-FM-32 |
| **Mencakup SRS** | SRS-FM-F-31, SRS-FM-F-32 |
| **Deskripsi** | Admin menyebarkan pesan siaran penting yang disematkan di global chat. |
| **Aktor** | Admin |
| **Kondisi Awal** | Admin berada di halaman Live Global Chat admin. |
| **Skenario Utama** | 1. Admin mengaktifkan mode 'System Broadcast'.<br>2. Admin mengetikkan pesan siaran penting (misalnya jadwal pemeliharaan server).<br>3. Admin mengeklik tombol 'Broadcast'.<br>4. Sistem menyimpan pesan tersebut dengan konten berawalan prefix `@@SYSTEM@@` ke database global chat.<br>5. Sistem memicu event Pusher ke semua pengguna aktif.<br>6. Tampilan global chat seluruh user memunculkan pesan siaran tersebut sebagai banner statis berwarna khusus di bagian atas chat.<br>7. Sistem menyimpan log penyiaran ke AdminLog. |
| **Skenario Alternatif** | 1. Pesan siaran kosong.<br>2. Sistem membatalkan penyiaran dan menginstruksikan admin mengetik pesan terlebih dahulu. |

---

## 4. Activity Diagram

Buat activity diagram untuk use case berikut:

1. **Registrasi & Verifikasi Email** — mulai → input form → validasi → cek email unik → hash password → simpan user → generate token → kirim email → user klik link → verifikasi → selesai
2. **Login (Credentials + Google)** — decision node untuk pilih metode → credentials flow / Google OAuth flow → merge → generate JWT → redirect dashboard
3. **Mencari & Menambah Teman** — pilih game → set filter → tampil hasil → klik Add → cek duplikat → simpan request → kirim notifikasi
4. **Private Chat dengan Gambar** — pilih teman → ketik pesan ATAU pilih gambar → [jika gambar] upload ke UploadThing → kirim pesan → trigger Pusher → tampil di receiver
5. **Global Chat** — ketik pesan → cek banned → simpan → broadcast ke semua user
6. **Review Pemain** — pilih user → pilih game → isi rating + komentar → cek duplikat → simpan → update avg rating → kirim notifikasi
7. **Lapor Pengguna** — isi alasan + deskripsi → simpan → notifikasi admin
8. **Admin: Menangani Report** — lihat daftar → pilih report → decision (dismiss/ban) → update status → [jika ban] update user isBanned → log action
9. **Admin: Kelola Game** — decision (create/edit/delete) → input data → simpan → log action

---

## 5. Domain Modeling (Initial)

### Domain Classes yang perlu diidentifikasi:
1. **User** — id, username, lastUsernameChangeAt, email, emailVerified, password, fullName, bio, image, role, isBanned, totalRating, totalMatches, isOnline, lastSeen, createdAt, updatedAt
2. **Account** — id, userId, type, provider, providerAccountId, access_token, refresh_token, expires_at, token_type, scope, id_token, session_state
3. **Game** — id, name, slug, icon, description, maxTeamSize, isActive, createdAt, updatedAt
4. **GameRole** — id, gameId, name, icon
5. **GameRank** — id, gameId, name, tierLevel, icon
6. **UserGamePreference** — id, userId, gameId, rankId, playTime, isMainGame
7. **UserGameRole** — preferenceId, roleId (junction table)
8. **FriendRequest** — id, senderId, receiverId, status (PENDING/ACCEPTED/REJECTED), message, createdAt, updatedAt
9. **Message** — id, senderId, receiverId, content, isRead, isDeleted, createdAt
10. **GlobalMessage** — id, userId, content, isDeleted, createdAt
11. **Review** — id, reviewerId, reviewedId, gameId, rating, comment, createdAt
12. **Report** — id, reporterId, reportedId, reason, description, status (PENDING/REVIEWED/RESOLVED/DISMISSED), handledById, createdAt, updatedAt
13. **AdminLog** — id, adminId, action, targetType, targetId, details, ipAddress, createdAt
14. **VerificationToken** — identifier, token, expires
15. **Session** — id, sessionToken, userId, expires

### Relasi antar domain:
- User 1 — * Account
- User 1 — * UserGamePreference
- User 1 — * FriendRequest (sebagai sender DAN receiver)
- User 1 — * Message (sebagai sender DAN receiver)
- User 1 — * GlobalMessage
- User 1 — * Review (sebagai reviewer DAN reviewed)
- User 1 — * Report (sebagai reporter, reported, DAN handler)
- User 1 — * AdminLog
- Game 1 — * GameRole
- Game 1 — * GameRank
- Game 1 — * UserGamePreference
- Game 1 — * Review
- UserGamePreference 1 — * UserGameRole
- GameRole 1 — * UserGameRole
- UserGamePreference * — 0..1 GameRank

---

## 6. Robustness Analysis & Robustness Diagram

Robustness analysis adalah jembatan penting dalam **Iconix Process** untuk memvalidasi *use case* (fase analisis) terhadap arsitektur kelas (fase desain). Robustness diagram mengidentifikasi objek-objek Boundary, Control, dan Entity (BCE).

### Aturan Koneksi Robustness Diagram (BCE Connection Rules):
Untuk memastikan diagram Anda benar secara metodologi Iconix (dan lolos sidang skripsi):
1. **Aktor** hanya boleh berbicara dengan objek **Boundary** (Aktor $\leftrightarrow$ Boundary).
2. Objek **Boundary** hanya boleh berbicara dengan **Aktor** dan objek **Control** (Boundary $\leftrightarrow$ Control). Tidak boleh menghubungkan Boundary ke Boundary lain atau Boundary ke Entity secara langsung.
3. Objek **Entity** hanya boleh berbicara dengan objek **Control** (Entity $\leftrightarrow$ Control). Tidak boleh menghubungkan Entity ke Entity lain atau Entity ke Boundary secara langsung.
4. Objek **Control** bebas berbicara dengan objek **Boundary**, objek **Entity**, dan objek **Control** lainnya (Control $\leftrightarrow$ Control). Logika bisnis diletakkan di objek Control ini.

---

### Contoh Pemetaan UC-FM-13 Cari Pemain:
- **Boundary**: `FindPage` (UI), `FilterPanel`, `UserCardList`, `SearchInput`
- **Control**: `SearchController`, `FilterController`, `PresenceStore`
- **Entity**: `User`, `Game`, `GameRank`, `GameRole`, `UserGamePreference`

---

### Daftar Lengkap Pemetaan Objek BCE (Seluruh Use Case):

| Use Case ID & Nama | Boundary Objects (Antarmuka) | Control Objects (Logika Bisnis/Service) | Entity Objects (Model Data) |
|--------------------|-----------------------------|----------------------------------------|-----------------------------|
| **UC-FM-01** Melihat Landing Page | `LandingPage`, `NavigationHeader` | `NavigationController` | `Game`, `User` |
| **UC-FM-02** Registrasi Akun | `RegisterPage`, `RegisterForm` | `RegisterController`, `AuthService` | `User`, `VerificationToken` |
| **UC-FM-03** Login (Credentials) | `LoginPage`, `LoginForm` | `AuthController`, `AuthService` | `User`, `Session` |
| **UC-FM-04** Login via Google | `LoginPage`, `GoogleButton` | `GoogleOAuthController`, `AuthService` | `User`, `Account` |
| **UC-FM-05** Verifikasi Email | `VerificationPage`, `StatusAlert` | `EmailVerificationController` | `User`, `VerificationToken` |
| **UC-FM-06** Melihat Daftar Pemain | `FindPage`, `PlayerCardList` | `SearchController`, `SearchService` | `User`, `UserGamePreference` |
| **UC-FM-07** Melihat Terms & Privacy | `TermsPage`, `PrivacyPage` | `StaticPageController` | - (None) |
| **UC-FM-07a** Melihat Global Chat (Read) | `GlobalChatPage`, `MessageList` | `GlobalChatController` | `GlobalMessage` |
| **UC-FM-08** Setup Username | `SetupUsernamePage`, `UsernameForm` | `UsernameController`, `UserService` | `User` |
| **UC-FM-09** Mengelola Profil | `ProfilePage`, `EditProfileForm` | `ProfileController`, `UserService` | `User` |
| **UC-FM-09a** Upload Foto Profil | `ProfilePage`, `ImageUploader` | `UploadController`, `UploadService` | `User` |
| **UC-FM-09b** Melihat Review Diterima | `ProfilePage`, `ReviewList`, `ReviewCard` | `ReviewController`, `ReviewService` | `Review`, `User` |
| **UC-FM-10** Menghapus Akun Sendiri | `ProfilePage`, `DeleteAccountModal` | `ProfileController`, `UserService` | `User` |
| **UC-FM-11** Mengatur Preferensi Game | `PreferencesPage`, `GameSelector`, `RankSelector`, `RoleSelector` | `PreferenceController`, `PreferenceService` | `UserGamePreference`, `Game`, `GameRank`, `GameRole`, `UserGameRole` |
| **UC-FM-12** Menghapus Preferensi Game | `PreferencesPage`, `DeletePreferenceButton` | `PreferenceController`, `PreferenceService` | `UserGamePreference` |
| **UC-FM-13** Mencari Pemain | `FindPage`, `FilterPanel`, `SearchInput`, `UserCardList` | `SearchController`, `FilterController`, `PresenceStore` | `User`, `Game`, `GameRank`, `GameRole`, `UserGamePreference` |
| **UC-FM-14** Mengirim Friend Request | `UserCard`, `AddFriendButton` | `FriendRequestController`, `NotificationService` | `FriendRequest`, `User` |
| **UC-FM-15** Menerima/Menolak Request | `NotificationPage`, `RequestCard`, `AcceptButton`, `RejectButton` | `FriendActionController`, `NotificationService` | `FriendRequest` |
| **UC-FM-16** Melihat Daftar Teman | `FriendsPage`, `FriendList`, `FriendCard` | `FriendController`, `FriendService`, `PresenceStore` | `User`, `FriendRequest` |
| **UC-FM-17** Mengirim Pesan Pribadi | `ChatPage`, `MessageInput`, `MessageBubble` | `ChatController`, `ChatService`, `PresenceStore`, `PusherController` | `Message`, `User` |
| **UC-FM-18** Mengirim Gambar di Chat | `ChatPage`, `FileInput`, `ImagePreview` | `ImageUploadController`, `ChatService`, `UploadService` | `Message` |
| **UC-FM-19** Menghapus Pesan Sendiri | `ChatPage`, `MessageBubble`, `DeleteButton` | `ChatController`, `ChatService` (validasi batas waktu) | `Message` |
| **UC-FM-20** Mengirim Pesan Global Chat | `GlobalChatPage`, `ChatInput`, `MessageList` | `GlobalChatController`, `BanCheckController`, `PusherController` | `GlobalMessage`, `User` |
| **UC-FM-21** Memberikan Review & Rating | `ReviewModal`, `StarRating`, `CommentInput` | `ReviewController`, `RatingCalculator`, `NotificationService` | `Review`, `User`, `Game` |
| **UC-FM-22** Laporkan Pengguna | `ReportModal`, `ReasonInput`, `DescriptionInput` | `ReportController`, `AdminNotificationController` | `Report` |
| **UC-FM-23** Melihat Notifikasi Real-time | `HeaderNotificationIcon`, `DropdownMenu` | `NotificationController`, `PusherController` | `FriendRequest`, `Message` |
| **UC-FM-24** Menghubungi Admin (Support) | `SupportChatPage`, `MessageInput` | `SupportChatController`, `ChatService`, `PusherController` | `Message`, `User` |
| **UC-FM-24a** Melihat Profil Publik User | `PublicProfilePage`, `UserHoverCard` | `PublicProfileController`, `UserService` | `User`, `UserGamePreference`, `Review` |
| **UC-FM-25** Logout | `SidebarNavbar`, `LogoutButton` | `AuthController`, `AuthService` | `Session` |
| **UC-FM-26** Dashboard Statistik (Admin) | `AdminDashboardPage`, `StatsCard`, `ActivityChart`, `ActivityLogList` | `AdminDashboardController`, `AdminService` | `User`, `Game`, `Report`, `Review`, `GlobalMessage`, `AdminLog` |
| **UC-FM-27** Mengelola Pengguna (Admin) | `ManageUsersPage`, `UserTable`, `BanButton`, `DeleteButton` | `AdminUserController`, `AdminService`, `AdminLogController` | `User`, `AdminLog` |
| **UC-FM-28** Mengelola Game (Admin) | `ManageGamesPage`, `GameForm`, `RoleInput`, `RankInput` | `AdminGameController`, `GameService`, `AdminLogController` | `Game`, `GameRole`, `GameRank`, `AdminLog` |
| **UC-FM-29** Mengelola Laporan (Admin) | `ReportsPage`, `ReportCard`, `DismissButton`, `BanButton` | `AdminReportController`, `ReportService`, `AdminLogController` | `Report`, `User`, `AdminLog` |
| **UC-FM-30** Moderasi Global Chat (Admin) | `AdminLiveGlobalChatPage`, `DeleteButton` | `AdminChatController`, `GlobalChatService`, `AdminLogController` | `GlobalMessage`, `AdminLog` |
| **UC-FM-31** Membalas Support Inbox (Admin) | `AdminInboxPage`, `AdminInboxContent`, `UserList`, `ChatArea`, `MessageInput` | `AdminInboxController`, `ChatService`, `PresenceStore` | `Message`, `User` |
| **UC-FM-31a** Melihat Admin Log (Admin) | `AdminDashboardPage`, `AdminActivityLogList` | `AdminLogController`, `AdminService` | `AdminLog` |
| **UC-FM-32** Kirim System Broadcast (Admin) | `AdminLiveGlobalChatPage`, `BroadcastToggleButton` | `AdminChatController`, `GlobalChatService`, `PusherController` | `GlobalMessage`, `AdminLog` |
---

## 7. Update Domain Modeling

Setelah robustness analysis, tambahkan/perbarui domain model dengan:

### Atribut baru yang perlu ditambahkan:
- **User**: tambah method `verifyPassword()`, `calculateAverageRating()`, `checkBanStatus()`
- **FriendRequest**: tambah method `accept()`, `reject()`
- **Message**: tambah method `softDelete()`, `markAsRead()`
- **Report**: tambah method `dismiss()`, `resolveWithBan()`

### Class baru dari Control Objects:
- **AuthService** — register(), login(), loginWithGoogle(), verifyEmail()
- **FriendService** — sendRequest(), acceptRequest(), rejectRequest(), getFriends()
- **ChatService** — sendMessage(), getMessages(), deleteMessage(), sendImage()
- **GlobalChatService** — sendMessage(), getMessages(), deleteMessage()
- **SearchService** — findUsers(), applyFilters()
- **ReviewService** — createReview(), getReviews(), calculateRating()
- **ReportService** — submitReport(), resolveReport(), dismissReport()
- **AdminService** — getStats(), banUser(), unbanUser(), deleteUser()
- **GameService** — createGame(), updateGame(), deleteGame()
- **NotificationService** — triggerNotification(), broadcastEvent()
- **UploadService** — uploadImage(), getFileUrl()
- **PresenceStore (Zustand)** — onlineUsers, setOnlineUsers(), addOnlineUser(), removeOnlineUser()

---

## 8. Sequence Diagram

Buat sequence diagram untuk use case berikut (minimal):

1. **UC-FM-02 Registrasi** — User → RegisterForm → API /auth/register → Prisma → DB → MailService → SMTP
2. **UC-FM-03 Login Credentials** — User → LoginForm → NextAuth authorize() → Prisma → bcrypt.compare() → JWT → Cookie
3. **UC-FM-04 Login Google** — User → GoogleButton → Google OAuth → Callback → Prisma (findOrCreate) → JWT → Cookie
4. **UC-FM-13 Cari Pemain** — User → FindPage → API /users/find → Prisma (query filter) → Response → Render Cards
5. **UC-FM-14 Kirim Friend Request** — User → AddButton → API /friend → Prisma (cek duplikat + create) → PusherServer.trigger() → Receiver via WebSocket
6. **UC-FM-17 Kirim Pesan** — Sender → ChatInput → API /chat POST → Prisma create → PusherServer.trigger(channel) → Receiver ChatPage (via WebSocket) + PusherServer.trigger(notification)
7. **UC-FM-18 Kirim Gambar** — User → FileInput → UploadThing (upload file) → Get URL → API /chat POST → Prisma → Pusher
8. **UC-FM-20 Global Chat** — User → ChatInput → API /global-chat POST → cek isBanned → Prisma create → PusherServer.trigger("global-chat") → Semua User
9. **UC-FM-21 Review** — Reviewer → ReviewModal → API /reviews POST → Prisma (cek duplikat + create) → Prisma (hitung avg) → Update User.totalRating → Pusher notif
10. **UC-FM-22 Lapor User** — Reporter → ReportModal → API /reports POST → Prisma create → Pusher trigger("admin-reports")
11. **UC-FM-27 Admin Ban User** — Admin → UserTable → API /admin/users PATCH → Prisma update(isBanned) → Prisma create(AdminLog)
12. **UC-FM-29 Admin Handle Report** — Admin → ReportCard → API /admin/reports PATCH → [BAN] Prisma update User + Report → AdminLog → Pusher trigger

---

## 9. Class Diagram

### Class yang perlu dibuat:

#### Entity Classes:
| Class | Attributes | Methods |
|-------|-----------|---------|
| User | -id, -username, -lastUsernameChangeAt, -email, -emailVerified, -password, -fullName, -bio, -image, -role, -isBanned, -totalRating, -totalMatches, -isOnline, -lastSeen, -createdAt, -updatedAt | +verifyPassword(), +updateProfile(), +calculateRating(), +delete() |
| Game | -id, -name, -slug, -icon, -description, -maxTeamSize, -isActive, -createdAt, -updatedAt | +addRole(), +addRank(), +update(), +delete() |
| GameRole | -id, -gameId, -name, -icon | |
| GameRank | -id, -gameId, -name, -tierLevel, -icon | |
| UserGamePreference | -id, -userId, -gameId, -rankId, -playTime, -isMainGame | +addRole(), +removeRole(), +update() |
| UserGameRole | -preferenceId, -roleId | |
| FriendRequest | -id, -senderId, -receiverId, -status, -message, -createdAt, -updatedAt | +accept(), +reject() |
| Message | -id, -senderId, -receiverId, -content, -isRead, -isDeleted, -createdAt | +softDelete(), +markAsRead() |
| GlobalMessage | -id, -userId, -content, -isDeleted, -createdAt | +delete() |
| Review | -id, -reviewerId, -reviewedId, -gameId, -rating, -comment, -createdAt | |
| Report | -id, -reporterId, -reportedId, -reason, -description, -status, -handledById, -createdAt, -updatedAt | +dismiss(), +resolve() |
| AdminLog | -id, -adminId, -action, -targetType, -targetId, -details, -ipAddress, -createdAt | |

#### Service/Controller Classes:
| Class | Methods |
|-------|---------|
| AuthService | +register(), +login(), +loginGoogle(), +verifyEmail(), +logout() |
| UserService | +getProfile(), +updateProfile(), +deleteAccount(), +setupUsername() |
| GameService | +getAll(), +create(), +update(), +delete() |
| PreferenceService | +get(), +upsert(), +delete() |
| FriendService | +sendRequest(), +handleAction(), +getFriends(), +getRequests() |
| ChatService | +sendMessage(), +getMessages(), +deleteMessage(), +uploadImage() |
| GlobalChatService | +send(), +getAll(), +deleteMessage() |
| SearchService | +findUsers() |
| ReviewService | +create(), +getByUser() |
| ReportService | +submit(), +getAll(), +handle() |
| AdminService | +getStats(), +getUsers(), +banUser(), +deleteUser(), +getReports() |
| NotificationService | +trigger(), +broadcast() |
| PresenceStore (Zustand) | +setOnlineUsers(), +addOnlineUser(), +removeOnlineUser() |

#### Relasi antar class:
- User "1" — "*" UserGamePreference
- User "1" — "*" FriendRequest (sender & receiver)
- User "1" — "*" Message (sender & receiver)
- User "1" — "*" GlobalMessage
- User "1" — "*" Review (reviewer & reviewed)
- User "1" — "*" Report (reporter, reported, handler)
- User "1" — "*" AdminLog
- Game "1" — "*" GameRole
- Game "1" — "*" GameRank
- Game "1" — "*" UserGamePreference
- UserGamePreference "1" — "*" UserGameRole
- GameRole "1" — "*" UserGameRole
- UserGamePreference "*" — "0..1" GameRank
- AuthService → User (dependency)
- ChatService → Message, NotificationService, PresenceStore (dependency)
- AdminService → User, AdminLog, Report (dependency)

---

## 10. Ringkasan Jumlah Diagram

| Jenis Diagram | Jumlah |
|---------------|--------|
| Use Case Diagram | 3 diagram (Guest, User, Admin) |
| Use Case Scenario | 27 tabel skenario |
| Activity Diagram | 9 diagram |
| Domain Model (Initial) | 1 diagram (14 class) |
| Robustness Diagram | 18 diagram (per use case) |
| Domain Model (Updated) | 1 diagram (ditambah service class) |
| Sequence Diagram | 12 diagram |
| Class Diagram | 1 diagram lengkap |
| **TOTAL** | **~45 diagram + 27 skenario** |
