# Arsip Digital Kelurahan Kinilow - Versi GitHub Pages

Versi ini dibuat khusus untuk GitHub Pages, sehingga **tidak menggunakan PHP**. Semua halaman berjalan sebagai HTML, CSS, dan JavaScript statis. Backend tetap menggunakan **Google Apps Script** untuk menyimpan metadata ke Google Sheets dan file ke Google Drive.

## Catatan Penting

GitHub Pages hanya menjalankan file statis. Karena itu:

- File `.php` tidak bisa dipakai di GitHub Pages.
- Konfigurasi di `assets/js/config.js` akan terlihat dari browser.
- Login di versi ini hanya login sederhana sisi browser.
- Untuk produksi yang lebih aman, gunakan versi PHP di hosting/cPanel/VPS atau batasi akses Apps Script dan Google Drive.

## Struktur Folder

```text
arsip-kelurahan-kinilow-github-pages/
├── index.html
├── .nojekyll
├── README.md
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── app.js
│       ├── config.js
│       └── config.example.js
├── google-apps-script/
│   └── Code.gs
└── docs/
    └── CONTOH_KOLOM_GOOGLE_SHEETS.md
```

## Login Awal

```text
Username: admin
Password: admin123
```

Ubah di:

```text
assets/js/config.js
```

## 1. Buat Google Sheets

1. Buka Google Drive.
2. Buat Google Sheets baru.
3. Beri nama, misalnya:

```text
Database Arsip Digital Kelurahan Kinilow
```

4. Ambil ID Google Sheets dari URL.

Contoh:

```text
https://docs.google.com/spreadsheets/d/1abcDEFghiJKLmnopQRstuVWxyz1234567890/edit
```

ID-nya:

```text
1abcDEFghiJKLmnopQRstuVWxyz1234567890
```

## 2. Buat Folder Google Drive

1. Buat folder baru di Google Drive.
2. Beri nama, misalnya:

```text
ARSIP DIGITAL KELURAHAN KINILOW
```

3. Buka folder tersebut.
4. Ambil ID folder dari URL.

Contoh:

```text
https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz
```

ID folder-nya:

```text
1AbCdEfGhIjKlMnOpQrStUvWxYz
```

## 3. Siapkan Google Apps Script

1. Buka `https://script.google.com`.
2. Buat project baru.
3. Hapus isi file `Code.gs` bawaan.
4. Salin isi file:

```text
google-apps-script/Code.gs
```

5. Tempel ke editor Apps Script.
6. Ubah bagian berikut:

```javascript
const SPREADSHEET_ID = 'PASTE_ID_GOOGLE_SHEET_DI_SINI';
const ROOT_FOLDER_ID = 'PASTE_ID_FOLDER_GOOGLE_DRIVE_DI_SINI';
const API_TOKEN = 'kinilow-token-ubah-ini';
```

Contoh:

```javascript
const SPREADSHEET_ID = '1abcDEFghiJKLmnopQRstuVWxyz1234567890';
const ROOT_FOLDER_ID = '1AbCdEfGhIjKlMnOpQrStUvWxYz';
const API_TOKEN = 'token-rahasia-kinilow-2026';
```

7. Simpan project.
8. Pada dropdown fungsi, pilih `setup`.
9. Klik **Run**.
10. Izinkan akses ke Google Sheets dan Google Drive.

## 4. Deploy Apps Script sebagai Web App

1. Klik **Deploy**.
2. Pilih **New deployment**.
3. Klik ikon roda gigi, pilih **Web app**.
4. Isi:

```text
Description: API Arsip Digital Kinilow
Execute as: Me
Who has access: Anyone
```

5. Klik **Deploy**.
6. Salin URL Web App yang berakhiran `/exec`.

Contoh:

```text
https://script.google.com/macros/s/AKfycbxxxxx/exec
```

## 5. Hubungkan Website dengan Apps Script

Buka file:

```text
assets/js/config.js
```

Ubah bagian:

```javascript
GAS_WEB_APP_URL: 'PASTE_URL_GOOGLE_APPS_SCRIPT_WEB_APP_DI_SINI',
GAS_API_TOKEN: 'kinilow-token-ubah-ini',
```

Menjadi contoh:

```javascript
GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxxxxx/exec',
GAS_API_TOKEN: 'token-rahasia-kinilow-2026',
```

Pastikan token di `config.js` sama dengan `API_TOKEN` di Apps Script.

## 6. Upload ke GitHub Pages

### Cara lewat website GitHub

1. Masuk ke GitHub.
2. Klik **New repository**.
3. Isi nama repository, misalnya:

```text
arsip-kelurahan-kinilow
```

4. Pilih **Public** atau **Private** sesuai kebutuhan.
5. Klik **Create repository**.
6. Klik **uploading an existing file**.
7. Drag semua isi folder `arsip-kelurahan-kinilow-github-pages` ke halaman upload.
8. Pastikan `index.html` berada di root repository, bukan di dalam folder tambahan.
9. Klik **Commit changes**.

### Aktifkan GitHub Pages

1. Buka repository di GitHub.
2. Masuk ke **Settings**.
3. Pilih menu **Pages**.
4. Pada **Build and deployment**:

```text
Source: Deploy from a branch
Branch: main
Folder: / (root)
```

5. Klik **Save**.
6. Tunggu proses publikasi selesai.
7. Website akan tersedia di URL seperti:

```text
https://username.github.io/arsip-kelurahan-kinilow/
```

## 7. Tes Website

1. Buka URL GitHub Pages.
2. Login menggunakan username dan password di `config.js`.
3. Klik **Muat Ulang**.
4. Buka **Tambah Arsip**.
5. Isi metadata.
6. Upload file.
7. Klik **Simpan Arsip**.
8. Periksa:

- Data masuk ke Google Sheets.
- File masuk ke Google Drive.
- Data tampil di menu **Data Arsip**.

## 8. Jika Data Tidak Tampil

Cek hal berikut:

- URL Apps Script di `assets/js/config.js` sudah benar dan berakhiran `/exec`.
- Token di `assets/js/config.js` sama dengan `API_TOKEN` di Apps Script.
- Apps Script sudah dideploy sebagai Web App.
- Akses Web App diset ke `Anyone`.
- Fungsi `setup()` sudah dijalankan.

## 9. Jika Upload Gagal

Cek hal berikut:

- Ukuran file tidak melebihi `MAX_UPLOAD_BYTES` di `config.js`.
- ID folder Google Drive benar.
- Apps Script sudah diberi izin akses Drive.
- Setelah mengubah Apps Script, lakukan deploy ulang dengan versi baru.

## 10. Deploy Ulang Setelah Edit Apps Script

Jika ada perubahan pada `Code.gs`:

1. Buka Apps Script.
2. Klik **Deploy > Manage deployments**.
3. Klik ikon pensil/edit.
4. Pada **Version**, pilih **New version**.
5. Klik **Deploy**.
6. URL `/exec` biasanya tetap sama.

## 11. Saran Keamanan

Untuk pelatihan, demo, atau penggunaan internal terbatas, versi GitHub Pages ini bisa digunakan.

Untuk sistem produksi kelurahan yang menyimpan arsip penting, disarankan:

- Gunakan versi PHP di hosting yang mendukung server-side secret.
- Jangan menyimpan password dan token sensitif di JavaScript publik.
- Batasi akses Google Drive hanya untuk akun staff terkait.
- Gunakan akun Google khusus kantor/kelurahan.
- Backup Google Sheets secara berkala.
