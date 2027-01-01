# Breakdown Fitur & Spesifikasi API — Aplikasi Mobile ArmorySync

Dokumen ini menjabarkan detail layar, alur pengguna, validasi, mekanisme notifikasi bersuara, serta rancangan REST API untuk aplikasi mobile **ArmorySync** yang terhubung langsung ke database produksi (`https://armorymanagement.cyberlabs.co.id`).

---

## 1. Pembagian Role & Akses Mobile

Aplikasi mobile digunakan oleh **2 role utama** (ditambah `super_admin` jika ikut memantau lewat HP), sedangkan `admin` (Admin Gudang) tetap fokus di Website Admin.

| Role (`users.role`) | Akun Default | Hak Akses di Mobile |
| :--- | :--- | :--- |
| **`petugas`** (Petugas Scan) | `petugas@weapon.local` | Cek stok, Scan QR **Barang Keluar (Check-out)**, Scan QR **Barang Masuk (Check-in)**, lihat riwayat transaksi miliknya/hari ini. |
| **`petinggi`** (Pimpinan) | `petinggi@weapon.local` | **Read-only**: Pantau ringkasan stok, lihat stok per kategori & jenis senjata, lihat riwayat transaksi, dan terima **notifikasi bersuara real-time** setiap transaksi berhasil. |
| **`super_admin`** | `superadmin@weapon.local` | Opsional di mobile: Dapat memantau stok & menerima notifikasi seperti Pimpinan. |

> **Catatan Keamanan:** Jika akun ber-role `admin` mencoba login ke aplikasi mobile (atau mencoba mengakses endpoint khusus scan jika tidak diizinkan), API mengembalikan status `403 Forbidden` dengan pesan yang jelas.

---

## 2. Breakdown Layar & Alur Fitur Mobile

### A. Modul Bersama (Auth & Profil)
1. **Splash & Auto-Login**
   - Cek token Sanctum tersimpan di secure storage perangkat.
   - Jika valid -> `GET /api/me` -> arahkan ke Home sesuai role (`PetugasHome` atau `PimpinanHome`).
   - Jika expired/belum login -> arahkan ke layar **Login**.
2. **Layar Login (`/login`)**
   - Input `email` & `password` (toggle lihat sandi).
   - Kirim `POST /api/auth/login` beserta `device_name` & `fcm_token` (jika ada).
   - Simpan token, lalu daftarkan token notifikasi perangkat (`POST /api/device-tokens`) jika role `petinggi` / `super_admin`.
3. **Layar Profil & Pengaturan**
   - Info nama, email, role.
   - Khusus Pimpinan: Toggle aktif/nonaktif suara notifikasi & tombol **Tes Suara Notifikasi**.
   - Tombol **Keluar (Logout)** -> `POST /api/auth/logout` (hapus token & unregister FCM token).

---

### B. Alur Aplikasi Petugas (`role: petugas`)

#### 1. Beranda Petugas (Home)
- Ringkasan cepat hari ini: Total Unit Tersedia, Sedang Keluar, Transaksi Hari Ini.
- **2 Tombol Utama Besar (CTA):**
  - **SCAN BARANG KELUAR (Check-Out)** -> buka Scanner dalam mode `keluar`.
  - **SCAN BARANG MASUK (Check-In)** -> buka Scanner dalam mode `masuk`.
- Daftar ringkas transaksi terbaru hari ini + akses ke tab **Cek Stok**.

#### 2. Layar Scanner QR & Input Manual
- Kamera aktif memindai QR Code pada stiker unit senjata (isi QR = `weapon_units.code`, contoh: `BH.EA 017771`).
- Tersedia tombol **Flashlight/Senter** (untuk kondisi gudang redup) dan opsi **Ketik Kode Manual** jika stiker QR rusak/tergores.
- Setelah QR terbaca:
  - Panggil `GET /api/units/lookup?code={kode}&mode={checkout|checkin}`.
  - Jika kode tidak ditemukan di database -> tampilkan alert error: *"Kode unit tidak terdaftar di inventaris."*
  - Jika mode `checkout` tetapi status unit sudah `keluar` -> tolak dengan pesan: *"Unit ini sedang berstatus KELUAR (sudah dipinjam)."*
  - Jika mode `checkin` tetapi status unit sudah `tersedia` -> tolak dengan pesan: *"Unit ini sudah berstatus TERSEDIA di gudang."*

#### 3. Layar Konfirmasi Transaksi
Menampilkan detail unit hasil lookup agar petugas memverifikasi kecocokan fisik senjata sebelum menyimpan:
- Foto senjata, Nama Senjata (misal `Pistol G-2 Combat`), Kategori, Kode Unit (`BH.EA 017771`), Status Saat Ini.
- **Jika Mode Check-Out (Barang Keluar):**
  - Input **Nama Peminjam** (wajib)
  - Input **Satuan / Unit Peminjam** (wajib/opsional sesuai SOP)
  - Input **Keterangan / Keperluan** (opsional, misal: *Latihan Menembak*)
- **Jika Mode Check-In (Barang Masuk/Kembali):**
  - Tampilkan info peminjam sebelumnya (dari riwayat `pinjam`/`keluar` terakhir).
  - Input **Catatan Kondisi / Pengembalian** (opsional, misal: *Lengkap & Baik*).
- **Tombol Konfirmasi Simpan:**
  - Aplikasi meng-generate `idempotency_key` (UUID v4) sebelum mengirim request.
  - Kirim `POST /api/transactions/checkout` atau `POST /api/transactions/checkin`.
  - Jika koneksi terputus di tengah jalan dan petugas menekan **Coba Lagi** dengan `idempotency_key` yang sama, server **tidak membuat catatan ganda**.
- **Layar Sukses Transaksi:**
  - Hanya tampil setelah server mengembalikan `200/201` sukses.
  - Menampilkan kode unit, arah transaksi, jam tercatat, dan tombol kembali ke Home / Scan Lagi.

#### 4. Layar Cek Stok (Read-Only untuk Petugas)
- Daftar kategori & pencarian senjata (`GET /api/weapons`), menampilkan total unit, tersedia, dan sedang keluar.

---

### C. Alur Aplikasi Pimpinan (`role: petinggi` / `super_admin`)

#### 1. Beranda Monitoring Pimpinan
- Kartu ringkasan real-time:
  - Total Unit Terdaftar (`6.333`)
  - Unit Tersedia
  - Unit Sedang Keluar / Dipinjam
  - Transaksi Hari Ini
- Grafik/bar ringkas per kategori + daftar **5 Aktivitas Terbaru**.

#### 2. Layar Pantau Stok (Kategori & Jenis Senjata)
- Tab/Filter **Per Kategori** (14 kategori) dan **Cari Nama/Kode Senjata**.
- Klik jenis senjata -> lihat daftar unit beserta statusnya (`Tersedia` / `Keluar`, dan nama peminjam jika sedang keluar).

#### 3. Layar Riwayat & Log Notifikasi
- Daftar seluruh pergerakan senjata (`Masuk`, `Keluar`, `Pinjam`, `Kembali`) dengan filter tanggal & tipe transaksi.
- Menampilkan foto senjata, nama senjata, kode unit, nama peminjam, petugas yang memproses, dan waktu (`dd/mm/yyyy HH:mm WIB`).

#### 4. Mekanisme Notifikasi Bersuara Real-Time
- Setiap kali endpoint `checkout` atau `checkin` berhasil menyimpan transaksi di server, Laravel mengirim **Push Notification via Firebase Cloud Messaging (FCM)** ke semua `device_tokens` milik user dengan role `petinggi` (dan `super_admin`).
- **Format Pesan Notifikasi (sesuai PRD):**
  - Title: `ArmorySync • Barang Keluar` atau `ArmorySync • Barang Kembali`
  - Body: `Barang kembali | Pistol G-2 Combat | BH.EA 017771 | 14.25 WIB`
- **Konfigurasi Suara di Android:**
  - Gunakan Android Notification Channel khusus (misal `armory_tx_channel`) dengan `Importance: HIGH` dan file audio custom (misal `res/raw/alert_tx.mp3` atau default alarm/chime sistem) agar selalu berbunyi saat layar terkunci maupun app di background.

---

## 3. Rancangan REST API Backend (`backend/routes/api.php`)

Semua endpoint (kecuali `/api/auth/login`) wajib menggunakan header:
`Authorization: Bearer <sanctum_token>` dan `Accept: application/json`.

| Method | Endpoint | Role | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Login email & password, kembalikan Sanctum token + data user |
| `POST` | `/api/auth/logout` | Auth | Cabut token aktif & hapus FCM token perangkat |
| `GET` | `/api/me` | Auth | Ambil profil user yang sedang login |
| `POST` | `/api/device-tokens` | Auth | Simpan/update `fcm_token` + `platform` (`android`/`ios`) |
| `GET` | `/api/dashboard` | Auth | Statistik total unit, tersedia, keluar, transaksi hari ini, top kategori |
| `GET` | `/api/categories` | Auth | Daftar 14 kategori + jumlah jenis & unit |
| `GET` | `/api/weapons` | Auth | Daftar senjata (support `?search=`, `?category_id=`, pagination) |
| `GET` | `/api/weapons/{id}` | Auth | Detail senjata + daftar unit & statusnya |
| `GET` | `/api/units/lookup` | `petugas` | Cek QR unit (`?code=...&mode=checkout\|checkin`) sebelum konfirmasi |
| `POST` | `/api/transactions/checkout` | `petugas` | Catat barang keluar (`unit_code`, `borrower_name`, `borrower_unit`, `notes`, `idempotency_key`) |
| `POST` | `/api/transactions/checkin` | `petugas` | Catat barang masuk/kembali (`unit_code`, `notes`, `idempotency_key`) |
| `GET` | `/api/histories` | Auth | Daftar riwayat transaksi (filter `?type=`, `?date=`, `?search=`, pagination) |

### Contoh Response Error Validasi Scan (`422 Unprocessable Entity`)
```json
{
  "success": false,
  "error_code": "UNIT_ALREADY_OUT",
  "message": "Unit BH.EA 017771 sedang berstatus KELUAR dan tidak dapat di-checkout lagi."
}
```

---

## 4. Checklist Persiapan Teknis Sebelum Coding Mobile

1. **Install & Konfigurasi Laravel Sanctum** di `backend/` (untuk token auth API).
2. **Buat Migration Tambahan:**
   - Tabel `device_tokens` (`id`, `user_id`, `fcm_token`, `platform`, `last_used_at`, timestamps).
   - Kolom `idempotency_key` (nullable, unique) pada tabel `weapon_histories` untuk mencegah transaksi ganda saat koneksi terputus.
3. **Siapkan Firebase Project (FCM):**
   - Ambil `service-account.json` (untuk Laravel backend mengirim push notif) dan `google-services.json` (untuk aplikasi Android).
4. **Skenario Uji Wajib (Sesuai PRD):**
   - Scan unit valid keluar -> status berubah `keluar`, stok tersedia berkurang 1, Pimpinan terima notif bersuara.
   - Scan unit valid masuk -> status berubah `tersedia`, stok tersedia bertambah 1, Pimpinan terima notif bersuara.
   - Scan kode asing / double check-out / double check-in -> ditolak dengan pesan jelas, stok & notif tidak berubah.
   - Simulasi koneksi putus lalu retry dengan `idempotency_key` sama -> tidak terjadi double record.
   - Cek hak akses: Petugas bisa scan; Pimpinan hanya read-only + terima notif.
