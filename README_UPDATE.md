# Update Fitur Publik Arsip Digital Kelurahan Kinilow

Paket ini berisi update untuk website GitHub Pages tanpa mengubah file `assets/js/config.js`.

## Fitur yang ditambahkan

1. Pengunjung dapat membuka website dan melihat data arsip tanpa login.
2. Pengunjung dapat memakai pencarian dan filter kategori/tahun.
3. Tabel arsip sudah memakai pagination.
4. Pengunjung dapat membuka preview dokumen/gambar yang diunggah.
5. Pengunjung tidak melihat kolom nomor/kode dokumen.
6. Aksi tambah, edit, dan hapus hanya muncul setelah login admin.
7. Data publik dari Google Apps Script tidak mengirim `ID Arsip`, `Nomor Dokumen`, `File ID`, dan `Link File` mentah.

## File yang perlu di-upload ke GitHub

Upload/replace file berikut ke repository GitHub Pages:

- `index.html`
- `assets/css/style.css`
- `assets/js/app.js`

Jangan upload/replace file berikut:

- `assets/js/config.js`

File `config.js` yang sudah Bapak modifikasi harus tetap dipakai di GitHub.

## File Google Apps Script yang perlu diperbarui

Buka Google Apps Script, lalu update isi file:

- `google-apps-script/Code.gs`

Sebelum mengganti isi `Code.gs`, catat dulu nilai lama Bapak:

```javascript
const SPREADSHEET_ID = '...';
const ROOT_FOLDER_ID = '...';
const API_TOKEN = '...';
```

Setelah menempel kode baru, masukkan kembali nilai tersebut pada bagian atas file `Code.gs`.

## Deploy ulang Google Apps Script

Setelah `Code.gs` diperbarui:

1. Klik **Deploy**.
2. Pilih **Manage deployments**.
3. Klik ikon pensil/edit pada deployment Web App yang sudah ada.
4. Pada bagian **Version**, pilih **New version**.
5. Klik **Deploy**.
6. URL `/exec` tetap bisa dipakai, jadi file `assets/js/config.js` tidak perlu diubah.

## Agar preview dokumen/gambar bisa dilihat pengunjung

Google Drive tetap mengatur izin file. Jika preview tidak muncul untuk pengunjung, pilih salah satu cara:

### Opsi 1 - otomatis untuk file upload baru

Di `Code.gs`, ubah:

```javascript
const MAKE_FILES_PUBLIC = false;
```

menjadi:

```javascript
const MAKE_FILES_PUBLIC = true;
```

File yang diunggah setelah perubahan ini akan bisa dilihat oleh siapa saja yang memiliki link.

### Opsi 2 - manual dari Google Drive

Atur sharing folder/file Google Drive menjadi:

```text
Anyone with the link - Viewer
```

## Cara tes

1. Buka URL GitHub Pages tanpa login.
2. Pastikan data arsip tampil.
3. Coba pencarian dan filter.
4. Coba pagination.
5. Klik tombol preview dokumen/gambar.
6. Pastikan kolom nomor/kode dokumen tidak terlihat.
7. Klik Login Admin.
8. Setelah login, pastikan tombol Tambah, Edit, dan Hapus muncul.

## Catatan keamanan

Karena GitHub Pages bersifat statis, `assets/js/config.js` tetap dapat dilihat melalui browser. Update ini sudah memisahkan data publik dan data admin dari sisi Google Apps Script, sehingga pengunjung biasa tidak menerima nomor/kode dokumen melalui endpoint publik. Untuk keamanan produksi yang lebih kuat, gunakan versi PHP/hosting server.
