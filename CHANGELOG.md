# Changelog — ArmorySync

## v1.1.0 (01 Jan 2027)

### UI/UX Mobile & Navigasi
- Redesain antarmuka mobile (`#F5F4F0` warm canvas, `#0F1B2D` Navy, `#EA580C` Tactical Orange) dengan kartu rounded modern, bayangan halus, micro-animation penekanan tombol, serta floating dark pill bottom navigation.
- Penggantian seluruh dropdown standar menjadi bottom-sheet picker pencarian yang nyaman dipilih di HP tanpa teks terpotong.
- Penambahan header personal (foto/inisial profil & sapaan) serta indikator status loading/disabled pada seluruh tombol aksi.

### Kamera Scan QR
- Upgrade plugin `mobile_scanner` ke `v7.5.1` beserta aturan R8/ProGuard penuh untuk ML Kit & CameraX agar tidak gagal di build release.
- Memastikan kamera belakang otomatis aktif, fitur ketuk untuk fokus (`tapToFocus`), tombol putar kamera/senter, serta pesan diagnosis error + tombol ulangi kamera bila kamera terkendala.

### Notifikasi Akun Pimpinan (Latar Belakang & Suara)
- Pemasangan audio peringatan bebas lisensi (CC0 1.0 Public Domain, `armory_alert.wav`) di `res/raw` Android dan channel notifikasi `armory_tx_alert_v2`.
- Penambahan Android native background service (`NotificationMonitorService` tipe `dataSync`) sehingga notifikasi transaksi tetap masuk & berbunyi meski aplikasi diminimize.

### Riwayat Transaksi
- Tata letak kartu riwayat lebih lega dengan gambar senjata di setiap item.
- Pencatatan dan tampilan penanggung jawab 4 tahap lengkap dengan waktu: Petugas Scan Keluar, Nama Pembawa/Peminjam, Nama Pengembali, dan Petugas Scan Kembali.

### Profil & Akun
- Penambahan tab/layar Profil untuk memperbarui foto profil (kamera/galeri), nama lengkap, kontak/No. HP, dan ganti kata sandi.
- Penambahan tampilan versi aplikasi (`v1.1.0`) dan jendela Catatan Rilis di dalam aplikasi.

### Icon, Favicon & Splash Screen
- Penerapan logo perisai ArmorySync sebagai launcher icon, Android adaptive icon (area aman 58% agar tidak terpotong launcher), maskable PWA icon, favicon web, splash screen Navy + logo, serta siluet monokrom ikon notifikasi resmi (`ic_stat_armorysync`).
