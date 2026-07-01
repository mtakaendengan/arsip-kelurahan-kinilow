# Fix Public Endpoint v3 - Arsip Digital Kelurahan Kinilow

Patch ini dibuat untuk mengatasi pesan:

> Endpoint publik belum aktif
> Token tidak valid

Patch ini **tidak berisi** `assets/js/config.js`, sehingga konfigurasi URL dan token Bapak tidak tertimpa.

## File yang diganti di GitHub Pages

Upload/replace file berikut ke repository GitHub:

```text
assets/js/app.js
assets/css/style.css
```

Jangan upload/replace:

```text
assets/js/config.js
```

## File yang diganti di Google Apps Script

Buka:

```text
google-apps-script/Code.gs
```

Salin seluruh isinya ke project Google Apps Script Bapak.

Setelah menempel kode baru, isi kembali tiga konstanta ini sesuai data Bapak:

```javascript
const SPREADSHEET_ID = 'ID_GOOGLE_SHEETS_BAPAK';
const ROOT_FOLDER_ID = 'ID_FOLDER_GOOGLE_DRIVE_BAPAK';
const API_TOKEN = 'TOKEN_YANG_SAMA_DENGAN_CONFIG_JS';
```

Pastikan `API_TOKEN` sama dengan `GAS_API_TOKEN` di `assets/js/config.js`.

## Deploy ulang dengan cara yang benar

1. Klik **Deploy**.
2. Pilih **Manage deployments**.
3. Klik ikon **pensil/edit** pada deployment Web App yang dipakai website.
4. Pada bagian **Version**, pilih **New version**.
5. Klik **Deploy**.

Jangan hanya klik **Save**, karena URL `/exec` bisa tetap memakai versi lama.

## Tes endpoint

Buka URL Web App Bapak dengan tambahan:

```text
?action=apiStatus
```

Contoh:

```text
https://script.google.com/macros/s/AKfycbxxxxx/exec?action=apiStatus
```

Hasil yang benar harus memuat:

```json
"version":"public-endpoint-v3-2026-07-01"
```

Lalu tes:

```text
?action=listPublicArchives
```

Hasil yang benar harus:

- `success: true`
- `mode: public`
- tidak mengirim `Nomor Dokumen`
- tidak mengirim `ID Arsip`
- tidak mengirim `Link File` mentah
- tidak mengirim `File ID`

## Jika masih Token tidak valid

Artinya salah satu dari berikut masih terjadi:

1. Website masih memakai URL Web App lama atau URL deployment yang berbeda.
2. Bapak mengedit project Apps Script yang berbeda dari URL yang dipakai website.
3. Deploy ulang belum memilih **New version**.
4. Browser/GitHub Pages masih cache. Lakukan hard refresh: `Ctrl + F5`.

