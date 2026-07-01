# Patch Token Tidak Valid - Arsip Digital Kelurahan Kinilow

Patch ini memperbaiki kondisi saat website GitHub Pages menampilkan pesan **Token tidak valid** pada proses memuat arsip.

## Penyebab paling umum

1. Browser masih menyimpan sesi login admin lama di `localStorage`, sehingga website memanggil endpoint admin `listArchives` dan mengirim token lama/tidak cocok.
2. Google Apps Script belum diperbarui atau belum di-deploy ulang ke versi baru, sehingga endpoint publik `listPublicArchives` belum aktif.
3. Nilai `API_TOKEN` di `Code.gs` berbeda dengan `GAS_API_TOKEN` di `assets/js/config.js`.

## File yang boleh di-upload ke GitHub

Upload/replace file berikut:

- `assets/js/app.js`
- `assets/css/style.css` jika belum memakai file update fitur publik sebelumnya

Jangan upload/replace:

- `assets/js/config.js`

## Google Apps Script

Buka file `google-apps-script/Code.gs` dari patch ini, lalu salin ke project Apps Script.

Sebelum menyimpan, pastikan nilai ini dikembalikan sesuai milik Bapak:

```javascript
const SPREADSHEET_ID = 'ID_GOOGLE_SHEETS_BAPAK';
const ROOT_FOLDER_ID = 'ID_FOLDER_GOOGLE_DRIVE_BAPAK';
const API_TOKEN = 'TOKEN_YANG_SAMA_DENGAN_CONFIG_JS';
```

Lalu deploy ulang:

1. Klik **Deploy**.
2. Pilih **Manage deployments**.
3. Klik ikon pensil/edit.
4. Pada **Version**, pilih **New version**.
5. Klik **Deploy**.

URL `/exec` tetap sama, sehingga `assets/js/config.js` tidak perlu diubah.

## Tes endpoint publik

Buka URL berikut di browser:

```text
https://script.google.com/macros/s/ID_DEPLOYMENT/exec?action=listPublicArchives
```

Jika benar, hasilnya harus JSON seperti:

```json
{"success":true,"message":"OK","data":[]}
```

Jika masih muncul `Token tidak valid`, berarti Apps Script yang aktif belum memakai `Code.gs` baru atau belum di-deploy sebagai **New version**.

## Reset browser jika masih tersangkut mode admin

Di halaman GitHub Pages, buka Developer Tools > Console, lalu jalankan:

```javascript
localStorage.removeItem('kinilow_auth');
localStorage.removeItem('kinilow_user');
location.reload();
```

Setelah itu halaman harus masuk sebagai pengunjung dan memuat data publik.
