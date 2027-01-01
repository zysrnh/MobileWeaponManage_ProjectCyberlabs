# Panduan Deploy ArmorySync ke DirectAdmin (Tanpa Terminal)

## 1. Struktur Folder di Server
Upload folder `backend/` (termasuk `vendor/` dan `public/build/`) ke:
`domains/armorymanagement.cyberlabs.co.id/backend/`

Lalu copy seluruh isi `backend/public/` (aset `build/`, `images/`, `.htaccess`, `favicon.ico`, dll) ke:
`domains/armorymanagement.cyberlabs.co.id/public_html/`

## 2. Konfigurasi `.env` & `index.php`
1. Upload `deploy/.env.production` ke `domains/armorymanagement.cyberlabs.co.id/backend/.env` (rename jadi `.env`).
2. Upload `deploy/public_html_index.php` ke `domains/armorymanagement.cyberlabs.co.id/public_html/index.php` (timpa `index.php` bawaan).
3. Pastikan folder `backend/storage/` dan `backend/bootstrap/cache/` permission-nya `775` / writable.

## 3. Database & Seeder (Pilih Salah Satu Cara)
- **Cara Paling Cepat (phpMyAdmin)**:
  Buka **phpMyAdmin** → pilih database `cyb3r7ab_weapon` → tab **Import** → pilih file `deploy/armorysync_b16.sql` → **Go**.
  *(Sudah berisi tabel, 4 akun role, 14 kategori, 85 senjata, 6.333 unit nomor seri asli B-16, dan 6.333 history masuk — belum ada peminjaman).*

- **Cara Runner Browser (`setup_once.php`)**:
  Upload `deploy/setup_once.php` ke `public_html/setup_once.php`, lalu buka:
  `https://armorymanagement.cyberlabs.co.id/setup_once.php?token=armorysync2027`
  Setelah muncul `SELESAI!`, **hapus `setup_once.php`**.
