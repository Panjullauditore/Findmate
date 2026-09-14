# Naskah Lengkap Kalimat Pengganti & Kode XML Diagram Skripsi — Fitur Reset Password (FindMate)

Dokumen ini berisi **kalimat pengganti persis (siap salin-tempel ke MS Word/LaTeX)** dan **kode XML (Draw.io / mxGraph / Mermaid)** untuk seluruh diagram yang diperbarui pasca penambahan **Fitur Reset Password (Lupa Password)** pada platform FindMate.

---

## 📖 bagian 1: KALIMAT PENGGANTI LENGKAP PADA NASKAH SKRIPSI

### 1.1 BAB I PENDAHULUAN

#### **Subbab 1.5 Ruang Lingkup (Halaman 4 / PDF Hal 18)**
> **Teks Lama (Tersirat/Eksisting):**
> 1. Perangkat lunak yang dikembangkan berbasis website.
> 2. Data disimpan menggunakan PostgreSQL dengan Prisma ORM.
> 3. Metode pengembangan yang digunakan adalah ICONIX Process.
> 4. Sistem menyediakan fitur komunikasi real-time berupa private chat dan global chat menggunakan Pusher Channels.

> **Teks Pengganti Lengkap:**
> 1. Perangkat lunak yang dikembangkan berbasis *website* responsif menggunakan kerangka kerja Next.js (App Router) dan TypeScript.
> 2. Pengelolaan autentikasi akun mendukung registrasi *credentials* dengan verifikasi *email*, *login* alternatif Google OAuth, serta **pemulihan/reset *password* menggunakan token unik berbasis *email* SMTP**.
> 3. Basis data relasional menggunakan PostgreSQL yang diakses melalui Prisma Object-Relational Mapping (ORM).
> 4. Metode pengembangan perangkat lunak yang digunakan adalah *ICONIX Process* (Requirements, Preliminary Design, Detailed Design, Implementation, dan Testing).
> 5. Sistem menyediakan fitur komunikasi *real-time* berupa *private chat* dan *global chat* menggunakan Pusher Channels.

---

### 1.2 BAB II TINJAUAN PUSTAKA

#### **Subbab 2.2.4 Kerangka Kerja dan Teknologi (Halaman 27-29 / PDF Hal 41-43)**
> **Teks Tambahan pada Subbab 2.2.4.7 (Layanan Pengiriman Email / SMTP Mailer):**
> **Teks Pengganti/Tambahan Lengkap:**
> *"Layanan pengiriman email pada platform FindMate diintegrasikan menggunakan protokol Simple Mail Transfer Protocol (SMTP) melalui pustaka Nodemailer. Layanan ini bertanggung jawab menangani pengiriman email transaksional kepada pengguna, mencakup dua fungsi utama yaitu: (1) pengiriman tautan verifikasi email saat proses pendaftaran akun baru guna memastikan keabsahan alamat email pengguna, dan (2) pengiriman tautan token pemulihan kata sandi (password reset token) saat pengguna mengajukan permintaan lupa password. Setiap token pemulihan dihasilkan secara kriptografis mengamankan akun dari upaya peretasan serta dibatasi masa berlakunya selama 1 jam demi menjaga keamanan sistem."*

---

### 1.3 BAB IV HASIL DAN PEMBAHASAN

#### **A. Subbab 4.3 Tahap Requirements**

##### **1. Subbab 4.3 (SRS) — Tabel 4.2 Software Requirements Specification (Halaman 40 / PDF Hal 54)**
> **Teks Pengganti Tabel 4.2 Baris No 1 (SRS-FM-01):**

| No | SRS-ID | Deskripsi |
|---|---|---|
| 1 | **SRS-FM-01** | Sistem harus memfasilitasi autentikasi pengguna (registrasi *credentials*, *login* biasa, Google OAuth, verifikasi *email*, pemulihan/reset *password* via *email* dengan token unik berdurasi 1 jam, *logout*, dan penghapusan akun). |

##### **2. Subbab 4.3.1 Domain Modeling (Halaman 41 / PDF Hal 55)**
> **Teks Pengganti Lengkap (2 Paragraf Tepat di Bawah Gambar 4.1):**
> 
> Berdasarkan analisis kebutuhan fungsional, diperoleh **tiga belas entitas utama** dalam domain sistem. User mewakili aktor pengguna (pemain game) yang berinteraksi langsung dengan sistem untuk melakukan pencarian rekan mabar. Admin merupakan generalisasi dari User yang memiliki wewenang khusus dalam mengelola sistem, termasuk memoderasi pelanggaran perilaku toksik dan memblokir akun pengguna. Game merepresentasikan data permainan daring yang tersedia di platform, seperti Mobile Legends dan Valorant. GameRole adalah peran spesifik dalam suatu game (misalnya Tank, Duelist, Support), sedangkan GameRank merepresentasikan tingkatan peringkat pemain dalam game tersebut (misalnya Bronze, Mythic, Radiant). UserGamePreference merupakan entitas yang menyimpan preferensi bermain pengguna terhadap suatu game, termasuk peran dan peringkat yang dipilih. FriendRequest merepresentasikan permintaan pertemanan antar-pengguna sebagai langkah awal koordinasi bermain bersama. Message adalah unit dasar percakapan pribadi (private chat) yang berisi konten pesan teks antar-pengguna. GlobalMessage adalah unit dasar obrolan publik (global chat) yang dikirim oleh pengguna di saluran komunitas terbuka. Review merepresentasikan ulasan dan penilaian (rating) yang diberikan oleh seorang pengguna terhadap pengguna lain setelah bermain bersama pada game tertentu. Report adalah laporan pelanggaran yang diajukan oleh pengguna terhadap pengguna lain yang berperilaku toksik. AdminLog merupakan catatan audit yang merekam seluruh aktivitas administratif yang dilakukan oleh Admin di dalam sistem. **Terakhir, PasswordResetToken merupakan entitas yang menyimpan token unik pemulihan kata sandi pengguna beserta batas waktu kadaluarsanya (expires) untuk memvalidasi permintaan reset password.**
> 
> Hubungan antar-entitas menunjukkan bahwa Admin merupakan generalisasi dari User, di mana Admin memiliki seluruh atribut User ditambah hak akses administratif. User memiliki hubungan many-to-many dengan Game yang direalisasikan melalui entitas UserGamePreference, di mana satu User dapat memiliki banyak preferensi game dan satu Game dapat dipilih oleh banyak User. Satu Game memiliki banyak GameRole dan banyak GameRank secara komposisi (one-to-many), yang berarti role dan rank tidak dapat berdiri sendiri tanpa game induknya. Selanjutnya, satu User dapat mengirimkan banyak FriendRequest, banyak Message, dan banyak GlobalMessage, **serta dapat memiliki banyak PasswordResetToken secara komposisi (one-to-many)**. Satu User juga dapat memberikan banyak Review terhadap pengguna lain, di mana setiap Review terkait dengan satu Game tertentu. Satu User dapat mengajukan banyak Report terhadap pengguna lain yang melanggar. Terakhir, setiap aktivitas administratif yang dilakukan oleh Admin dicatat dalam entitas AdminLog secara komposisi one-to-many untuk keperluan audit dan transparansi pengelolaan sistem.

##### **3. Subbab 4.3.3 Daftar Use Case — Tabel 4.3 (Halaman 48 / PDF Hal 62)**
> **Teks Pengganti Tabel 4.3 Baris No 1 (Tetap 1 Baris Rapi):**

| No | UC-ID | Nama Use Case | Aktor |
|---|---|---|---|
| 1 | **UC-FM-01** | Autentikasi & Kelola Akun | User, Admin |

##### **4. Subbab 4.3.5 Use Case Scenario — Tabel 4.4 (Halaman 49-50 / PDF Hal 63-64)**

> **Teks Pengantar di atas Tabel 4.4:**
> *Use case scenario* autentikasi & kelola akun merupakan gambaran bagaimana aktor (*User* maupun *Admin*) dapat mengakses sistem dengan mendaftarkan akun baru, melakukan verifikasi, *login* menggunakan kredensial/Google OAuth, **melakukan pemulihan kata sandi (*reset password*) saat lupa *password***, atau menghapus akun.

**Tabel 4. 4 Use case Scenario Autentikasi & Kelola Akun**

| Nama | Deskripsi |
|---|---|
| **ID Use case** | `UC-FM-01` |
| **Mencakup SRS** | `SRS-FM-F-01` |
| **Deskripsi** | Aktor mendaftarkan akun baru atau masuk ke sistem menggunakan kredensial *email/password*, Google OAuth, **atau melakukan pemulihan kata sandi (*reset password*)** untuk mendapatkan hak akses. |
| **Aktor** | `User`, `Admin` |
| **Kondisi Awal** | Aktor berada pada halaman *landing page* / halaman *login*. |
| **Skenario Utama** | 1. *User* memilih opsi *login* (login biasa atau Google OAuth), registrasi akun, **atau memilih tautan "Lupa Password?"**.<br/>2. Sistem menampilkan formulir isian kredensial, meminta otoritas akun Google, **atau menampilkan formulir *email* pemulihan**.<br/>3. *User* mengisi formulir kredensial, memilih akun Google aktif, **atau menginputkan *email* terdaftar lalu menekan "Kirim Link Reset Password"**.<br/>4. Sistem melakukan verifikasi kredensial ke database **atau mengirimkan *email* berisi tautan token reset *password***.<br/>5. **(*Untuk Reset Password*) *User* membuka *email*, mengklik tautan reset *password*, menginputkan kata sandi baru, dan sistem meng-*hash* *password* baru di database**.<br/>6. Sistem mengarahkan aktor *user* ke halaman *dashboard user*, atau aktor *admin* ke halaman *dashboard admin* (atau mengarahkan ke halaman *login* jika melakukan reset *password*). |
| **Skenario Alternatif** | 1. Sistem gagal memvalidasi *email* atau *password*.<br/>2. *Endpoint* mengembalikan pesan kesalahan kredensial tidak cocok **atau token reset *password* kadaluarsa/tidak valid**.<br/>3. Sistem mengembalikan pesan *error* dan meminta pengguna mencoba kembali. |

---

#### **B. Subbab 4.5 Tahap Analysis / Preliminary Design**

##### **1. Subbab 4.5.1.1 Robustness Diagram Autentikasi Pengguna (RD-FM-01) (Halaman 58-59 / PDF Hal 72-73)**

> **Teks Pengganti Lengkap Subbab 4.5.1.1 (Gantikan narasi Subbab 4.5.1.1 pada naskah skripsi Anda dengan 3 paragraf utuh berikut):**
> 
> *Robustness diagram* Autentikasi Pengguna menggambarkan alur interaksi antara aktor, *boundary*, *control*, dan *entity* ketika pengguna melakukan proses masuk (*login*) **maupun pemulihan kata sandi (*reset password*)** ke platform FindMate. Aktor (*User/Admin*) menginput alamat *email* dan kata sandi pada Halaman Login yang berfungsi sebagai *boundary*. Setelah itu, antarmuka tersebut mengirimkan kredensial ke objek *control* `AuthController` untuk memproses verifikasi. `AuthController` kemudian melakukan pencocokan data kredensial dengan memeriksa data yang tersimpan pada objek *entity* `User`.
> 
> Apabila proses pencocokan gagal, `AuthController` mengirimkan umpan balik kegagalan dan antarmuka akan memicu tampilan Notifikasi Gagal Login. Sebaliknya, jika data *login* valid, `AuthController` akan mengevaluasi status peran (*role*) pengguna. Jika peran yang terdeteksi adalah *admin*, maka pengguna diarahkan masuk ke *Dashboard Admin*, sedangkan jika peran tersebut adalah pengguna biasa, pengguna akan diarahkan menuju Halaman *Dashboard User*.
> 
> **Selain alur masuk (*login*), *Robustness diagram* ini juga mencakup alur pemulihan kata sandi saat pengguna memilih tautan "Lupa Password?". Aktor (*User*) menginputkan alamat *email* pada Halaman Lupa Password (*boundary*). Antarmuka meneruskan data ke `ForgotPasswordController` (*control*) yang kemudian memverifikasi akun pada objek *entity* `User`. Jika ditemukan, kontroler membuat token unik pada objek *entity* `PasswordResetToken` dan memicu `MailService` (*control*) untuk mengirimkan *email* SMTP Nodemailer. Selanjutnya, ketika *User* mengklik tautan dari *email*, antarmuka Halaman Reset Password (*boundary*) dibuka. *User* menginputkan kata sandi baru yang diproses oleh `ResetPasswordController` (*control*). Kontroler memvalidasi token pada objek *entity* `PasswordResetToken`, meng-*hash* *password* baru, memperbarui data pada objek *entity* `User`, menghapus token pemulihan, dan mengalihkan pengguna kembali ke Halaman Login, sebagaimana ditunjukkan pada Gambar 4.13.**

##### **2. Subbab 4.5.2 Update Domain Model (Gambar 4.26 / Halaman 68-69 / PDF Hal 82-83)**

> **Teks Pengganti Lengkap Subbab 4.5.2 (Gantikan narasi Subbab 4.5.2 pada naskah skripsi Anda dengan 2 paragraf utuh berikut):**
> 
> Update domain model pada Gambar 4.26 merupakan hasil dari tahap *analysis / preliminary design* berdasarkan metode ICONIX Process. Seluruh *robustness diagram* yang telah disusun pada tahap sebelumnya memetakan *boundary*, *control*, *entity* untuk setiap *use case* dan temuan dari pemetaan tersebut menjadi dasar penyempurnaan struktur entitas serta hubungan relasional dalam *domain model* sistem FindMate.
> 
> Model yang telah diperbarui ini mencakup **dua belas entitas utama** yang merepresentasikan struktur data sistem secara komprehensif, berbeda dari model konseptual awal yang masih bersifat sederhana. Pembaruan ini diawali pada entitas User yang kini diperluas untuk mendukung moderasi dan pencarian rekan mabar dengan menambahkan atribut status pemblokiran (isBanned), riwayat rating performa (totalRating), total kecocokan bermain (totalMatches), status kehadiran online (isOnline), dan waktu aktivitas terakhir (lastSeen). Selanjutnya, entitas Game berfungsi menyimpan konfigurasi dasar game yang didukung oleh platform FindMate dengan batasan ukuran tim (maxTeamSize) serta status keaktifan (isActive). Untuk menghubungkan pengguna dengan game pilihan mereka, entitas UserGamePreference bertindak sebagai entitas asosiatif yang menjembatani hubungan many-to-many untuk menyimpan detail preferensi khusus seperti referensi rank target (rankId), alokasi waktu bermain dalam format JSON (playTime), dan penanda game utama (isMainGame). Di sisi lain, entitas GameRank dan GameRole dipisahkan secara mandiri untuk mengelola tingkatan rank (disertai level hierarki tierLevel) serta peran taktis dalam game agar sistem tetap dinamis ketika terdapat penambahan konfigurasi game baru di masa mendatang. **Selain itu, ditambahkan pula entitas PasswordResetToken yang memuat atribut id, email, token, expires, dan createdAt untuk mendukung alur pemulihan kata sandi (reset password) berbasis email secara aman.**

#### **Kode XML Draw.io — Gambar 4.26 Update Domain Model (Memuat Atribut & PasswordResetToken)**
Salin kode berikut ke Draw.io (`File` $\rightarrow$ `Import From` $\rightarrow$ `Raw XML`):

```xml
<mxGraphModel dx="1400" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1300" pageHeight="900">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- Report -->
    <mxCell id="ent_report" value="&lt;b&gt;Report&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- reporterId: varchar(255)&lt;br/&gt;- reportedId: varchar(255)&lt;br/&gt;- reason: varchar(255)&lt;br/&gt;- description: text&lt;br/&gt;- status: enum&lt;br/&gt;- handledById: varchar(255)&lt;br/&gt;- createdAt: timestamp&lt;br/&gt;- updatedAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="40" y="40" width="160" height="150" as="geometry" />
    </mxCell>

    <!-- Review -->
    <mxCell id="ent_review" value="&lt;b&gt;Review&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- reviewerId: varchar(255)&lt;br/&gt;- reviewedId: varchar(255)&lt;br/&gt;- gameId: varchar(255)&lt;br/&gt;- rating: integer&lt;br/&gt;- comment: text&lt;br/&gt;- createdAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="230" y="40" width="160" height="130" as="geometry" />
    </mxCell>

    <!-- GameRank -->
    <mxCell id="ent_gamerank" value="&lt;b&gt;GameRank&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- gameId: varchar(255)&lt;br/&gt;- name: varchar(255)&lt;br/&gt;- tierLevel: integer&lt;br/&gt;- icon: varchar(255)" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="670" y="40" width="150" height="100" as="geometry" />
    </mxCell>

    <!-- User -->
    <mxCell id="ent_user" value="&lt;b&gt;User&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- name: varchar(255)&lt;br/&gt;- email: varchar(255)&lt;br/&gt;- username: varchar(255)&lt;br/&gt;- password: varchar(255)&lt;br/&gt;- bio: text&lt;br/&gt;- role: enum&lt;br/&gt;- isBanned: boolean&lt;br/&gt;- totalRating: double&lt;br/&gt;- totalMatches: integer&lt;br/&gt;- isOnline: boolean&lt;br/&gt;- lastSeen: timestamp&lt;br/&gt;- createdAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="120" y="240" width="180" height="210" as="geometry" />
    </mxCell>

    <!-- UserGamePreference -->
    <mxCell id="ent_preference" value="&lt;b&gt;UserGamePreference&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- userId: varchar(255)&lt;br/&gt;- gameId: varchar(255)&lt;br/&gt;- rankId: varchar(255)&lt;br/&gt;- playTime: json&lt;br/&gt;- isMainGame: boolean" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="340" y="240" width="170" height="120" as="geometry" />
    </mxCell>

    <!-- Game -->
    <mxCell id="ent_game" value="&lt;b&gt;Game&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- name: varchar(255)&lt;br/&gt;- slug: varchar(255)&lt;br/&gt;- icon: varchar(255)&lt;br/&gt;- description: text&lt;br/&gt;- maxTeamSize: integer&lt;br/&gt;- isActive: boolean&lt;br/&gt;- createdAt: timestamp&lt;br/&gt;- updatedAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="550" y="240" width="160" height="150" as="geometry" />
    </mxCell>

    <!-- GameRole -->
    <mxCell id="ent_gamerole" value="&lt;b&gt;GameRole&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- gameId: varchar(255)&lt;br/&gt;- name: varchar(255)&lt;br/&gt;- icon: varchar(255)" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="750" y="240" width="150" height="90" as="geometry" />
    </mxCell>

    <!-- FriendRequest -->
    <mxCell id="ent_friend" value="&lt;b&gt;FriendRequest&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- senderId: varchar(255)&lt;br/&gt;- receiverId: varchar(255)&lt;br/&gt;- status: enum&lt;br/&gt;- message: text&lt;br/&gt;- createdAt: timestamp&lt;br/&gt;- updatedAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="40" y="500" width="160" height="130" as="geometry" />
    </mxCell>

    <!-- Message -->
    <mxCell id="ent_message" value="&lt;b&gt;Message&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- senderId: varchar(255)&lt;br/&gt;- receiverId: varchar(255)&lt;br/&gt;- content: text&lt;br/&gt;- isRead: boolean&lt;br/&gt;- isDeleted: boolean&lt;br/&gt;- createdAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="230" y="500" width="160" height="130" as="geometry" />
    </mxCell>

    <!-- GlobalMessage -->
    <mxCell id="ent_global_msg" value="&lt;b&gt;GlobalMessage&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- userId: varchar(255)&lt;br/&gt;- content: text&lt;br/&gt;- isDeleted: boolean&lt;br/&gt;- createdAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="420" y="500" width="160" height="100" as="geometry" />
    </mxCell>

    <!-- AdminLog -->
    <mxCell id="ent_admin_log" value="&lt;b&gt;AdminLog&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- adminId: varchar(255)&lt;br/&gt;- action: varchar(255)&lt;br/&gt;- targetType: varchar(255)&lt;br/&gt;- targetId: varchar(255)&lt;br/&gt;- details: json&lt;br/&gt;- ipAddress: varchar(255)&lt;br/&gt;- createdAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="610" y="500" width="170" height="140" as="geometry" />
    </mxCell>

    <!-- PasswordResetToken (ENTITAS BARU) -->
    <mxCell id="ent_reset_token" value="&lt;b&gt;PasswordResetToken&lt;/b&gt;&lt;hr/&gt;- id: varchar(255)&lt;br/&gt;- email: varchar(255)&lt;br/&gt;- token: varchar(255)&lt;br/&gt;- expires: timestamp&lt;br/&gt;- createdAt: timestamp" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="810" y="500" width="170" height="110" as="geometry" />
    </mxCell>

    <!-- Edges & Relationships -->
    <mxCell id="e_user_report" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_report" />
    <mxCell id="e_user_review" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_review" />
    <mxCell id="e_user_pref" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_preference" />
    <mxCell id="e_game_pref" value="1" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_game" target="ent_preference" />
    <mxCell id="e_game_rank" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_game" target="ent_gamerank" />
    <mxCell id="e_game_role" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_game" target="ent_gamerole" />

    <mxCell id="e_user_friend" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_friend" />
    <mxCell id="e_user_msg" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_message" />
    <mxCell id="e_user_global" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_global_msg" />
    <mxCell id="e_user_adminlog" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_admin_log" />
    <mxCell id="e_user_reset" value="0..*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="ent_user" target="ent_reset_token" />

  </root>
</mxGraphModel>
```

---

#### **C. Subbab 4.7 Tahap Detailed Design**

##### **1. Subbab 4.7.1.1d Narasi Sequence Diagram Reset Password (SD-FM-01d)**
> **Teks Pengganti Narasi Sequence Diagram:**
> *"Sequence diagram Reset Password pada Gambar 4.29d menunjukkan urutan temporal interaksi objek saat alur pemulihan kata sandi berlangsung. Pengguna menginputkan email pada ForgotPasswordPage, lalu panggilan POST dikirimkan ke ForgotPasswordRoute API. API memanggil AuthService.requestPasswordReset(email). AuthService melakukan kueri ke UserRepository.byEmail(email). Jika terdaftar, AuthService memanggil PasswordResetTokenEntity.createToken() dan memicu MailService.sendResetEmail(email, token). Pada tahap konfirmasi, pengguna menginputkan password baru di ResetPasswordPage. Request dikirim ke ResetPasswordRoute API yang mengeksekusi AuthService.resetPassword(token, newPassword). AuthService memverifikasi batas waktu token melalui TokenRepository.findToken(token). Jika belum kadaluarsa, AuthService meng-hash password baru via BcryptUtil, mengupdate password di UserRepository, menghapus token di TokenRepository, dan mengembalikan status HTTP 200 OK ke antarmuka."*

##### **2. Subbab 4.8 Milestone 3: Critical Design Review — Tabel 4.17 (Halaman 84 / PDF Hal 98)**
> **Teks Pengganti Tabel 4.17 Baris 1 (Critical Design Review Check):**

| No | SRS ID | Use Case | Robustness Diagram | Sequence Diagram | Class / Entitas | Status |
|:---:|:---:|:---|:---|:---|:---|:---:|
| 1 | `SRS-FM-F-01` | `UC-FM-01` Autentikasi & Kelola Akun | `RD-FM-01` Autentikasi Pengguna | `SD-FM-01` Login, `SD-FM-01d` Reset Password | `User`, `PasswordResetToken` | **Sesuai** |

---

#### **D. Subbab 4.9 Tahap Implementation**

##### **1. Subbab 4.9.3 Pemetaan Kelas — Tabel 4.18 (Halaman 88 / PDF Hal 102)**
> **Teks Pengganti Lengkap Tabel 4.18 Pemetaan Kelas (Diperbarui Menjadi 28 Kelas Rapi):**

| No | Nama Desain Kelas | Tipe Kelas |
|:---:|:---|:---:|
| 1 | *Users* | *Entity* |
| **2** | ***PasswordResetToken*** | ***Entity*** |
| 3 | *Game* | *Entity* |
| 4 | *UserGamePreference* | *Entity* |
| 5 | *FriendRequest* | *Entity* |
| 6 | *Message* | *Entity* |
| 7 | *GlobalMessage* | *Entity* |
| 8 | *Review* | *Entity* |
| 9 | *Report* | *Entity* |
| 10 | *AuthController* | *Control* |
| 11 | *UserController* | *Control* |
| 12 | *FriendController* | *Control* |
| 13 | *ChatController* | *Control* |
| 14 | *AdminController* | *Control* |
| 15 | *LoginPage* | *Boundary* |
| **16** | ***ForgotPasswordPage*** | ***Boundary*** |
| **17** | ***ResetPasswordPage*** | ***Boundary*** |
| 18 | *RegisterPage* | *Boundary* |
| 19 | *SetupPage* | *Boundary* |
| 20 | *FindPage* | *Boundary* |
| 21 | *ChatPage* | *Boundary* |
| 22 | *GlobalChatPage* | *Boundary* |
| 23 | *FriendsPage* | *Boundary* |
| 24 | *ReviewsPage* | *Boundary* |
| 25 | *ReportsPage* | *Boundary* |
| 26 | *AdminDashboard* | *Boundary* |
| 27 | *AdminUsersPage* | *Boundary* |
| 28 | *AdminReportsPage* | *Boundary* |

##### **2. Subbab 4.9.4 Implementasi Source Code — Tabel 4.19 (Halaman 90 / PDF Hal 104)**
> **Teks Pengganti Lengkap Tabel 4.19 Implementasi Source Code (Diperbarui Menjadi 30 Row Rapi):**

| No | Nama Desain Kelas | Tipe Kelas | Nama File / Path Implementasi |
|:---:|:---|:---:|:---|
| 1 | *Users* | *Entity* | `prisma/schema.prisma` |
| **2** | ***PasswordResetToken*** | ***Entity*** | `prisma/schema.prisma` |
| 3 | *Game* | *Entity* | `prisma/schema.prisma` |
| 4 | *UserGamePreference* | *Entity* | `prisma/schema.prisma` |
| 5 | *FriendRequest* | *Entity* | `prisma/schema.prisma` |
| 6 | *Message* | *Entity* | `prisma/schema.prisma` |
| 7 | *GlobalMessage* | *Entity* | `prisma/schema.prisma` |
| 8 | *Review* | *Entity* | `prisma/schema.prisma` |
| 9 | *Report* | *Entity* | `prisma/schema.prisma` |
| 10 | *AuthController* | *Control* | `app/api/auth/register/route.ts & app/api/auth/login/route.ts` |
| **11** | ***ForgotPasswordController*** | ***Control*** | `app/api/auth/forgot-password/route.ts` |
| **12** | ***ResetPasswordController*** | ***Control*** | `app/api/auth/reset-password/route.ts` |
| 13 | *UserController* | *Control* | `app/api/users/profile/route.ts & app/api/users/find/route.ts` |
| 14 | *FriendController* | *Control* | `app/api/friends/route.ts & app/api/friends/request/route.ts` |
| 15 | *ChatController* | *Control* | `app/api/chat/route.ts & app/api/global-chat/route.ts` |
| 16 | *AdminController* | *Control* | `app/api/admin/inbox/users/route.ts` |
| 17 | *LoginPage* | *Boundary* | `app/(auth)/login/page.tsx` |
| **18** | ***ForgotPasswordPage*** | ***Boundary*** | `app/(auth)/forgot-password/page.tsx` |
| **19** | ***ResetPasswordPage*** | ***Boundary*** | `app/(auth)/reset-password/page.tsx` |
| 20 | *RegisterPage* | *Boundary* | `app/(auth)/register/page.tsx` |
| 21 | *SetupPage* | *Boundary* | `app/(auth)/setup/page.tsx` |
| 22 | *FindPage* | *Boundary* | `app/(dashboard)/find/page.tsx` |
| 23 | *ChatPage* | *Boundary* | `app/(dashboard)/chat/page.tsx` |
| 24 | *GlobalChatPage* | *Boundary* | `app/(dashboard)/global-chat/page.tsx` |
| 25 | *FriendsPage* | *Boundary* | `app/(dashboard)/friends/page.tsx` |
| 26 | *ReviewsPage* | *Boundary* | `app/(dashboard)/reviews/page.tsx` |
| 27 | *ReportsPage* | *Boundary* | `app/(dashboard)/reports/page.tsx` |
| 28 | *AdminDashboard* | *Boundary* | `app/admin/page.tsx` |
| 29 | *AdminUsersPage* | *Boundary* | `app/admin/users/page.tsx` |
| 30 | *AdminReportsPage* | *Boundary* | `app/admin/reports/page.tsx` |

##### **3. Subbab 4.9.5 Implementasi Database (Halaman 91 / PDF Hal 105)**
> **Teks Tambahan Rincian Tabel Database PasswordResetToken (Ditaruh sebagai Nomor 9 / Tabel 4.28):**

```text
9. Tabel : PasswordResetToken

   Primary Key : id_reset_token
   Foreign Key : email
   Jumlah field : 5

Informasi detail terkait table PasswordResetToken dapat dilihat pada tabel 4. 28
```

| Nama Field | Deskripsi | Tipe Data | Null |
|:---|:---|:---|:---:|
| `id_reset_token` | Identitas unik token pemulihan (*cuid*) | varchar(255) | No |
| `email` | Alamat *email* pengguna (*Foreign Key* ke `User.email`) | varchar(255) | No |
| `token` | String token unik terenkripsi | varchar(255) | No |
| `expires` | Waktu kadaluarsa token (1 jam) | timestamp | No |

##### **4. Subbab 4.9.6 Implementasi Antarmuka (Halaman 98 / PDF Hal 112)**

> **A. Teks Pengganti Poin 3. Antarmuka Halaman Login (Gambar 4.46):**
> 
> Halaman masuk (*login*) digunakan oleh pengguna yang telah memverifikasi akun mereka untuk mengakses fitur-fitur di dalam sistem. Pengguna cukup memasukkan alamat *email* dan kata sandi yang valid, **atau memilih tautan "Lupa password?" jika mengalami kendala tidak mengingat kata sandi**. Proses autentikasi ditangani secara aman menggunakan Next-Auth. Setelah berhasil masuk, pengguna akan diarahkan ke *dashboard* pengguna. Hasil implementasi halaman *login* dapat dilihat pada Gambar 4.46.

> **B. Teks Penambahan Poin 3b. Antarmuka Halaman Lupa Password (Gambar 4.46a):**
> 
> Halaman lupa *password* digunakan oleh pengguna yang tidak mengingat kata sandi akun mereka. Pengguna cukup memasukkan alamat *email* terdaftar pada kolom yang tersedia, kemudian menekan tombol "Kirim Link Reset Password". Sistem akan memvalidasi *email* dan mengirimkan tautan token pemulihan via SMTP Nodemailer. Hasil implementasi halaman lupa *password* dapat dilihat pada Gambar 4.46a.

> **C. Teks Penambahan Poin 3c. Antarmuka Halaman Reset Password (Gambar 4.46b):**
> 
> Halaman *reset password* digunakan untuk memproses pembuatan kata sandi baru setelah pengguna mengklik tautan dari *email*. Pengguna menginputkan kata sandi baru dan konfirmasi kata sandi, kemudian menekan tombol "Reset Password". Sistem memverifikasi masa berlaku token, meng-*hash* kata sandi baru di database, dan mengalihkan pengguna kembali ke halaman *login*. Hasil implementasi halaman *reset password* dapat dilihat pada Gambar 4.46b.

##### **5. Lampiran 5 & Lampiran 6: Identifikasi & Tabel Hasil Pengujian Aplikasi (Black-Box Testing)**

> **Teks Baris Tambahan pada LAMPIRAN 5 (Identifikasi dan Rancangan Pengujian):**
> *(Tambahkan baris berikut di bawah kelompok KELAS UJI: Autentikasi & Keamanan sebagai Nomor ID DUPL-23)*

| KELAS UJI | BUTIR UJI | IDENTIFIKASI (SRS) | DUPL (ID Test Case) | TINGKAT PENGUJIAN | JENIS PENGUJIAN |
|:---|:---|:---:|:---:|:---:|:---:|
| **Autentikasi & Keamanan** | Pemulihan kata sandi (*reset password*) melalui tautan token *email* SMTP | `SRS-FM-F-01` | **`DUPL-23`** | Sistem | Black Box |

> **Teks Baris Tambahan pada LAMPIRAN 6 (Tabel Rancangan Pengujian Aplikasi):**
> *(Tambahkan baris berikut pada tabel Lampiran 6)*

| ID | Butir Uji | Prosedur Pengujian | Masukan | Keluaran yang Diharapkan | Hasil Pengujian (Observasi) | Kesimpulan |
|:---:|:---|:---|:---|:---|:---|:---:|
| **`DUPL-23`** | Pemulihan kata sandi (*reset password*) melalui tautan token *email* SMTP | 1. Buka halaman `/forgot-password`, masukkan *email*, klik "Kirim Link Reset Password".<br/>2. Buka *inbox email*, mengklik tautan URL reset (`/reset-password?token=...`).<br/>3. Input *password* baru & konfirmasi, klik tombol "Reset Password". | *email:* `user@example.com`<br/>*password baru:* `password123` | Sistem mengirimkan *email* token reset, memvalidasi token, meng-*hash* kata sandi baru di database, dan mengalihkan *user* ke halaman *login*. | Pesan *email* SMTP berhasil terkirim. *Password* pada tabel *User* terupdate dengan *hash* Bcrypt baru. Token pemulihan di tabel *PasswordResetToken* terhapus otomatis. | **Diterima** |

---

### 1.4 BAB V KESIMPULAN DAN SARAN

#### **Subbab 5.1 Kesimpulan (Poin 3, Halaman 113 / PDF Hal 127)**
> **Teks Pengganti Kesimpulan Poin 3:**
> *"3. Pengujian fungsional (black-box testing) yang dilakukan menunjukkan bahwa seluruh fungsi utama sistem meliputi autentikasi pengguna dengan tautan verifikasi email **dan fitur pemulihan kata sandi (reset password via SMTP email)**, penyiapan profil (nama pengguna), pencarian rekan mabar (matchmaking), komunikasi obrolan pribadi (private chat) dan publik (global chat) secara real-time menggunakan emoji, pengelolaan hubungan pertemanan, pemberian ulasan/rating rekan bermain, serta kontrol dashboard admin untuk penanganan laporan pelanggaran berjalan dengan sukses sesuai dengan spesifikasi kebutuhan yang ditetapkan."*

---

## 🎨 bagian 2: KODE XML DIAGRAM LENGKAP (Draw.io / mxGraph / Mermaid / PlantUML)

Pengguna dapat menyalin kode XML / Mermaid / PlantUML di bawah ini untuk dimasukkan langsung ke aplikasi diagram seperti **Draw.io**, **PlantUML**, atau **Mermaid Live Editor**.

---

### 📊 Diagram 1: Domain Model (Gaya Konseptual Skripsi — Gambar 4.1 / Gambar 4.26)

Berikut adalah kode XML Draw.io yang dibuat **100% persis** mengikuti tata letak, bentuk kotak minimalis, garis panah, dan posisi dari gambar Domain Model skripsi Anda, dengan penambahan entitas **PasswordResetToken**:

#### **Kode XML (Draw.io / mxGraph XML Format)**
Salin kode berikut ke Draw.io (`File` $\rightarrow$ `Import From` $\rightarrow$ `Raw XML`):

```xml
<mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1100" pageHeight="600">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- Admin -->
    <mxCell id="admin" value="&lt;b&gt;Admin&lt;/b&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontSize=13;" vertex="1" parent="1">
      <mxGeometry x="450" y="20" width="130" height="45" as="geometry" />
    </mxCell>

    <!-- User -->
    <mxCell id="user" value="&lt;b&gt;User&lt;/b&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontSize=13;" vertex="1" parent="1">
      <mxGeometry x="450" y="140" width="130" height="45" as="geometry" />
    </mxCell>

    <!-- Generalization Admin -> User -->
    <mxCell id="edge_admin_user" value="" style="endArrow=block;endFill=0;endSize=12;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;" edge="1" parent="1" source="admin" target="user">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Game -->
    <mxCell id="game" value="&lt;b&gt;Game&lt;/b&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontSize=13;" vertex="1" parent="1">
      <mxGeometry x="150" y="140" width="130" height="45" as="geometry" />
    </mxCell>

    <!-- FriendRequest -->
    <mxCell id="friend_request" value="&lt;b&gt;FriendRequest&lt;/b&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontSize=13;" vertex="1" parent="1">
      <mxGeometry x="720" y="140" width="130" height="45" as="geometry" />
    </mxCell>

    <!-- PasswordResetToken (ENTITAS BARU) -->
    <mxCell id="reset_token" value="&lt;b&gt;PasswordResetToken&lt;/b&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontSize=13;" vertex="1" parent="1">
      <mxGeometry x="880" y="140" width="150" height="45" as="geometry" />
    </mxCell>

    <!-- User -> FriendRequest -->
    <mxCell id="edge_user_friend" value="1              *" style="endArrow=open;endFill=0;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=11;" edge="1" parent="1" source="user" target="friend_request">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- User -> PasswordResetToken -->
    <mxCell id="edge_user_reset" value="1              *" style="startArrow=diamond;startFill=1;endArrow=open;endFill=0;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=11;" edge="1" parent="1" source="user" target="reset_token">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- GameRole -->
    <mxCell id="game_role" value="GameRole" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="30" y="270" width="110" height="45" as="geometry" />
    </mxCell>

    <!-- GameRank -->
    <mxCell id="game_rank" value="GameRank" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="160" y="270" width="110" height="45" as="geometry" />
    </mxCell>

    <!-- UserGamePreference -->
    <mxCell id="user_preference" value="UserGamePreference" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="290" y="270" width="140" height="45" as="geometry" />
    </mxCell>

    <!-- Message -->
    <mxCell id="message" value="Message" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="500" y="270" width="110" height="45" as="geometry" />
    </mxCell>

    <!-- GlobalMessage -->
    <mxCell id="global_message" value="GlobalMessage" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="640" y="270" width="120" height="45" as="geometry" />
    </mxCell>

    <!-- Review -->
    <mxCell id="review" value="Review" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="150" y="410" width="130" height="45" as="geometry" />
    </mxCell>

    <!-- Report -->
    <mxCell id="report" value="Report" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="500" y="410" width="110" height="45" as="geometry" />
    </mxCell>

    <!-- AdminLog -->
    <mxCell id="admin_log" value="AdminLog" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;" vertex="1" parent="1">
      <mxGeometry x="640" y="410" width="120" height="45" as="geometry" />
    </mxCell>

    <!-- Relationships with diamonds -->
    <mxCell id="edge_game_role" value="1          *" style="startArrow=diamond;startFill=1;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="game" target="game_role" />
    <mxCell id="edge_game_rank" value="1          *" style="startArrow=diamond;startFill=1;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="game" target="game_rank" />
    <mxCell id="edge_game_pref" value="1          *" style="startArrow=diamond;startFill=1;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="game" target="user_preference" />

    <mxCell id="edge_user_pref" value="1          *" style="startArrow=diamond;startFill=1;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="user" target="user_preference" />
    <mxCell id="edge_user_msg" value="1          *" style="startArrow=diamond;startFill=1;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="user" target="message" />
    <mxCell id="edge_user_global" value="1          *" style="startArrow=diamond;startFill=1;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="user" target="global_message" />

    <!-- Bottom relations -->
    <mxCell id="edge_role_review" value="*" style="endArrow=open;endFill=0;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="game_role" target="review" />
    <mxCell id="edge_pref_review" value="*" style="endArrow=open;endFill=0;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="user_preference" target="review" />

    <mxCell id="edge_msg_report" value="*" style="endArrow=open;endFill=0;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="message" target="report" />
    <mxCell id="edge_global_admin" value="*" style="endArrow=open;endFill=0;html=1;edgeStyle=orthogonalEdgeStyle;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="global_message" target="admin_log" />

  </root>
</mxGraphModel>
```

#### **B. Kode Mermaid Diagram**
```mermaid
classDiagram
    class User {
        +String id
        +String name
        +String email
        +String password
        +UserRole role
    }
    class PasswordResetToken {
        +String id
        +String email
        +String token
        +DateTime expires
        +DateTime createdAt
    }
    User "1" -- "0..*" PasswordResetToken : reset_request
```

---

### 📊 Diagram 2: Robustness Diagram Autentikasi Pengguna (Gambar 4.13 — Termasuk Reset Password)

Berikut adalah kode XML Draw.io yang memperbarui **Gambar 4.13 Robustness Diagram Autentikasi Pengguna** pada naskah skripsi Anda (memadukan alur *login* eksisting dengan alur pemulihan *reset password*):

#### **A. Kode XML (Draw.io / mxGraph XML Format)**
Salin kode berikut ke Draw.io (`File` $\rightarrow$ `Import From` $\rightarrow$ `Raw XML`):

```xml
<mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1300" pageHeight="800">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- Aktor: User/Admin -->
    <mxCell id="act_user_admin" value="User/Admin" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;" vertex="1" parent="1">
      <mxGeometry x="40" y="240" width="30" height="60" as="geometry" />
    </mxCell>

    <!-- Boundary: Halaman Login -->
    <mxCell id="bnd_login" value="Halaman&lt;br/&gt;Login" style="shape=umlBoundary;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="160" y="235" width="50" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: User/Admin -> Halaman Login -->
    <mxCell id="e_user_login" value="isi email &amp; password&lt;br/&gt;lalu masuk" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="act_user_admin" target="bnd_login">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Control: Auth Controller -->
    <mxCell id="ctl_auth" value="Auth&lt;br/&gt;Controller" style="shape=umlControl;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="340" y="235" width="45" height="50" as="geometry" />
    </mxCell>

    <!-- Edge: Halaman Login -> Auth Controller -->
    <mxCell id="e_login_auth" value="kirim kredensial" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="bnd_login" target="ctl_auth">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Entity: User -->
    <mxCell id="ent_user" value="User" style="shape=umlEntity;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="500" y="235" width="45" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: Auth Controller -> User -->
    <mxCell id="e_auth_user" value="cek kredensial" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_auth" target="ent_user">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Boundary: Menampilkan Notifikasi Gagal (Red) -->
    <mxCell id="bnd_fail" value="Menampilkan&lt;br/&gt;Notifikasi&lt;br/&gt;Gagal" style="shape=umlBoundary;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;fillColor=#f8cecc;strokeColor=#b85450;" vertex="1" parent="1">
      <mxGeometry x="500" y="360" width="50" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: Auth Controller -> Menampilkan Notifikasi Gagal -->
    <mxCell id="e_auth_fail" value="Tidak Berhasil" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_auth" target="bnd_fail">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Control: apakah role Admin? -->
    <mxCell id="ctl_check_role" value="apakah role&lt;br/&gt;Admin?" style="shape=umlControl;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="340" y="390" width="45" height="50" as="geometry" />
    </mxCell>

    <!-- Edge: Auth Controller -> apakah role Admin? -->
    <mxCell id="e_auth_check_role" value="Berhasil" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_auth" target="ctl_check_role">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Boundary: Dashboard Admin -->
    <mxCell id="bnd_dash_admin" value="Dashboard&lt;br/&gt;Admin" style="shape=umlBoundary;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="250" y="520" width="50" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: apakah role Admin? -> Dashboard Admin -->
    <mxCell id="e_role_admin" value="Jika role Admin" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_check_role" target="bnd_dash_admin">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Boundary: Dashboard User -->
    <mxCell id="bnd_dash_user" value="Dashboard&lt;br/&gt;User" style="shape=umlBoundary;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="430" y="520" width="50" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: apakah role Admin? -> Dashboard User -->
    <mxCell id="e_role_user" value="Jika role User" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_check_role" target="bnd_dash_user">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- ==================== FLOW RESET PASSWORD (NEW) ==================== -->

    <!-- Boundary: Halaman Lupa Password -->
    <mxCell id="bnd_forgot_pwd" value="Halaman Lupa&lt;br/&gt;Password" style="shape=umlBoundary;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="160" y="80" width="50" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: Halaman Login -> Halaman Lupa Password -->
    <mxCell id="e_login_forgot" value="klik Lupa Password" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="bnd_login" target="bnd_forgot_pwd">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Control: ForgotPasswordController -->
    <mxCell id="ctl_forgot_ctrl" value="ForgotPassword&lt;br/&gt;Controller" style="shape=umlControl;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="340" y="80" width="45" height="50" as="geometry" />
    </mxCell>

    <!-- Edge: Halaman Lupa Password -> ForgotPasswordController -->
    <mxCell id="e_forgot_ctrl" value="input email &amp; submit" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="bnd_forgot_pwd" target="ctl_forgot_ctrl">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Entity: PasswordResetToken -->
    <mxCell id="ent_reset_token" value="PasswordReset&lt;br/&gt;Token" style="shape=umlEntity;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="500" y="80" width="45" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: ForgotPasswordController -> PasswordResetToken -->
    <mxCell id="e_ctrl_token" value="buat token" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_forgot_ctrl" target="ent_reset_token">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Control: MailService -->
    <mxCell id="ctl_mail_service" value="MailService" style="shape=umlControl;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="650" y="80" width="45" height="50" as="geometry" />
    </mxCell>

    <!-- Edge: ForgotPasswordController -> MailService -->
    <mxCell id="e_ctrl_mail" value="kirim email reset" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_forgot_ctrl" target="ctl_mail_service">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Boundary: Halaman Reset Password -->
    <mxCell id="bnd_reset_pwd" value="Halaman Reset&lt;br/&gt;Password" style="shape=umlBoundary;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="800" y="80" width="50" height="45" as="geometry" />
    </mxCell>

    <!-- Edge: MailService -> Halaman Reset Password -->
    <mxCell id="e_mail_reset_page" value="tautan email" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ctl_mail_service" target="bnd_reset_pwd">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Control: ResetPasswordController -->
    <mxCell id="ctl_reset_ctrl" value="ResetPassword&lt;br/&gt;Controller" style="shape=umlControl;whiteSpace=wrap;html=1;verticalLabelPosition=bottom;verticalAlign=top;" vertex="1" parent="1">
      <mxGeometry x="940" y="80" width="45" height="50" as="geometry" />
    </mxCell>

    <!-- Edge: Halaman Reset Password -> ResetPasswordController -->
    <mxCell id="e_reset_page_ctrl" value="input password baru" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="bnd_reset_pwd" target="ctl_reset_ctrl">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Edge: ResetPasswordController -> User -->
    <mxCell id="e_reset_ctrl_user" value="update password" style="endArrow=classic;html=1;fontSize=10;edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1" source="ctl_reset_ctrl" target="ent_user">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Edge: ResetPasswordController -> PasswordResetToken -->
    <mxCell id="e_reset_ctrl_token" value="hapus token" style="endArrow=classic;html=1;fontSize=10;edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1" source="ctl_reset_ctrl" target="ent_reset_token">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

  </root>
</mxGraphModel>
```

#### **B. Kode Mermaid Diagram**
```mermaid
flowchart LR
    User((User)) --- B1[ForgotPasswordPage]
    B1 --- C1((ForgotPasswordController))
    C1 --- E1[(User Entity)]
    C1 --- E2[(PasswordResetToken)]
    C1 --- C2((MailService))
    C2 --- B2[ResetPasswordPage]
    B2 --- C3((ResetPasswordController))
    C3 --- E2
    C3 --- E1
```

---

### 📊 Diagram 3: Sequence Diagram Reset Password (Gambar 4.29d / SD-FM-01d)

Sequence Diagram ini menggambarkan alur interaksi waktu (*temporal interaction*) saat pengguna melakukan permintaan reset password dan melakukan pembaruan kata sandi baru.

#### **A. Kode XML (Draw.io / mxGraph XML Format)**
Salin kode berikut ke Draw.io (`File` $\rightarrow$ `Import From` $\rightarrow$ `Raw XML`):

```xml
<mxGraphModel dx="1400" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="900">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- Lifeline 1: User (Actor) -->
    <mxCell id="ll_user" value="User" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="40" y="40" width="80" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 2: ForgotPasswordPage (Boundary) -->
    <mxCell id="ll_forgot_page" value="ForgotPasswordPage" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="170" y="40" width="130" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 3: ForgotPasswordRoute (Controller) -->
    <mxCell id="ll_forgot_route" value="ForgotPasswordRoute" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="340" y="40" width="130" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 4: AuthService (Controller/Service) -->
    <mxCell id="ll_auth_service" value="AuthService" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="510" y="40" width="110" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 5: PasswordResetToken (Entity) -->
    <mxCell id="ll_reset_token" value="PasswordResetToken" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="660" y="40" width="130" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 6: MailService (Control) -->
    <mxCell id="ll_mail_service" value="MailService" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="830" y="40" width="110" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 7: ResetPasswordPage (Boundary) -->
    <mxCell id="ll_reset_page" value="ResetPasswordPage" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="980" y="40" width="130" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 8: ResetPasswordRoute (Controller) -->
    <mxCell id="ll_reset_route" value="ResetPasswordRoute" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="1150" y="40" width="130" height="760" as="geometry" />
    </mxCell>

    <!-- Lifeline 9: UserEntity (Entity) -->
    <mxCell id="ll_user_entity" value="User" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=40;" vertex="1" parent="1">
      <mxGeometry x="1310" y="40" width="90" height="760" as="geometry" />
    </mxCell>

    <!-- MESSAGES FOR REQUEST RESET LINK -->

    <!-- 1: User -> ForgotPasswordPage (input email) -->
    <mxCell id="m1" value="1: input(email)" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_user" target="ll_forgot_page">
      <mxGeometry relative="1" as="geometry"><mxPoint y="110" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 2: User -> ForgotPasswordPage (click submit) -->
    <mxCell id="m2" value="2: click &quot;Kirim Link Reset Password&quot;" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_user" target="ll_forgot_page">
      <mxGeometry relative="1" as="geometry"><mxPoint y="140" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 3: ForgotPasswordPage -> ForgotPasswordRoute -->
    <mxCell id="m3" value="3: POST /api/auth/forgot-password {email}" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_forgot_page" target="ll_forgot_route">
      <mxGeometry relative="1" as="geometry"><mxPoint y="170" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 4: ForgotPasswordRoute -> AuthService -->
    <mxCell id="m4" value="4: requestPasswordReset(email)" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_forgot_route" target="ll_auth_service">
      <mxGeometry relative="1" as="geometry"><mxPoint y="200" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 5: AuthService -> UserEntity -->
    <mxCell id="m5" value="5: findUnique({where: {email}})" style="endArrow=classic;html=1;fontSize=10;edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1" source="ll_auth_service" target="ll_user_entity">
      <mxGeometry relative="1" as="geometry"><mxPoint y="230" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 6: AuthService -> PasswordResetToken (createToken) -->
    <mxCell id="m6" value="6: create({email, token, expires})" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_auth_service" target="ll_reset_token">
      <mxGeometry relative="1" as="geometry"><mxPoint y="260" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 7: AuthService -> MailService (sendEmail) -->
    <mxCell id="m7" value="7: sendPasswordResetEmail(email, token)" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_auth_service" target="ll_mail_service">
      <mxGeometry relative="1" as="geometry"><mxPoint y="290" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 8: MailService -> User (send email) -->
    <mxCell id="m8" value="8: kirim email reset password" style="endArrow=open;dashed=1;html=1;fontSize=10;" edge="1" parent="1" source="ll_mail_service" target="ll_user">
      <mxGeometry relative="1" as="geometry"><mxPoint y="320" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 9: ForgotPasswordRoute -> ForgotPasswordPage (200 OK) -->
    <mxCell id="m9" value="9: Response (200 OK)" style="endArrow=open;dashed=1;html=1;fontSize=10;" edge="1" parent="1" source="ll_forgot_route" target="ll_forgot_page">
      <mxGeometry relative="1" as="geometry"><mxPoint y="350" as="offset"/></mxGeometry>
    </mxCell>

    <!-- MESSAGES FOR EXECUTE RESET PASSWORD -->

    <!-- 10: User -> ResetPasswordPage (open link & input new password) -->
    <mxCell id="m10" value="10: click link email &amp; input(newPassword)" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_user" target="ll_reset_page">
      <mxGeometry relative="1" as="geometry"><mxPoint y="400" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 11: User -> ResetPasswordPage (click submit) -->
    <mxCell id="m11" value="11: click &quot;Reset Password&quot;" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_user" target="ll_reset_page">
      <mxGeometry relative="1" as="geometry"><mxPoint y="430" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 12: ResetPasswordPage -> ResetPasswordRoute -->
    <mxCell id="m12" value="12: POST /api/auth/reset-password {token, newPassword}" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_reset_page" target="ll_reset_route">
      <mxGeometry relative="1" as="geometry"><mxPoint y="460" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 13: ResetPasswordRoute -> AuthService -->
    <mxCell id="m13" value="13: resetPassword(token, newPassword)" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_reset_route" target="ll_auth_service">
      <mxGeometry relative="1" as="geometry"><mxPoint y="490" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 14: AuthService -> PasswordResetToken (findUnique token) -->
    <mxCell id="m14" value="14: findUnique({where: {token}})" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_auth_service" target="ll_reset_token">
      <mxGeometry relative="1" as="geometry"><mxPoint y="520" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 15: AuthService -> UserEntity (update password) -->
    <mxCell id="m15" value="15: update({password: hashedPassword})" style="endArrow=classic;html=1;fontSize=10;edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1" source="ll_auth_service" target="ll_user_entity">
      <mxGeometry relative="1" as="geometry"><mxPoint y="560" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 16: AuthService -> PasswordResetToken (deleteMany email) -->
    <mxCell id="m16" value="16: deleteMany({where: {email}})" style="endArrow=classic;html=1;fontSize=10;" edge="1" parent="1" source="ll_auth_service" target="ll_reset_token">
      <mxGeometry relative="1" as="geometry"><mxPoint y="600" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 17: ResetPasswordRoute -> ResetPasswordPage (200 OK) -->
    <mxCell id="m17" value="17: Response (200 OK)" style="endArrow=open;dashed=1;html=1;fontSize=10;" edge="1" parent="1" source="ll_reset_route" target="ll_reset_page">
      <mxGeometry relative="1" as="geometry"><mxPoint y="640" as="offset"/></mxGeometry>
    </mxCell>

    <!-- 18: ResetPasswordPage -> User (redirect to login) -->
    <mxCell id="m18" value="18: displayMessages: success &amp; redirect(/login)" style="endArrow=open;dashed=1;html=1;fontSize=10;" edge="1" parent="1" source="ll_reset_page" target="ll_user">
      <mxGeometry relative="1" as="geometry"><mxPoint y="670" as="offset"/></mxGeometry>
    </mxCell>

  </root>
</mxGraphModel>
```

#### **B. Kode PlantUML Format**
```plantuml
### 📊 Diagram 4: Class Diagram (Gambar 4.41 — Memuat PasswordResetToken & Method Reset Password)

Berikut adalah kode XML Draw.io yang memperbarui **Gambar 4.41 Class Diagram** pada naskah skripsi Anda (memadukan struktur kelas eksisting dengan kelas baru `PasswordResetToken` dan metode `forgotPassword()`, `resetPassword()` pada kelas `Users`):

#### **A. Kode XML (Draw.io / mxGraph XML Format)**
Salin kode berikut ke Draw.io (`File` $\rightarrow$ `Import From` $\rightarrow$ `Raw XML`):

```xml
<mxGraphModel dx="1400" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="950">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- FriendRequest (Top Left) -->
    <mxCell id="cls_friend_req" value="&lt;b&gt;FriendRequest&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-senderId: varchar(255)&lt;br/&gt;-receiverId: varchar(255)&lt;br/&gt;-status: enum&lt;br/&gt;-message: text&lt;hr/&gt;+store(request): Response&lt;br/&gt;+updateStatus(id, status)" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="160" y="40" width="170" height="150" as="geometry" />
    </mxCell>

    <!-- Message (Top Middle) -->
    <mxCell id="cls_message" value="&lt;b&gt;Message&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-senderId: varchar(255)&lt;br/&gt;-receiverId: varchar(255)&lt;br/&gt;-content: text&lt;br/&gt;-isRead: boolean&lt;hr/&gt;+store(request): Response&lt;br/&gt;+getHistory(friendId): Response" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="410" y="40" width="180" height="140" as="geometry" />
    </mxCell>

    <!-- GlobalMessage (Top Right) -->
    <mxCell id="cls_global_msg" value="&lt;b&gt;GlobalMessage&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-userId: varchar(255)&lt;br/&gt;-content: text&lt;br/&gt;-isDeleted: boolean&lt;hr/&gt;+store(request): Response&lt;br/&gt;+index(): Response" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="660" y="40" width="170" height="130" as="geometry" />
    </mxCell>

    <!-- UserGamePreference (Middle Left) -->
    <mxCell id="cls_pref" value="&lt;b&gt;UserGamePreference&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-userId: varchar(255)&lt;br/&gt;-gameId: varchar(255)&lt;br/&gt;-rankId: varchar(255)&lt;br/&gt;-playTime: json&lt;br/&gt;-isMainGame: boolean&lt;hr/&gt;+savePreference(request)" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="160" y="320" width="170" height="150" as="geometry" />
    </mxCell>

    <!-- Users (Center) -->
    <mxCell id="cls_users" value="&lt;b&gt;Users&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-name: varchar(255)&lt;br/&gt;-email: varchar(255)&lt;br/&gt;-username: varchar(255)&lt;br/&gt;-password: varchar(255)&lt;br/&gt;-role: varchar(50)&lt;br/&gt;-isBanned: boolean&lt;br/&gt;-totalRating: double&lt;br/&gt;-totalMatches: integer&lt;br/&gt;-isOnline: boolean&lt;br/&gt;-lastSeen: timestamp&lt;hr/&gt;+register(request): Response&lt;br/&gt;+login(request): Response&lt;br/&gt;+forgotPassword(request): Response&lt;br/&gt;+resetPassword(request): Response&lt;br/&gt;+updateProfile(request)" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="400" y="270" width="200" height="280" as="geometry" />
    </mxCell>

    <!-- Report (Middle Right) -->
    <mxCell id="cls_report" value="&lt;b&gt;Report&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-reporterId: varchar(255)&lt;br/&gt;-reportedId: varchar(255)&lt;br/&gt;-reason: varchar(255)&lt;br/&gt;-description: text&lt;br/&gt;-status: enum&lt;br/&gt;-handledById: varchar(255)&lt;hr/&gt;+store(request): Response&lt;br/&gt;+updateStatus(id, status)" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="660" y="320" width="170" height="170" as="geometry" />
    </mxCell>

    <!-- PasswordResetToken (FAR RIGHT / NEW CLASS) -->
    <mxCell id="cls_reset_token" value="&lt;b&gt;PasswordResetToken&lt;/b&gt;&lt;hr/&gt;-id_reset_token: varchar(255)&lt;br/&gt;-email: varchar(255)&lt;br/&gt;-token: varchar(255)&lt;br/&gt;-expires: timestamp&lt;br/&gt;-createdAt: timestamp&lt;hr/&gt;+createToken(email): Response&lt;br/&gt;+verifyToken(token): Response&lt;br/&gt;+deleteToken(email): Response" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="900" y="320" width="180" height="150" as="geometry" />
    </mxCell>

    <!-- Game (Bottom Left) -->
    <mxCell id="cls_game" value="&lt;b&gt;Game&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-name: varchar(255)&lt;br/&gt;-slug: varchar(255)&lt;br/&gt;-icon: varchar(255)&lt;br/&gt;-description: text&lt;br/&gt;-maxTeamSize: integer&lt;br/&gt;-isActive: boolean&lt;hr/&gt;+index(): Response&lt;br/&gt;+store(request): Response&lt;br/&gt;+destroy(id): Response" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="160" y="620" width="170" height="170" as="geometry" />
    </mxCell>

    <!-- Review (Bottom Middle) -->
    <mxCell id="cls_review" value="&lt;b&gt;Review&lt;/b&gt;&lt;hr/&gt;-id: varchar(255)&lt;br/&gt;-reviewerId: varchar(255)&lt;br/&gt;-reviewedId: varchar(255)&lt;br/&gt;-gameId: varchar(255)&lt;br/&gt;-rating: integer&lt;br/&gt;-comment: text&lt;hr/&gt;+store(request): Response" style="swipeable=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#000000;align=left;spacingLeft=5;fontSize=10;" vertex="1" parent="1">
      <mxGeometry x="410" y="630" width="180" height="150" as="geometry" />
    </mxCell>

    <!-- Composition & Association Lines -->
    <!-- FriendRequest - Users -->
    <mxCell id="rel_friend_user" value="*" style="endArrow=diamondThin;endFill=1;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_friend_req" target="cls_users" />
    
    <!-- Message - Users -->
    <mxCell id="rel_msg_user" value="1" style="endArrow=diamondThin;endFill=1;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_message" target="cls_users" />
    
    <!-- GlobalMessage - Users -->
    <mxCell id="rel_global_user" value="*" style="endArrow=diamondThin;endFill=1;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_global_msg" target="cls_users" />

    <!-- UserGamePreference - Users -->
    <mxCell id="rel_pref_user" value="*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_pref" target="cls_users" />

    <!-- Report - Users -->
    <mxCell id="rel_report_user" value="1" style="endArrow=diamondThin;endFill=1;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_report" target="cls_users" />

    <!-- PasswordResetToken - Users (NEW RELATIONSHIP) -->
    <mxCell id="rel_reset_user" value="*" style="endArrow=diamondThin;endFill=1;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_reset_token" target="cls_users" />

    <!-- Game - UserGamePreference -->
    <mxCell id="rel_game_pref" value="1" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_game" target="cls_pref" />

    <!-- Review - Users -->
    <mxCell id="rel_review_user" value="*" style="endArrow=none;html=1;strokeColor=#000000;fontSize=10;" edge="1" parent="1" source="cls_review" target="cls_users" />

  </root>
</mxGraphModel>
```

---

### 📊 Diagram 4: Updated Class Diagram (Memuat Class PasswordResetToken)

#### **Kode PlantUML Class Diagram**
```plantuml
@startuml
class User {
  +String id
  +String name
  +String email
  +String password
  +UserRole role
  +Boolean isBanned
  +register()
  +login()
  +updateProfile()
}

class PasswordResetToken {
  +String id
  +String email
  +String token
  +DateTime expires
  +DateTime createdAt
}

class AuthController {
  +register(req)
  +login(req)
  +forgotPassword(req)
  +resetPassword(req)
}

class MailService {
  +sendVerificationEmail(email, token)
  +sendPasswordResetEmail(email, token)
}

User "1" -- "0..*" PasswordResetToken : resetTokens
AuthController ..> User : manages
AuthController ..> PasswordResetToken : manages
AuthController ..> MailService : dispatches
@enduml
```

---

*Seluruh teks dan kode XML di atas dapat langsung disalin ke naskah laporan skripsi dan software pembuat diagram.*
