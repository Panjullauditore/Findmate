# Dokumentasi API Findmate (RESTful)

Dokumentasi ini mencakup daftar seluruh endpoint API di dalam project Findmate, termasuk parameter request, header, dan format respons JSON.

---

## 📌 Ketentuan Umum & Autentikasi

* **Base URL:** `/api`
* **Autentikasi Session:** Mayoritas endpoint (kecuali registrasi & beberapa GET publik) memerlukan sesi pengguna yang valid. Project ini menggunakan **NextAuth.js** untuk manajemen sesi berbasis cookie/session.
* **Notifikasi Real-time:** Notifikasi real-time, pengiriman direct message, dan chat global menggunakan **Pusher**. Otorisasi channel dilakukan melalui endpoint `/api/pusher/auth`.

---

## 🔑 1. Autentikasi & Otorisasi

### 1.1 Registrasi Pengguna Baru
Mendaftarkan akun pengguna baru ke sistem.

* **URL:** `/api/auth/register`
* **Method:** `POST`
* **Auth Required:** No
* **Request Body:**
  ```json
  {
    "username": "gamer_cool",
    "email": "gamer@example.com",
    "password": "securepassword123"
  }
  ```
* **Response:**
  * **201 Created:**
    ```json
    {
      "message": "User created successfully. Please check your email to verify your account."
    }
    ```
  * **400 Bad Request:** (Field kurang lengkap)
  * **409 Conflict:** (Username atau Email sudah terdaftar)

### 1.2 NextAuth Endpoints
Endpoint bawaan yang otomatis disediakan oleh NextAuth.js untuk mengelola daur hidup autentikasi.

* **Base URL:** `/api/auth`
* **Endpoints:**
  * **`GET /api/auth/session`**: Mengambil session data pengguna saat ini (jika login).
  * **`GET /api/auth/csrf`**: Mengambil token CSRF untuk pengiriman request mutasi auth.
  * **`GET /api/auth/providers`**: Mengambil daftar auth providers yang aktif (Credentials, Google, Discord, dll).
  * **`POST /api/auth/signin/:provider`**: Memulai proses sign-in menggunakan provider tertentu.
  * **`POST /api/auth/signout`**: Melakukan sign-out (menghapus cookie session).

### 1.3 Pusher Channel Authorization
Digunakan untuk mengotorisasi koneksi socket ke private/presence channel pada Pusher.

* **URL:** `/api/pusher/auth`
* **Method:** `POST`
* **Auth Required:** Yes
* **Request Body (Form Data):**
  * `socket_id`: ID socket client Pusher.
  * `channel_name`: Nama channel (contoh: `private-user-123` atau `presence-chat`).
* **Response:**
  * **200 OK:**
    ```json
    {
      "auth": "pusher_key:signature",
      "channel_data": "{\"user_id\":\"user_cuid\",\"user_info\":{\"username\":\"gamer_cool\"}}"
    }
    ```
  * **401 Unauthorized:** Sesi tidak valid.

---

## 👤 2. Pengguna & Profil

### 2.1 Pendaftaran Username Awal (Setup)
Menyiapkan username untuk pertama kalinya setelah login pertama (misal melalui OAuth).

* **URL:** `/api/users/setup`
* **Method:** `POST`
* **Auth Required:** Yes
* **Request Body:**
  ```json
  {
    "username": "new_username"
  }
  ```
* **Response:**
  * **200 OK:**
    ```json
    {
      "success": true,
      "user": {
        "id": "user_id_example",
        "username": "new_username",
        "email": "user@example.com",
        "fullName": "User Full Name",
        "image": "https://avatar-url.com",
        "role": "USER"
      }
    }
    ```

### 2.2 Cari Pemain / Teman (Teammate Matching)
Mencari pengguna lain berdasarkan kecocokan game, rank, role, atau pencarian teks.

* **URL:** `/api/users/find`
* **Method:** `GET`
* **Auth Required:** No (namun session direkomendasikan)
* **Query Parameters:**
  * `gameId` (Wajib) - ID Game.
  * `rankId` (Opsional) - ID Rank.
  * `roleIds[]` (Opsional) - Array ID Role (dapat dikirim berkali-kali).
  * `minRating` (Opsional, Default: `0`) - Rating rata-rata minimal.
  * `search` (Opsional) - Keyword nama atau username.
* **Response:**
  * **200 OK:**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "cl...",
          "username": "teammate_1",
          "fullName": "Teammate One",
          "image": "...",
          "bio": "Apex Legends player",
          "totalRating": 4.5,
          "totalMatches": 24,
          "isOnline": true,
          "lastSeen": "2026-06-07T12:00:00.000Z",
          "friendshipStatus": "PENDING", // PENDING, ACCEPTED, atau null
          "preferences": [
            {
              "game": { "id": "g1", "name": "Apex Legends", "slug": "apex" },
              "rank": { "id": "r1", "name": "Diamond", "tierLevel": 4 },
              "roles": [{ "id": "ro1", "name": "DPS" }],
              "playTime": null,
              "isMainGame": true
            }
          ]
        }
      ]
    }
    ```

### 2.3 Preferensi Game Pengguna (Preferences)
Mengatur game apa saja yang dimainkan, rank, dan role yang disukai.

* **URL:** `/api/users/preferences`
* **Methods:** `GET`, `POST`, `DELETE`
* **Auth Required:** Yes
* **Request & Response:**
  * **`GET`**: Mengambil daftar preferensi game milik sendiri.
    * **Response (200 OK):**
      ```json
      {
        "success": true,
        "data": [
          {
            "id": "pref_id",
            "gameId": "game_id",
            "rankId": "rank_id",
            "isMainGame": true,
            "game": { "id": "game_id", "name": "Dota 2", "slug": "dota2" },
            "rank": { "id": "rank_id", "name": "Ancient" },
            "roles": [
              { "role": { "id": "role_id", "name": "Support" } }
            ]
          }
        ]
      }
      ```
  * **`POST`**: Menambah/memperbarui preferensi game.
    * **Request Body:**
      ```json
      {
        "gameId": "game_id",
        "rankId": "rank_id",
        "roleIds": ["role_id_1", "role_id_2"],
        "isMainGame": true
      }
      ```
    * **Response (200 OK):** `{ "success": true, "data": { ...preference } }`
  * **`DELETE`**: Menghapus preferensi game tertentu.
    * **Request Body:** `{ "gameId": "game_id" }`
    * **Response (200 OK):** `{ "success": true }`

### 2.4 Mengambil & Mengubah Profil Pribadi (Profile)
Mengatur profil akun sendiri.

* **URL:** `/api/users/profile`
* **Methods:** `GET`, `POST`, `DELETE`
* **Auth Required:** Yes
* **Request & Response:**
  * **`GET`**: Mengambil detail profil sendiri.
    * **Response (200 OK):**
      ```json
      {
        "success": true,
        "data": {
          "bio": "Casual gamer",
          "image": "https://...",
          "username": "gamer_1",
          "fullName": "Gamer One",
          "lastUsernameChangeAt": "2026-06-01T00:00:00.000Z"
        }
      }
      ```
  * **`POST`**: Mengubah bio, foto profil, atau username (Ubah username dibatasi sekali setiap 14 hari).
    * **Request Body:**
      ```json
      {
        "bio": "New bio here",
        "image": "new_image_url",
        "username": "new_username"
      }
      ```
    * **Response (200 OK):** `{ "success": true, "message": "Profile updated successfully" }`
  * **`DELETE`**: Menghapus akun secara permanen.
    * **Response (200 OK):** `{ "success": true, "message": "Account deleted successfully" }`

### 2.5 Mengambil Profil Publik Pengguna Lain
Melihat detail profil publik milik pengguna lain.

* **URL:** `/api/users/[id]/public-profile`
* **Method:** `GET`
* **Auth Required:** No
* **Response:**
  * **200 OK:**
    ```json
    {
      "success": true,
      "data": {
        "id": "user_id",
        "username": "some_gamer",
        "image": "...",
        "role": "USER",
        "bio": "Hello world",
        "totalRating": 4.8,
        "totalMatches": 42,
        "friendshipStatus": "ACCEPTED", // PENDING, ACCEPTED, atau null
        "preferences": [
          {
            "id": "pref_id",
            "rank": { "id": "r1", "name": "Gold" },
            "roles": [{ "role": { "id": "ro1", "name": "Roamer" } }]
          }
        ]
      }
    }
    ```
  * **404 Not Found:** Pengguna tidak ditemukan.
  
### 2.6 Rekomendasi Pemain (Teammate Recommendations)
Mengambil daftar rekomendasi pemain mabar berdasarkan preferensi game milik pengguna saat ini. 

* **URL:** `/api/users/recommendations`
* **Method:** `GET`
* **Auth Required:** No (jika guest, mengembalikan pemain terpopuler berdasarkan rating rata-rata)
* **Response:**
  * **200 OK (Logged-in dengan preferensi game):**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "user_id",
          "username": "gamer_expert",
          "image": "...",
          "bio": "Apex Legends professional",
          "totalRating": 5.0,
          "totalMatches": 12,
          "preferences": [
            {
              "game": { "id": "g1", "name": "Apex Legends" },
              "rank": { "id": "r1", "name": "Diamond" }
            }
          ]
        }
      ],
      "type": "recommended",
      "mainGame": "game_cuid_here"
    }
    ```
  * **200 OK (Guest atau Logged-in tanpa preferensi game):**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "user_id",
          "username": "popular_gamer",
          "image": "...",
          "bio": "Popular player",
          "totalRating": 4.9,
          "totalMatches": 35,
          "preferences": [
            {
              "game": { "id": "g1", "name": "Valorant" },
              "rank": { "id": "r2", "name": "Ascendant" }
            }
          ]
        }
      ],
      "type": "popular"
    }
    ```

---

## 💬 3. Direct Message (Chat) & Global Chat

### 3.1 Kirim / Ambil Direct Message (DM)
Mengirim dan mengambil pesan antar dua pengguna.

* **URL:** `/api/chat`
* **Methods:** `GET`, `POST`
* **Auth Required:** Yes
* **Ketentuan Keamanan / Pertemanan:**
  > ⚠️ **Penting:** Endpoint ini memverifikasi hubungan pertemanan di database. Pengguna biasa hanya dapat mengirim (`POST`) dan melihat (`GET`) pesan jika status pertemanan mereka adalah `ACCEPTED` (atau jika salah satunya berstatus `ADMIN` untuk chat bantuan support). Jika belum berteman, API mengembalikan kode status **`403 Forbidden`**.
* **Request & Response:**
  * **`GET`**: Mengambil 100 riwayat percakapan terakhir.
    * **Query Parameter:** `peerId` (ID Pengguna tujuan) - Wajib.
    * **Response (200 OK):**
      ```json
      {
        "success": true,
        "data": [
          {
            "id": "msg_id",
            "senderId": "user_1",
            "receiverId": "user_2",
            "content": "Hi, mabar yuk?",
            "isRead": true,
            "isDeleted": false,
            "createdAt": "2026-06-07T12:00:00.000Z"
          }
        ]
      }
      ```
  * **`POST`**: Mengirim pesan chat langsung.
    * **Request Body:**
      ```json
      {
        "receiverId": "target_user_id",
        "content": "Ayo, gasken!"
      }
      ```
    * **Response (200 OK):** `{ "success": true, "data": { ...message } }`

### 3.2 Hapus Direct Message (Unsend)
Menghapus pesan (soft delete) yang hanya diperbolehkan kurang dari 3 menit sejak pengiriman.

* **URL:** `/api/chat/[id]`
* **Method:** `DELETE`
* **Auth Required:** Yes
* **Response:**
  * **200 OK:**
    ```json
    {
      "success": true,
      "data": {
        "id": "msg_id",
        "isDeleted": true,
        "content": "🚫 This message was deleted"
      }
    }
    ```
  * **400 Bad Request:** Melewati batas waktu 3 menit.
  * **403 Forbidden:** Berusaha menghapus pesan milik orang lain.

### 3.3 Global Chat Room
Percakapan global yang dapat dibaca semua orang di platform.

* **URL:** `/api/global-chat`
* **Methods:** `GET`, `POST`
* **Auth Required:** `GET` (No) / `POST` (Yes)
* **Request & Response:**
  * **`GET`**: Mengambil 100 pesan obrolan global terbaru.
    * **Response (200 OK):**
      ```json
      {
        "success": true,
        "data": [
          {
            "id": "gmsg_id",
            "userId": "user_id",
            "content": "Mabar Mobile Legends rank Mythic yuk?",
            "isDeleted": false,
            "createdAt": "2026-06-07T12:10:00.000Z",
            "user": {
              "id": "user_id",
              "username": "ml_player",
              "image": "...",
              "role": "USER"
            }
          }
        ]
      }
      ```
  * **`POST`**: Mengirim pesan ke obrolan global.
    * **Request Body:** `{ "content": "Halo semua!" }`
    * **Response (200 OK):** `{ "success": true, "data": { ...globalMessage } }`

### 3.4 Hapus Pesan Global Chat (Unsend)
Menghapus pesan global chat (soft delete).

* **URL:** `/api/global-chat/[id]`
* **Method:** `DELETE`
* **Auth Required:** Yes
* **Response:**
  * **200 OK:** `{ "success": true, "data": { ...updatedGlobalMessage } }` (Konten diubah menjadi pesan terhapus)
  * **400 Bad Request / 403 Forbidden:** Sesuai aturan kepemilikan dan batasan waktu 3 menit (kecuali Admin yang bisa menghapus kapan saja).

---

## 👥 4. Pertemanan (Friendship)

### 4.1 Kirim Permintaan Pertemanan
Mengirim request pertemanan ke pengguna lain.

* **URL:** `/api/friend`
* **Method:** `POST`
* **Auth Required:** Yes
* **Request Body:** `{ "receiverId": "target_user_id" }`
* **Response (200 OK):** `{ "success": true, "data": { ...friendRequest } }`

### 4.2 Terima atau Tolak Permintaan Pertemanan
Merubah status permintaan pertemanan yang masuk.

* **URL:** `/api/friend/action`
* **Method:** `POST`
* **Auth Required:** Yes
* **Request Body:**
  ```json
  {
    "requestId": "request_cuid",
    "action": "ACCEPTED" // ATAU "REJECTED"
  }
  ```
* **Response (200 OK):** `{ "success": true, "data": { ...updatedRequest } }`

### 4.3 Ambil Daftar Permintaan Pertemanan Masuk
Mengambil semua permintaan pertemanan berstatus pending.

* **URL:** `/api/friend/requests`
* **Method:** `GET`
* **Auth Required:** Yes
* **Response (200 OK):** `{ "success": true, "data": [ ...pendingRequests ] }`

### 4.4 Ambil Daftar Semua Teman
Mengambil seluruh daftar teman yang sudah disetujui (ACCEPTED).

* **URL:** `/api/friends`
* **Method:** `GET`
* **Auth Required:** Yes
* **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "friend_user_id",
        "username": "friend_username",
        "image": "friend_image_url",
        "isOnline": true,
        "role": "USER"
      }
    ]
  }
  ```

---

## 🎮 5. Informasi Game Publik

### 5.1 Ambil Daftar Game Aktif
Mengambil list game publik beserta role & rank-nya untuk ditampilkan pada filter pencarian atau menu setup preferensi.

* **URL:** `/api/games`
* **Method:** `GET`
* **Auth Required:** No
* **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "game_id",
        "name": "Mobile Legends",
        "slug": "mobile-legends",
        "maxTeamSize": 5,
        "roles": [
          { "id": "role_id", "name": "Gold Laner" }
        ],
        "ranks": [
          { "id": "rank_id", "name": "Mythic", "tierLevel": 6 }
        ]
      }
    ]
  }
  ```

---

## 📝 6. Ulasan & Laporan Pengguna (Reviews & Reports)

### 6.1 Berikan Ulasan (Review)
Menulis ulasan dan rating (1-5 bintang) untuk pengguna lain setelah selesai bermain bersama.

* **URL:** `/api/reviews`
* **Methods:** `GET`, `POST`
* **Auth Required:** Yes
* **Request & Response:**
  * **`GET`**: Mengambil seluruh ulasan yang pernah diterima oleh pengguna sendiri.
    * **Response (200 OK):** `{ "success": true, "data": [ ...reviews ] }`
  * **`POST`**: Menulis ulasan baru untuk pengguna lain (hanya diperbolehkan sekali per pasangan user per game).
    * **Request Body:**
      ```json
      {
        "reviewedId": "user_id_reviewed",
        "gameId": "game_id",
        "rating": 5,
        "comment": "Rekomendasi roamer, ga pelit skill!"
      }
      ```
    * **Response (200 OK):** `{ "success": true, "data": { ...review } }`

### 6.2 Laporkan Pengguna (Report)
Melaporkan tindakan toksik atau kecurangan pengguna lain ke Administrator.

* **URL:** `/api/reports`
* **Method:** `POST`
* **Auth Required:** Yes
* **Request Body:**
  ```json
  {
    "reportedId": "target_user_id",
    "reason": "Toxic behavior / Chat kasar",
    "description": "Dia berkata kasar di global chat terus-menerus."
  }
  ```
* **Response (200 OK):** `{ "success": true, "data": { ...report } }`

---

## 📸 7. Pengunggahan File (UploadThing)

Project ini menggunakan library **UploadThing** untuk penanganan file upload secara aman di cloud storage.

* **Base URL:** `/api/uploadthing`
* **Auth Required:** Yes (Melalui validasi session NextAuth di middleware)
* **File Routes yang Disediakan:**
  1. **`profileImage`**
     * **Deskripsi:** Pengunggahan gambar profil/avatar pengguna.
     * **Batasan Ukuran File:** Maksimal 4 MB.
     * **Batasan Jumlah File:** Maksimal 1 file per unggahan.
     * **Tipe File:** Image (`image`).
  2. **`chatImage`**
     * **Deskripsi:** Pengunggahan gambar untuk dikirimkan melalui chat pribadi.
     * **Batasan Ukuran File:** Maksimal 8 MB.
     * **Batasan Jumlah File:** Maksimal 5 file sekaligus per unggahan.
     * **Tipe File:** Image (`image`).

---

## 🛠️ 8. Administrator Panel (Admin Only)

*Seluruh endpoint di bawah ini memerlukan session pengguna dengan peran **`ADMIN`** (`role === "ADMIN"`). Apabila bukan admin, API mengembalikan kode status **`403 Forbidden`**.*

### 8.1 Kelola Game (Admin Games)
Mengelola list game di platform.

* **URL:** `/api/admin/games`
* **Methods:** `GET`, `POST`, `PATCH`, `DELETE`
* **Request & Response:**
  * **`GET`**: Mengambil daftar game beserta role, rank, dan jumlah preferensi player.
  * **`POST`**: Menambahkan game baru.
    * **Request Body:**
      ```json
      {
        "name": "Valorant",
        "slug": "valorant",
        "maxTeamSize": 5,
        "roles": ["Duelist", "Sentinel", "Initiator", "Controller"],
        "ranks": ["Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ascendant", "Immortal", "Radiant"]
      }
      ```
  * **`PATCH`**: Memperbarui game (nama, status aktif, role, rank).
    * **Request Body:** `{ "id": "game_id", "isActive": false }`
  * **`DELETE`**: Menghapus game secara permanen (menghapus relasi cascade).
    * **Request Body:** `{ "id": "game_id" }`

### 8.2 Kelola Pesan Global Chat (Global Chat Moderation)

#### 8.2.1 Ambil Riwayat Pesan Global dengan Filter
Mengambil riwayat pesan global chat untuk keperluan moderasi, mendukung pencarian kata kunci dan nama pengirim.

* **URL:** `/api/admin/global-chat`
* **Method:** `GET`
* **Query Parameters:**
  * `search` (Opsional) - Kata kunci pesan yang ingin dicari.
  * `sender` (Opsional) - Username dari pengirim pesan.
* **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "global_message_id",
        "content": "Toxic words here",
        "createdAt": "2026-06-15T12:00:00.000Z",
        "user": {
          "id": "user_id",
          "username": "spammer_user",
          "image": "..."
        }
      }
    ]
  }
  ```

#### 8.2.2 Hapus Permanen Pesan Global (Hard Delete)
Menghapus riwayat chat global secara fisik dari database.

* **URL:** `/api/admin/global-chat`
* **Method:** `DELETE`
* **Request Body:** `{ "messageId": "msg_id" }`
* **Response (200 OK):** `{ "success": true }`

### 8.3 Kelola Laporan Pengguna (Admin Reports)
* **`GET /api/admin/reports`**: Mengambil seluruh laporan masuk. Mendukung parameter query:
  * `status` (Opsional) - Filter berdasarkan status laporan: `PENDING`, `RESOLVED`, `DISMISSED`.
  * `search` (Opsional) - Filter berdasarkan kata kunci deskripsi alasan mabar/pengirim/terlapor.
* **`GET /api/admin/reports/count`**: Mengambil jumlah laporan baru berstatus `PENDING`.
* **`PATCH /api/admin/reports`**: Mengambil tindakan terhadap laporan.
  * **Request Body:**
    ```json
    {
      "id": "report_id",
      "action": "BAN" // ATAU "DISMISS"
    }
    ```
  * **Response (200 OK):** `{ "success": true }`

### 8.4 Mengambil Statistik Dashboard Admin
Mengambil data ringkasan admin panel beserta log aktivitas admin terbaru.

* **URL:** `/api/admin/stats`
* **Method:** `GET`
* **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "stats": {
        "totalUsers": 150,
        "bannedUsers": 3,
        "totalGames": 8,
        "pendingReports": 2,
        "totalReviews": 42,
        "totalGlobalMessages": 2100
      },
      "logs": [
        {
          "id": "log_id",
          "action": "BAN_USER",
          "targetType": "User",
          "targetId": "target_id",
          "createdAt": "...",
          "admin": { "username": "admin_name" }
        }
      ]
    }
  }
  ```

### 8.5 Manajemen Pengguna (Admin Users)
Mengelola status pemblokiran dan penghapusan pengguna di sistem.

* **URL:** `/api/admin/users`
* **Methods:** `GET`, `PATCH`, `DELETE`
* **Request & Response:**
  * **`GET`**: Mengambil semua daftar pengguna reguler.
  * **`PATCH`**: Memblokir/membatalkan blokir pengguna.
    * **Request Body:** `{ "userId": "user_id", "isBanned": true }`
  * **`DELETE`**: Menghapus akun pengguna secara paksa.
    * **Request Body:** `{ "userId": "user_id" }` (Admin tidak dapat menghapus dirinya sendiri atau admin lain).

### 8.6 Live Chat Support (Admin Inbox)
Mengelola obrolan bantuan masuk dari para pengguna reguler.

* **Endpoints:**
  1. **`GET /api/admin/inbox/users`**
     * **Deskripsi:** Mengambil semua pengguna unik yang telah memulai chat obrolan bantuan dengan admin.
     * **Response (200 OK):**
       ```json
       {
         "success": true,
         "data": [
           {
             "id": "user_id_1",
             "username": "gamer_help_needed",
             "image": "...",
             "isOnline": true,
             "role": "USER"
           }
         ]
       }
       ```
  2. **`GET /api/admin/inbox/count`**
     * **Deskripsi:** Mengambil jumlah pesan bantuan baru yang belum dibaca (`isRead: false`) oleh admin.
     * **Response (200 OK):**
       ```json
       {
         "success": true,
         "data": 3
       }
       ```
  3. **`POST /api/admin/inbox/read`**
     * **Deskripsi:** Menandai seluruh pesan bantuan dari pengguna tertentu sebagai telah dibaca (`isRead: true`).
     * **Request Body:**
       ```json
       {
         "senderId": "user_id_1"
       }
       ```
     * **Response (200 OK):**
       ```json
       {
         "success": true
       }
       ```
