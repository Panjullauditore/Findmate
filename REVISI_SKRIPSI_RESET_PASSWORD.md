# Panduan Revisi Naskah Skripsi — Penambahan Fitur Reset Password (FindMate)

Dokumen ini berisi panduan komprehensif mengenai bagian mana saja dari berkas **Skripsi (4).pdf** yang perlu diperbarui dan ditambahkan setelah berhasil mengimplementasikan **Fitur Reset Password (Lupa Password)** pada platform FindMate.

---

## 📌 Ringkasan Implementasi Teknis Fitur Reset Password

| Komponen | File / Artifact | Peran & Deskripsi |
|---|---|---|
| **Database Schema** | [`prisma/schema.prisma`](file:///d:/Findmate/prisma/schema.prisma) | Model `PasswordResetToken` (`id`, `email`, `token`, `expires`, `createdAt`). |
| **Validation Schema** | [`lib/validation.ts`](file:///d:/Findmate/lib/validation.ts) | Schema Zod `forgotPasswordSchema` & `resetPasswordSchema`. |
| **Email Service** | [`lib/mail.ts`](file:///d:/Findmate/lib/mail.ts) | Fungsi `sendPasswordResetEmail(email, token)` via Nodemailer. |
| **API Request Link** | [`app/api/auth/forgot-password/route.ts`](file:///d:/Findmate/app/api/auth/forgot-password/route.ts) | Rate limiting 5 req/15 min, generate token 1 jam, kirim email. |
| **API Exec Reset** | [`app/api/auth/reset-password/route.ts`](file:///d:/Findmate/app/api/auth/reset-password/route.ts) | Verifikasi token, hash password baru, update user password, delete token. |
| **Login Form Link** | [`components/forms/login-form.tsx`](file:///d:/Findmate/components/forms/login-form.tsx) | Link *"Lupa password?"* yang mengarah ke `/forgot-password`. |
| **Forgot Password UI** | [`app/(auth)/forgot-password/page.tsx`](file:///d:/Findmate/app/(auth)/forgot-password/page.tsx) | Form input email untuk klaim token reset password. |
| **Reset Password UI** | [`app/(auth)/reset-password/page.tsx`](file:///d:/Findmate/app/(auth)/reset-password/page.tsx) | Form input password baru dengan validasi & toggle show/hide password. |

---

## 📑 Rincian Bagian Naskah Skripsi yang Perlu Direvisi

### 1. BAB I: PENDAHULUAN

* **Subbab 1.5 Ruang Lingkup (Halaman 4 / PDF Hal 18):**
  * **Pembaruan:** Pada poin rincian fitur autentikasi, sertakan klausa pemulihan kata sandi:
    > *"Sistem menyediakan fitur autentikasi pengguna yang aman berbasis email dan kata sandi (termasuk verifikasi email saat registrasi dan pemulihan/reset password via email) serta integrasi Google OAuth."*

---

### 2. BAB II: TINJAUAN PUSTAKA

* **Subbab 2.2.4 Kerangka Kerja dan Teknologi (Halaman 27-29 / PDF Hal 41-43):**
  * **Subbab 2.2.4.4 / 2.2.4.7 (Layanan Pengiriman Email / SMTP):**
    > Tambahkan uraian singkat bahwa layanan email menggunakan Nodemailer / SMTP Server digunakan untuk mengirimkan tautan verifikasi registrasi akun serta tautan token pemulihan kata sandi (*password reset token*).

---

### 3. BAB IV: HASIL DAN PEMBAHASAN

#### **A. Tahap Requirements (Subbab 4.3)**
1. **Tabel 4.2 Software Requirements Specification (SRS) (Halaman 40 / PDF Hal 54):**
   * **Pembaruan pada SRS-FM-01 (Cukup 1 Baris Rapi):**
     > *"Sistem harus memfasilitasi autentikasi pengguna (registrasi credentials, login biasa, Google OAuth, verifikasi email, pemulihan/reset password via email dengan token unik berdurasi 1 jam, logout, dan penghapusan akun)."*

2. **Domain Modeling — Gambar 4.1 (Halaman 41 / PDF Hal 55):**
   * **Diagram Domain Model Awal:** Tambahkan kotak entitas `PasswordResetToken` yang terhubung secara relasional ke entitas `User`.
   * **Teks Pengganti Lengkap (2 Paragraf):**
     > Berdasarkan analisis kebutuhan fungsional, diperoleh **tiga belas entitas utama** dalam domain sistem. User mewakili aktor pengguna (pemain game) yang berinteraksi langsung dengan sistem untuk melakukan pencarian rekan mabar. Admin merupakan generalisasi dari User yang memiliki wewenang khusus dalam mengelola sistem, termasuk memoderasi pelanggaran perilaku toksik dan memblokir akun pengguna. Game merepresentasikan data permainan daring yang tersedia di platform, seperti Mobile Legends dan Valorant. GameRole adalah peran spesifik dalam suatu game (misalnya Tank, Duelist, Support), sedangkan GameRank merepresentasikan tingkatan peringkat pemain dalam game tersebut (misalnya Bronze, Mythic, Radiant). UserGamePreference merupakan entitas yang menyimpan preferensi bermain pengguna terhadap suatu game, termasuk peran dan peringkat yang dipilih. FriendRequest merepresentasikan permintaan pertemanan antar-pengguna sebagai langkah awal koordinasi bermain bersama. Message adalah unit dasar percakapan pribadi (private chat) yang berisi konten pesan teks antar-pengguna. GlobalMessage adalah unit dasar obrolan publik (global chat) yang dikirim oleh pengguna di saluran komunitas terbuka. Review merepresentasikan ulasan dan penilaian (rating) yang diberikan oleh seorang pengguna terhadap pengguna lain setelah bermain bersama pada game tertentu. Report adalah laporan pelanggaran yang diajukan oleh pengguna terhadap pengguna lain yang berperilaku toksik. AdminLog merupakan catatan audit yang merekam seluruh aktivitas administratif yang dilakukan oleh Admin di dalam sistem. Terakhir, PasswordResetToken merupakan entitas yang menyimpan token unik pemulihan kata sandi pengguna beserta batas waktu kadaluarsanya (expires) untuk memvalidasi permintaan reset password.
     > 
     > Hubungan antar-entitas menunjukkan bahwa Admin merupakan generalisasi dari User, di mana Admin memiliki seluruh atribut User ditambah hak akses administratif. User memiliki hubungan many-to-many dengan Game yang direalisasikan melalui entitas UserGamePreference, di mana satu User dapat memiliki banyak preferensi game dan satu Game dapat dipilih oleh banyak User. Satu Game memiliki banyak GameRole dan banyak GameRank secara komposisi (one-to-many), yang berarti role dan rank tidak dapat berdiri sendiri tanpa game induknya. Selanjutnya, satu User dapat mengirimkan banyak FriendRequest, banyak Message, dan banyak GlobalMessage, **serta dapat memiliki banyak PasswordResetToken secara komposisi (one-to-many)**. Satu User juga dapat memberikan banyak Review terhadap pengguna lain, di mana setiap Review terkait dengan satu Game tertentu. Satu User dapat mengajukan banyak Report terhadap pengguna lain yang melanggar. Terakhir, setiap aktivitas administratif yang dilakukan oleh Admin dicatat dalam entitas AdminLog secara komposisi one-to-many untuk keperluan audit dan transparansi pengelolaan sistem.

3. **Prototipe Antarmuka (GUI Prototype) (Subbab 4.3.2):**
   * **Gambar 4.3 / DA-FM-02 Halaman Login (Halaman 43 / PDF Hal 57):** Perbarui tampilan mock-up Login dengan menambahkan tombol/link *"Lupa Password?"*.
   * **Penambahan Desain Antarmuka Baru:**
     * `DA-FM-02c`: Desain Antarmuka Halaman Lupa Password (input email).
     * `DA-FM-02d`: Desain Antarmuka Halaman Reset Password (input password baru & konfirmasi).

4. **Daftar Use Case — Tabel 4.3 (Halaman 48 / PDF Hal 62):**
   * **Cukup 1 Baris Utama:** `UC-FM-01 (Autentikasi & Kelola Akun)` (Tanpa perlu menambah baris UC-FM-01b). Alur Reset Password sudah menjadi bagian dari cakupan `UC-FM-01`.

5. **Use Case Diagram — Gambar 4.12 (Halaman 49 / PDF Hal 63):**
   * Tambahkan elips Use Case **"Reset Password"** yang terhubung dengan Aktor `User`.

6. **Use Case Scenario — Tabel 4.4 (Halaman 49-50 / PDF Hal 63-64):**
   * **Skenario Utama:** Tambahkan alur memilih "Lupa Password", memasukkan email, menerima link email, dan menginput password baru.
   * **Skenario Alternatif:** Tambahkan alur ketika token kadaluarsa atau email tidak ditemukan di database.

7. **Milestone 1: Requirements Review — Tabel 4.15 (Halaman 56-57 / PDF Hal 70-71):**
   * **Tabel Cross-artifact-Checking (Baris 1 / SRS-FM-F-01):**
     * *Domain Model:* `User, PasswordResetToken`
     * *Desain Antarmuka:* `Halaman Landing, Login, Register, Verifikasi Email, Lupa Password, Reset Password`

---

#### **B. Tahap Analysis / Preliminary Design (Subbab 4.5)**
1. **Robustness Analysis (Subbab 4.5.1.1 / Halaman 58-59):**
   * Tidak perlu membuat subbab `4.5.1.1b` terpisah. Cukup tambahkan paragraf pemulihan kata sandi ini di bagian akhir **Subbab 4.5.1.1 Robustness Diagram Autentikasi Pengguna (RD-FM-01)**.
   * **Teks Tambahan Paragraf (di akhir Subbab 4.5.1.1):**
     > *"Selain alur masuk (login), Robustness diagram Autentikasi Pengguna juga mencakup alur pemulihan kata sandi saat pengguna mengalami lupa password. Aktor (User) menginputkan alamat email pada Halaman Lupa Password (boundary). Antarmuka meneruskan data ke ForgotPasswordController (control). ForgotPasswordController memverifikasi keberadaan akun pada objek entity User. Jika ditemukan, kontroler membuat token unik pada objek entity PasswordResetToken dan memicu MailService (control) untuk mengirimkan email SMTP Nodemailer. Selanjutnya, ketika User mengklik tautan email, antarmuka Halaman Reset Password (boundary) dibuka. User menginputkan kata sandi baru yang kemudian diproses oleh ResetPasswordController (control). Kontroler memvalidasi masa berlaku pada objek entity PasswordResetToken. Apabila valid, ResetPasswordController meng-hash password baru, memperbarui data pada objek entity User, menghapus token pemulihan, dan menampilkan Notifikasi Sukses Reset pada antarmuka."*

2. **Update Domain Model — Gambar 4.26 (Halaman 68-69 / PDF Hal 82-83):**
   * **Teks Pengganti Lengkap (2 Paragraf):**
     > Update domain model pada Gambar 4.26 merupakan hasil dari tahap *analysis / preliminary design* berdasarkan metode ICONIX Process. Seluruh *robustness diagram* yang telah disusun pada tahap sebelumnya memetakan *boundary*, *control*, *entity* untuk setiap *use case* dan temuan dari pemetaan tersebut menjadi dasar penyempurnaan struktur entitas serta hubungan relasional dalam *domain model* sistem FindMate.
     > 
     > Model yang telah diperbarui ini mencakup **dua belas entitas utama** yang merepresentasikan struktur data sistem secara komprehensif, berbeda dari model konseptual awal yang masih bersifat sederhana. Pembaruan ini diawali pada entitas User yang kini diperluas untuk mendukung moderasi dan pencarian rekan mabar dengan menambahkan atribut status pemblokiran (isBanned), riwayat rating performa (totalRating), total kecocokan bermain (totalMatches), status kehadiran online (isOnline), dan waktu aktivitas terakhir (lastSeen). Selanjutnya, entitas Game berfungsi menyimpan konfigurasi dasar game yang didukung oleh platform FindMate dengan batasan ukuran tim (maxTeamSize) serta status keaktifan (isActive). Untuk menghubungkan pengguna dengan game pilihan meeka, entitas UserGamePreference bertindak sebagai entitas asosiatif yang menjembatani hubungan many-to-many untuk menyimpan detail preferensi khusus seperti referensi rank target (rankId), alokasi waktu bermain dalam format JSON (playTime), dan penanda game utama (isMainGame). Di sisi lain, entitas GameRank dan GameRole dipisahkan secara mandiri untuk mengelola tingkatan rank (disertai level hierarki tierLevel) serta peran taktis dalam game agar sistem tetap dinamis ketika terdapat penambahan konfigurasi game baru di masa mendatang. **Selain itu, ditambahkan pula entitas PasswordResetToken yang memuat atribut id, email, token, expires, dan createdAt untuk mendukung alur pemulihan kata sandi (reset password) berbasis email secara aman.**

3. **Milestone 2: Preliminary Design Review (PDR) — Tabel 4.16 (Halaman 71 / PDF Hal 85):**
   * **Baris SRS-FM-F-01:** Sertakan `RD-FM-01b Reset Password`, `PasswordResetToken`, dan halaman-halaman reset password.

34. **Milestone 3: Critical Design Review (CDR) — Tabel 4.17 (Halaman 84 / PDF Hal 98):**
   * **Baris `SRS-FM-F-01` / `UC-FM-01`:**
     | No | SRS ID | Use Case | Robustness Diagram | Sequence Diagram | Class / Entitas | Status |
     |:---:|:---:|:---|:---|:---|:---|:---:|
     | 1 | `SRS-FM-F-01` | `UC-FM-01` Autentikasi & Kelola Akun | `RD-FM-01` Autentikasi Pengguna | `SD-FM-01` Login, `SD-FM-01d` Reset Password | `User`, `PasswordResetToken` | **Sesuai** |

---

#### **C. Tahap Detailed Design (Subbab 4.7)**
1. **Sequence Diagram (Subbab 4.7.1):**
   * **Sequence Diagram Autentikasi (SD-FM-01):** Tambahkan **Gambar 4.29d Sequence Diagram Reset Password** yang menggambarkan urutan pemanggilan pesan:
     * Request token: `input(email)` $\rightarrow$ `forgotPassword(email)` $\rightarrow$ `createResetToken()` $\rightarrow$ `sendPasswordResetEmail()`.
     * Submit password baru: `input(token, password)` $\rightarrow$ `resetPassword(token, password)` $\rightarrow$ `verifyTokenExpiry()` $\rightarrow$ `bcrypt.hash()` $\rightarrow$ `updateUserPassword()` $\rightarrow$ `deleteResetToken()`.

2. **Class Diagram — Gambar 4.40 (Halaman 83 / PDF Hal 97):**
   * Tambahkan kelas `PasswordResetToken` pada Class Diagram.
   * Tambahkan metode `forgotPassword()` dan `resetPassword()` pada kelas controller/auth.

3. **Milestone 3: Critical Design Review (CDR) — Tabel 4.17 (Halaman 84 / PDF Hal 98):**
   * **Tabel Hasil Cross-Artifact Checking Tahap CDR (Baris 1):** Tambahkan metode `forgotPassword()` dan `resetPassword()` pada kolom *Method / Operasi*.

---

#### **D. Tahap Implementation (Subbab 4.9)**
1. **Pemetaan Kelas — Tabel 4.18 (Halaman 88 / PDF Hal 102):**
   * Tabel 4.18 dengan struktur 28 baris lengkap, termasuk:
     * `PasswordResetToken` (Entity) di bawah *Users*.
     * `ForgotPasswordPage` (Boundary) & `ResetPasswordPage` (Boundary) di bawah *LoginPage*.

2. **Implementasi Source Code — Tabel 4.19 (Halaman 90 / PDF Hal 104):**
   * Tabel 4.19 dengan struktur 30 baris lengkap, mencakup:
     * `PasswordResetToken` (Entity) $\rightarrow$ `prisma/schema.prisma`
     * `ForgotPasswordController` (Control) $\rightarrow$ `app/api/auth/forgot-password/route.ts`
     * `ResetPasswordController` (Control) $\rightarrow$ `app/api/auth/reset-password/route.ts`
     * `ForgotPasswordPage` (Boundary) $\rightarrow$ `app/(auth)/forgot-password/page.tsx`
     * `ResetPasswordPage` (Boundary) $\rightarrow$ `app/(auth)/reset-password/page.tsx`

3. **Implementasi Database (Subbab 4.9.5):**
   * Tambahkan rincian **Tabel PasswordResetToken** (Primary Key: `id`, Foreign Key: `-`, Jumlah field: `5`):

| Nama Field | Deskripsi | Tipe Data | Null |
|---|---|---|---|
| `id` | Identitas unik token reset (cuid) | varchar(255) | No |
| `email` | Alamat email pemohon reset | varchar(255) | No |
| `token` | String token acak terenkripsi | varchar(255) | No |
| `expires` | Batas waktu kadaluarsa token | timestamp | No |
| `createdAt` | Waktu pembuatan token | timestamp | No |

4. **Implementasi Antarmuka (Subbab 4.9.6):**
   * Perbarui screenshot **Halaman Login (Gambar 4.45 / Hal 98)** yang sudah memiliki tombol *"Lupa Password?"*.
   * Tambahkan screenshot dan uraian untuk **Antarmuka Halaman Lupa Password** (`/forgot-password`) dan **Antarmuka Halaman Reset Password** (`/reset-password`).

5. **Rencana & Hasil Pengujian / Black-Box Testing (Subbab 4.9.8 & 4.9.9 / Lampiran 5 & 6):**
   * **Lampiran 5 (Identifikasi Pengujian):** Tambahkan butir uji `DUPL-04b`: *"Pemulihan kata sandi via tautan token email SMTP"*.
   * **Lampiran 6 (Tabel Rancangan Pengujian):** Tambahkan 2 skenario uji pengujian reset password (email valid/invalid, token valid/kadaluarsa) dengan hasil observasi **Diterima**.

---

### 4. BAB V: KESIMPULAN DAN SARAN

* **Subbab 5.1 Kesimpulan (Poin 3, Halaman 113 / PDF Hal 127):**
  * Perbarui poin kesimpulan 3:
    > *"Pengujian fungsional (black-box testing) yang dilakukan menunjukkan bahwa seluruh fungsi utama sistem meliputi autentikasi pengguna dengan tautan verifikasi email **dan fitur reset password**, penyiapan profil (nama pengguna), pencarian rekan mabar (matchmaking), komunikasi obrolan pribadi (private chat) dan publik (global chat) secara real-time... berjalan dengan sukses sesuai dengan spesifikasi kebutuhan yang ditetapkan."*

---

*Dokumen ini dibuat secara otomatis untuk membantu penyusunan revisi naskah skripsi Anda.*
