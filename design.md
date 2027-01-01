# ArmorySync — Design Direction

Dokumen ini menjadi acuan visual untuk project **TNI Weapon Stock Management / ArmorySync**. Referensi visual yang dipakai adalah dua screenshot landing page bergaya editorial-militer: layout asimetris, foto senjata sebagai hero, tipografi condensed uppercase, serta aksen oranye yang tegas.

## 1. Jawaban singkat: font referensi

Font pada screenshot tidak dapat diidentifikasi secara absolut dari gambar raster. Identifikasi terdekat:

- **Headline / display:** `Barlow Condensed`, weight 700–800, uppercase. Ini paling dekat dengan headline oranye “KRISS VECTOR…” dan “NO CONTENT…”. Alternatif: `Oswald` atau `Roboto Condensed`.
- **Body / UI:** `Barlow`, weight 400–600. Alternatif yang sudah ada di project: `Plus Jakarta Sans`.
- **Logo “MDEX”:** kemungkinan besar custom wordmark atau lettering yang dimodifikasi; jangan dianggap sebagai font UI.

### Keputusan untuk ArmorySync

Gunakan `Barlow Condensed` hanya untuk elemen display, angka besar, label section, dan heading yang ingin terasa editorial. Gunakan `Plus Jakarta Sans` untuk navigasi, tabel, form, status, dan data operasional agar tetap mudah dibaca.

```css
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

:root {
  --font-display: 'Barlow Condensed', sans-serif;
  --font-body: 'Plus Jakarta Sans', sans-serif;
}
```

## 2. Design concept

**Operational armory, presented like a modern defense editorial.**

Visual harus terasa presisi, berani, dan siap operasional—bukan seperti toko online biasa dan bukan pula dashboard gelap penuh efek sci-fi.

Keywords: `military editorial`, `technical precision`, `high contrast`, `industrial`, `disciplined`, `trustworthy`.

### Yang diadopsi dari referensi

- Headline besar, condensed, uppercase.
- Aksen oranye sebagai sinyal aksi dan perhatian.
- Komposisi asimetris dengan garis diagonal atau blok geometris.
- Foto senjata dengan background bersih dan kontras tinggi.
- Label kecil ber-letter-spacing lebar untuk metadata.
- Banyak ruang putih agar objek dan data menjadi fokus.

### Yang tidak diadopsi

- Jangan memakai teks dekoratif sebagai pengganti informasi penting.
- Jangan menggunakan orange untuk semua elemen; orange hanya untuk CTA, highlight, dan status tertentu.
- Jangan membuat dashboard seperti landing page penuh hero image. Operasional harus tetap memprioritaskan tabel, filter, status, dan scan QR.
- Hindari gradient berat, glow, 3D card, dan animasi berlebihan.

## 3. Color system

| Token | Hex | Penggunaan |
|---|---|---|
| `ink` | `#11161B` | teks utama, judul gelap, ikon |
| `navy` | `#0C2435` | header aplikasi dan area navigasi |
| `navy-700` | `#264B5D` | active nav, focus ring, elemen sekunder |
| `orange` | `#F47C00` | CTA utama, accent bar, highlight, status perhatian |
| `orange-dark` | `#C85F00` | hover/pressed orange |
| `paper` | `#F7F7F3` | background editorial / empty state |
| `canvas` | `#EEF2F5` | background dashboard saat ini |
| `surface` | `#FFFFFF` | card, table, modal |
| `line` | `#D8E0E5` | border dan divider |
| `muted` | `#557083` | helper text dan metadata |
| `success` | `#2F7D4A` | stok aman / transaksi berhasil |
| `warning` | `#B7791F` | stok rendah / perlu perhatian |
| `danger` | `#B42318` | stok kritis / error / destructive |

### Rasio pemakaian

- 70% neutral: `paper`, `canvas`, `surface`, `ink`.
- 20% navy: shell, header, navigation, primary text support.
- 10% orange: CTA dan signal visual.

Orange dengan teks putih hanya dipakai jika kontras teruji. Untuk label kecil di atas orange, gunakan teks `ink` atau putih sesuai hasil contrast check.

## 4. Typography scale

| Style | Font | Weight | Size | Tracking | Use |
|---|---|---:|---:|---:|---|
| Display XL | Barlow Condensed | 800 | 56–72px | -0.02em | hero / landing heading |
| Display | Barlow Condensed | 700 | 40–52px | -0.01em | page heading, feature number |
| Section | Barlow Condensed | 700 | 28–36px | 0 | section heading |
| UI heading | Plus Jakarta Sans | 700 | 20–24px | -0.02em | card/table heading |
| Body | Plus Jakarta Sans | 400–500 | 14–16px | 0 | descriptions and forms |
| Label | Plus Jakarta Sans | 700 | 11–12px | 0.12em | metadata, status, eyebrow |
| Mono data | ui-monospace | 500–600 | 12–14px | 0.02em | weapon code, QR, serial number |

Display text boleh uppercase. Body, table, form, dan status harus mengikuti sentence case agar scanning lebih cepat.

## 5. Layout principles

- **Grid:** 12-column desktop grid, 4-column mobile grid.
- **Container:** `max-width: 1280px`; horizontal padding `20px` mobile, `32px` tablet/desktop.
- **Spacing base:** 4px; gunakan kelipatan 4 atau 8.
- **Card radius:** 16px untuk dashboard; 0–4px hanya untuk elemen editorial atau banner.
- **Border:** 1px solid `line`; gunakan border lebih sering daripada shadow.
- **Shadow:** hanya untuk dropdown, modal, dan card yang benar-benar mengambang.
- **Image ratio:** hero product image 16:9 atau 4:3; thumbnail weapon 4:3; selalu reserve aspect ratio.
- **Responsive:** mulai dari mobile; breakpoint utama 640, 768, 1024, dan 1280px.

### Editorial accent pattern

Untuk hero, empty state, dan cover section boleh memakai:

1. background `paper`;
2. blok orange diagonal atau horizontal;
3. foto senjata cutout / product image;
4. headline condensed di atas layer yang kontras;
5. grid crosshair sangat halus sebagai dekorasi opsional.

Dekorasi tidak boleh berada di atas tabel, form input, atau teks status.

## 6. Application shell

Struktur utama yang disarankan:

```text
App shell
├── Header navy
│   ├── ArmorySync mark
│   ├── Primary navigation
│   ├── Notification
│   └── User / logout
├── Page heading
│   ├── Eyebrow / breadcrumb
│   ├── Condensed page title
│   └── Primary action
└── Content canvas
    ├── KPI / status strip
    ├── Filters and search
    ├── Main table or cards
    └── Secondary activity / history
```

Implementasi saat ini sudah punya fondasi yang tepat: navy header, max-width 1280px, pill navigation, responsive mobile menu, focus-visible state, dan reduced-motion support. Perubahan visual utama sebaiknya dimulai dari typography display, orange accent, dan page heading—bukan mengganti seluruh shell.

## 7. Component rules

### Icon system — mandatory

Semua icon UI wajib menggunakan **`@icons-d2/react`** dari [icons-d2](https://github.com/godwin159/icons-d2). Ini menjadi satu-satunya icon library untuk project agar stroke, visual weight, dan alignment tetap konsisten.

- Jangan menambahkan Lucide, Heroicons, React Icons, Font Awesome, emoji, atau inline SVG sebagai pengganti icon UI.
- Pilih varian icon dari keluarga yang sama; default project adalah **Solar / Line Duotone** atau varian yang paling dekat dengan icon yang sudah ada.
- Untuk UI utama, gunakan satu visual weight yang konsisten: **Bold Duotone** untuk navigation, KPI, dan action yang terlihat; **Linear** hanya untuk close, chevron, dan utility yang memang membutuhkan bentuk ringan. Jangan mencampur keduanya dalam satu kelompok tombol.
- Gunakan ukuran 16px untuk navigation/table action, 18–20px untuk button, dan 24px atau lebih untuk empty state/KPI.
- Semua icon di dalam button atau nav harus memakai wrapper `inline-flex items-center justify-center`, `shrink-0`, dan ukuran eksplisit agar optical alignment tidak berubah-ubah.
- Icon-only button wajib punya `aria-label`, tooltip bila konteksnya tidak jelas, dan target minimum 44×44px.
- Icon dekoratif diberi `aria-hidden="true"`; icon yang membawa makna tidak boleh menjadi satu-satunya penyampai status.
- Bila icon yang dibutuhkan belum tersedia, cari padanan terdekat di `@icons-d2/react` terlebih dahulu sebelum membuat asset baru.

### Buttons

- Primary: orange background, `ink` text, uppercase hanya untuk CTA pendek.
- Secondary: transparent atau white surface dengan navy border.
- Destructive: danger, selalu sertakan confirmation untuk penghapusan.
- Minimum target: 44×44px.
- Hover: perubahan warna; pressed: scale maksimal `0.98`.

### Status badge

Status harus memuat teks, bukan warna saja:

- `Aman` — green
- `Menipis` — warning
- `Kritis` — danger
- `Dipinjamkan` — navy
- `Perawatan` — muted/orange outline

### Tables

- Header uppercase kecil dengan letter-spacing.
- Kolom kode/serial menggunakan mono.
- Angka stok rata kanan.
- Row hover harus halus dan tidak mengubah layout.
- Di mobile, ubah menjadi stacked card atau beri prioritas kolom; jangan memaksa horizontal scroll tanpa konteks.

### Weapon imagery

- Gunakan gambar yang sudah ada di `backend/public/images/weapons`.
- Background gambar sebaiknya netral dan konsisten.
- Alt text wajib menyebut tipe/model senjata.
- Jangan menambahkan gambar generatif baru untuk data identitas senjata jika foto referensi yang akurat sudah tersedia.

## 8. Motion and interaction

- Page entrance: fade-up 200–300ms.
- Dropdown/modal: scale `0.98 → 1` + opacity 150ms.
- Card hover: translateY maksimal `-2px` dan shadow ringan.
- Tidak ada parallax atau auto-rotating carousel di area operasional.
- Hormati `prefers-reduced-motion: reduce`.
- Semua icon-only button wajib memiliki `aria-label`.
- Focus ring harus terlihat pada keyboard navigation.

## 9. Page-specific direction

### Dashboard

Gunakan KPI strip yang ringkas, lalu grafik atau ringkasan stok. Satu blok orange untuk “perlu tindakan”; jangan menjadikan semua KPI orange.

### Data Senjata

Prioritas: search, filter kategori, kondisi, lokasi, dan status. Tampilkan thumbnail kecil, nama model, kode inventaris, jumlah unit, dan action.

### Kelola Stok

Prioritas: angka stok besar, movement history, form transaksi, dan validasi. Gunakan display font hanya pada angka hero; form tetap menggunakan body font.

### Cetak QR

Layout bersih, putih, print-first. Hilangkan header dekoratif saat print dan pertahankan ukuran QR serta label yang terbaca.

### History

Timeline atau table dengan timestamp, aktor, item, aksi, dan perubahan jumlah. Gunakan mono untuk ID/timestamp jika membantu scanning.

## 10. Accessibility and quality bar

- Teks normal minimal contrast 4.5:1; teks besar minimal 3:1.
- Jangan mengandalkan orange/green/red tanpa label teks atau icon.
- Semua input memiliki label yang terlihat.
- Semua action tersedia melalui keyboard.
- Uji responsive pada 375px, 768px, 1024px, dan 1440px.
- Pastikan gambar memiliki dimensi/aspect-ratio agar tidak menyebabkan layout shift.
- Jangan gunakan emoji sebagai icon UI; gunakan icon dari `@icons-d2/react` secara konsisten.

## 11. Implementation notes

Stack terdeteksi: Laravel + Inertia React + Tailwind CSS v4.

Prioritas implementasi:

1. Tambahkan `Barlow Condensed` sebagai `font-display` dan pertahankan `Plus Jakarta Sans` sebagai `font-sans`.
2. Tambahkan semantic tokens `orange`, `orange-dark`, `paper`, `ink`, dan status colors ke `app.css`.
3. Terapkan display font ke page heading, KPI besar, dan label editorial saja.
4. Gunakan orange secara hemat pada primary CTA, active indicator, dan attention state.
5. Pertahankan motion/accessibility yang sudah ada di project.

## 12. Reference interpretation

Referensi visual berfungsi sebagai **arah art direction**, bukan template literal. Elemen yang paling khas adalah:

- headline condensed uppercase;
- orange `#F47C00` sebagai accent;
- background putih/off-white;
- image-led composition;
- technical micro-labels;
- diagonal geometry dan crosshair grid.

Untuk produk inventaris senjata, interpretasi terbaik adalah mengubah bahasa tersebut menjadi dashboard yang tenang, presisi, dapat dicetak, mudah discan, dan aman digunakan dalam pekerjaan administrasi harian.
