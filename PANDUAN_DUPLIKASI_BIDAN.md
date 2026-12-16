# Duplikasi Aplikasi Bidan Cerdas

Setiap bidan memakai instalasi, domain, database, akun database, penyimpanan sesi, dan kunci sendiri. Gunakan folder dan akun hosting terisolasi jika masing-masing klien punya akses file. Jangan menyalin database, akun pengguna, berkas konfigurasi lokal atau cadangan milik bidan lain.

## 1. Siapkan salinan bersih

Di komputer kerja, setelah repo dan SHA rilis diverifikasi, gunakan perintah berikut. Ganti URL_REPO dan SHA_RILIS dengan nilai yang benar.

```bash
git clone --single-branch --branch feature/whitelabel URL_REPO portal-baru
cd portal-baru
git rev-parse HEAD
git status --short
```

Cocokkan SHA dengan SHA_RILIS dan pastikan hasil status kosong. Hentikan jika berbeda. Jangan memberi klien akses ke repo induk bila lisensi hanya untuk penggunaan aplikasi.

## 2. Atur hosting baru secara manual

1. Pilih domain baru yang kosong. Aktifkan HTTPS dan PHP 8.2 atau lebih baru dengan PDO MySQL, Sodium, cURL, sesi PHP dan pengiriman email. Gunakan MySQL 8 atau MariaDB modern. Matikan tampilan kesalahan PHP.
2. Hanya isi public_html yang boleh terlihat dari web. Tempatkan config.php, common.php, payment.php, notify.php, catalog.json serta folder private-books di tingkat yang sama dengan folder public_html. Pastikan PHP bisa membaca folder induk. Jangan unggah .git, tests, database.sql atau arsip ke folder publik.
3. Buat database kosong dan pengguna khusus. Dalam phpMyAdmin pastikan nama database benar dan jumlah tabel nol. Impor database.sql satu kali. Periksa tabel members, payments, history, outbox dan limits_ip. Berikan pengguna aplikasi hanya akses baca, tambah, ubah dan hapus baris pada database tersebut. Jangan impor ke database klinik lama.
4. Di samping config.php buat local.php berupa file PHP yang mengembalikan array pengaturan. Gunakan kunci yang sama seperti config.php. Atur izin baca hanya bagi pemilik dan proses PHP. Jangan masukkan ke Git.

Contoh bentuk pengaturan tanpa rahasia

```php
<?php
return [
    'name'=>'Portal Bidan Contoh',
    'origin'=>'https://portal.example.org',
    'logo'=>'/logo.png',
    'theme'=>'#0D9488',
    'wa'=>'6280000000000',
    'ig'=>'akuncontoh','tiktok'=>'akuncontoh','telegram'=>'grupcontoh',
    'normal'=>99000,'promo'=>49000,
    'checkout'=>['scalev'=>'','lynk'=>''],
    'dsn'=>'mysql:host=localhost;dbname=NAMA_DATABASE;charset=utf8mb4',
    'dbuser'=>'PENGGUNA_DATABASE',
];
```

Tambahkan dbpass hanya di server. Gunakan origin tanpa garis miring akhir. Simpan logo di public_html. Nama akun sosial tanpa @. Tema mengubah warna utama, aksen lain tetap mengikuti desain asal. Katalog ada di catalog.json. Pertahankan ID unik dan tipe akses buku. Isi naskah teks UTF-8 di private-books/5.txt untuk ID 5 dan seterusnya. Ringkasan gratis bawaan ada di katalog. Jangan menaruh isi premium dalam deskripsi. PDF, audio dan panel pemilik lama tidak tersedia di versi ini.

## 3. Pembelian dan notifikasi

Biarkan checkout kosong sampai integrasi teruji. Akun gratis memakai username tanpa @. Pembelian membuat akun terpisah memakai email. Pembayaran berikutnya dengan email yang sama menambah setahun sejak tanggal terjauh antara sekarang dan akhir akses. Sandi lama pengguna tetap berlaku. Belum ada pemulihan sandi otomatis bila sandi sementara kedaluwarsa.

Dua endpoint menerima data yang sudah diverifikasi dan dinormalisasi oleh perantara server milik penjual. Jangan memasang URL ini langsung sebagai penerima webhook bawaan penyedia.

- POST /api.php?action=scalev atau /api.php?action=lynk
- Body JSON berisi status bernilai paid, reference berupa ID transaksi stabil, sku sesuai paket tahunan, currency bernilai IDR, amount berupa bilangan bulat rupiah, email dan wa pembeli Indonesia.
- Isi sku dan key pada local.php untuk masing-masing penyedia. Gunakan kunci acak berbeda minimal 32 byte per penyedia dan per instalasi. Header X-BC-Time berisi detik Unix. X-BC-Signature berisi HMAC SHA256 heksadesimal dengan kunci penyedia atas gabungan nama penyedia, titik, waktu, titik dan body mentah persis yang dikirim. Batas waktu lima menit. Kirim ulang dengan waktu dan tanda tangan baru serta reference yang sama.
- Perantara wajib memeriksa tanda tangan asli, kecocokan merchant, status lunas, identitas pembeli, produk dan nominal melalui API resmi sebelum meneruskan. Jangan gunakan data dari halaman sukses browser. Dokumentasi Lynk.id menyebut payment.received dan X-Lynk-Signature. Format riil kedua penyedia masih perlu dicocokkan dengan transaksi uji.
- Respons 200 accepted berarti data dan antrean sudah tersimpan. Duplicate berarti transaksi sudah masuk. Periksa 403 untuk autentikasi, 422 untuk data, 503 untuk konfigurasi atau kegagalan server. Pengembalian dana belum otomatis mencabut akses.

Atur queueKey sebagai Base64 dari 32 byte acak yang dibuat secara privat. Simpan kunci terpisah dari database. Atur gateway ke endpoint HTTPS terpercaya yang menerima POST JSON dengan to dan message, autentikasi Bearer menggunakan gatewayToken dan respons 2xx hanya untuk permintaan yang diterima. Sesuaikan fungsi deliver bila format gateway berbeda. Email memakai mail() PHP. Jangan mengaktifkan log body karena pesan memuat sandi sementara.

Tambahkan jadwal cron setiap menit untuk menjalankan PHP CLI pada path absolut notify.php yang sudah diverifikasi di hosting. Jangan buka worker melalui web. Periksa antrean gagal setelah 12 percobaan. Pengiriman tertunda untuk sandi yang sudah diganti atau kedaluwarsa dibersihkan worker. Konfirmasi penerimaan di kedua kanal dengan akun uji. Respons sukses gateway atau mail() belum membuktikan pesan diterima.

## 4. Pemeriksaan sebelum dijual

- Periksa logo, nomor WA, tautan, harga, katalog, izin penggunaan foto dan tinjauan medis isi artikel serta kalkulator. Jadwal mengacu pada https://jdih.kemkes.go.id/storage/documents/pdfs/2026kepmenkes1450.pdf dan perlu disesuaikan layanan setempat.
- Gunakan akun fiktif A dan B. Isi empat alat dan progres baca di A, keluar, lalu pastikan B kosong. Ulangi pada domain kedua. Uji tampilan ponsel dan desktop.
- Uji transaksi sandbox untuk tiap penyedia, pengiriman ulang, perubahan sandi, pembatasan buku, dan perpanjangan. Pastikan file privat tidak dapat diakses dari URL publik. Siapkan kebijakan privasi, pemulihan akun, dan prosedur penghapusan data sebelum mengumpulkan data asli.
- Simpan SHA yang dipakai. Cadangkan database dan naskah secara terenkripsi di luar web. Uji pemulihan terpisah. Jika instalasi gagal, tutup akses instalasi baru dan pertahankan versi lama. Tidak ada migrasi pasien atau perubahan domain lama dalam paket ini.

## Git lokal bila pengiriman otomatis terhambat

Perintah ini hanya untuk folder kerja yang berisi sumber terverifikasi. Jika sudah ada commit, lewati inisialisasi dan commit. Jangan jalankan di repo bidanku.

```bash
git init -b feature/whitelabel
git add .gitignore config.php common.php database.sql payment.php notify.php catalog.json public_html tests PANDUAN_DUPLIKASI_BIDAN.md .ai/STATE.md
git diff --cached --stat
git diff --cached --check
git commit -m "Siapkan portal whitelabel"
```

Periksa remote dahulu. Tambahkan origin hanya bila belum ada dan URL_REPO_BARU merupakan repo privat kosong yang dituju.

```bash
git remote -v
git remote add origin URL_REPO_BARU
git ls-remote --heads origin
```

Pastikan cabang baru tidak memicu deploy, aturan cabang dipenuhi dan tidak ada riwayat yang perlu dipertahankan. Jika ada, hentikan dan tinjau dahulu. Jangan pakai force.

```bash
git push -u origin feature/whitelabel
git rev-parse HEAD
git ls-remote origin refs/heads/feature/whitelabel
```

Kedua SHA harus sama. Merge dan deploy terpisah.

Uji pengembangan melalui bash tests/run.sh hanya pada Linux terisolasi sekali pakai dengan MariaDB, PHP CLI, OpenSSL, Python, httpx dan Playwright Chromium. Skrip membuat database uji dan server loopback sementara. Jangan gunakan di hosting.
