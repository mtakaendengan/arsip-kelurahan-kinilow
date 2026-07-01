/**
 * Google Apps Script Backend untuk Arsip Digital Kelurahan Kinilow.
 *
 * Update fitur:
 * - listPublicArchives: data publik tanpa login/token.
 * - Data publik tidak mengirim ID Arsip, Nomor/Kode Dokumen, File ID, dan Link File mentah.
 * - Preview URL dibuat dari File ID agar pengunjung dapat melihat dokumen/gambar yang diizinkan oleh Google Drive.
 *
 * Cara pakai singkat:
 * 1. Isi SPREADSHEET_ID, ROOT_FOLDER_ID, dan API_TOKEN sesuai project Bapak.
 * 2. Jalankan setup() sekali jika sheet belum pernah dibuat.
 * 3. Deploy ulang sebagai Web App.
 */

const SPREADSHEET_ID = '1u1ft8Aj1tkFxz10J0SbA4k02Yc98-Eo00sipa3qSXxc';
const ROOT_FOLDER_ID = '1WcPMEygKzkQ7itbxaTjEoLfzBf7R4beT';
const API_TOKEN = 'kinilow-token-9xK27mPq2026';
const SHEET_NAME = 'Arsip';
const API_VERSION = 'public-endpoint-v3-2026-07-01';

// Jika true, request baca data tanpa token yang tidak sengaja masuk ke action lama listArchives
// tetap dibalas dengan data publik, bukan Token tidak valid.
const ALLOW_PUBLIC_FALLBACK_ON_INVALID_TOKEN = true;

// Jika true, file yang diunggah akan bisa dibuka oleh siapa saja yang memiliki link.
// Untuk fitur preview publik di GitHub Pages, gunakan true atau atur izin folder/file Google Drive agar dapat dilihat pengunjung.
const MAKE_FILES_PUBLIC = true;

const HEADERS = [
  'ID Arsip',
  'Tanggal Input',
  'Tanggal Dokumen',
  'Tahun',
  'Kategori',
  'Nomor Dokumen',
  'Judul Arsip',
  'Deskripsi',
  'Nama File',
  'Link File',
  'File ID',
  'Pengunggah',
  'Status'
];

function setup() {
  const sheet = getOrCreateSheet_();
  ensureHeaders_(sheet);
  return json_({ success: true, message: 'Setup selesai. Sheet Arsip siap digunakan.', data: [] });
}

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = normalizeAction_(params.action || 'listPublicArchives');

  if (action === 'apiStatus') {
    return json_(apiStatus_());
  }

  // Aksi publik: tidak butuh token dan tidak mengirim kode/nomor dokumen.
  if (isPublicReadAction_(action)) {
    return json_(listPublicArchives_());
  }

  const token = params.token || '';
  if (token !== API_TOKEN) {
    // Kompatibilitas: jika frontend/browser lama masih memanggil listArchives tanpa token,
    // tetap balas data publik agar pengunjung tidak terhenti oleh pesan Token tidak valid.
    if (ALLOW_PUBLIC_FALLBACK_ON_INVALID_TOKEN && action === 'listArchives') {
      return json_(listPublicArchives_());
    }
    return json_({ success: false, message: 'Token tidak valid.', version: API_VERSION, data: [] });
  }

  if (action === 'listArchives') {
    return json_(listArchives_());
  }

  if (action === 'getArchive') {
    return json_(getArchive_(params.id || ''));
  }

  return json_({ success: false, message: 'Action tidak dikenal: ' + action, version: API_VERSION, data: [] });
}

function doPost(e) {
  try {
    if (!e.postData || !e.postData.contents) {
      return json_({ success: false, message: 'Payload kosong.', version: API_VERSION, data: [] });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = normalizeAction_(payload.action || '');

    if (action === 'apiStatus') {
      return json_(apiStatus_());
    }

    // Aksi publik via POST jika suatu saat dibutuhkan.
    if (isPublicReadAction_(action)) {
      return json_(listPublicArchives_());
    }

    if (payload.token !== API_TOKEN) {
      if (ALLOW_PUBLIC_FALLBACK_ON_INVALID_TOKEN && action === 'listArchives') {
        return json_(listPublicArchives_());
      }
      return json_({ success: false, message: 'Token tidak valid.', version: API_VERSION, data: [] });
    }

    switch (action) {
      case 'listArchives':
        return json_(listArchives_());
      case 'getArchive':
        return json_(getArchive_(payload.id || ''));
      case 'addArchive':
        return json_(addArchive_(payload));
      case 'editArchive':
        return json_(editArchive_(payload));
      case 'deleteArchive':
        return json_(deleteArchive_(payload.id || ''));
      default:
        return json_({ success: false, message: 'Action tidak dikenal: ' + action, version: API_VERSION, data: [] });
    }
  } catch (err) {
    return json_({ success: false, message: err.message || String(err), version: API_VERSION, data: [] });
  }
}

function listArchives_() {
  const rows = readArchiveRows_();
  return { success: true, message: 'OK', version: API_VERSION, data: rows };
}

function listPublicArchives_() {
  const rows = readArchiveRows_();
  const publicRows = rows.map(toPublicArchive_);
  return { success: true, message: 'OK', version: API_VERSION, mode: 'public', data: publicRows };
}

function apiStatus_() {
  return {
    success: true,
    message: 'Endpoint Google Apps Script aktif.',
    version: API_VERSION,
    publicEndpoint: 'listPublicArchives',
    sheetName: SHEET_NAME,
    data: []
  };
}

function normalizeAction_(action) {
  return String(action || '').trim();
}

function isPublicReadAction_(action) {
  const normalized = normalizeAction_(action);
  return !normalized || normalized === 'listPublicArchives' || normalized === 'publicArchives' || normalized === 'listPublic' || normalized === 'public';
}

function readArchiveRows_() {
  const sheet = getOrCreateSheet_();
  ensureHeaders_(sheet);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return [];
  }

  const headers = values[0];
  const rows = values.slice(1)
    .map(rowToObject_(headers))
    .filter(item => String(item['Status'] || '').toLowerCase() !== 'terhapus');

  rows.sort((a, b) => String(b['Tanggal Input']).localeCompare(String(a['Tanggal Input'])));
  return rows;
}

function toPublicArchive_(item) {
  const fileId = item['File ID'] || extractFileId_(item['Link File'] || '');
  return {
    'Tanggal Dokumen': item['Tanggal Dokumen'] || '',
    'Tahun': item['Tahun'] || '',
    'Kategori': item['Kategori'] || '',
    'Judul Arsip': item['Judul Arsip'] || '',
    'Deskripsi': item['Deskripsi'] || '',
    'Nama File': item['Nama File'] || '',
    'Pengunggah': item['Pengunggah'] || '',
    'Status': item['Status'] || 'Aktif',
    'Preview URL': fileId ? buildPreviewUrl_(fileId) : ''
  };
}

function getArchive_(id) {
  const found = findRowById_(id);
  if (!found) {
    return { success: false, message: 'Arsip tidak ditemukan.', data: null };
  }
  return { success: true, message: 'OK', data: rowToObject_(found.headers)(found.values) };
}

function addArchive_(payload) {
  const metadata = payload.metadata || {};
  const fileInput = payload.file || null;
  validateMetadata_(metadata);
  if (!fileInput || !fileInput.base64) {
    throw new Error('File arsip wajib dikirim.');
  }

  const sheet = getOrCreateSheet_();
  ensureHeaders_(sheet);
  const now = new Date();
  const id = buildArchiveId_();
  const createdFile = saveFile_(fileInput, metadata.tahun, metadata.kategori);

  const row = [
    id,
    formatDateTime_(now),
    metadata.tanggal_dokumen || '',
    metadata.tahun || '',
    metadata.kategori || '',
    metadata.nomor_dokumen || '',
    metadata.judul_arsip || '',
    metadata.deskripsi || '',
    createdFile.name,
    createdFile.url,
    createdFile.id,
    metadata.pengunggah || '',
    metadata.status || 'Aktif'
  ];

  sheet.appendRow(row);
  return { success: true, message: 'Arsip berhasil disimpan.', data: { id: id, fileUrl: createdFile.url, previewUrl: buildPreviewUrl_(createdFile.id) } };
}

function editArchive_(payload) {
  const id = payload.id || '';
  const metadata = payload.metadata || {};
  validateMetadata_(metadata);

  const found = findRowById_(id);
  if (!found) {
    return { success: false, message: 'Arsip tidak ditemukan.', data: [] };
  }

  const sheet = found.sheet;
  const headers = found.headers;
  const current = rowToObject_(headers)(found.values);

  let fileName = current['Nama File'] || '';
  let fileUrl = current['Link File'] || '';
  let fileId = current['File ID'] || '';

  if (payload.file && payload.file.base64) {
    const createdFile = saveFile_(payload.file, metadata.tahun, metadata.kategori);
    fileName = createdFile.name;
    fileUrl = createdFile.url;
    fileId = createdFile.id;
  }

  const updated = {
    'ID Arsip': id,
    'Tanggal Input': current['Tanggal Input'] || '',
    'Tanggal Dokumen': metadata.tanggal_dokumen || '',
    'Tahun': metadata.tahun || '',
    'Kategori': metadata.kategori || '',
    'Nomor Dokumen': metadata.nomor_dokumen || '',
    'Judul Arsip': metadata.judul_arsip || '',
    'Deskripsi': metadata.deskripsi || '',
    'Nama File': fileName,
    'Link File': fileUrl,
    'File ID': fileId,
    'Pengunggah': metadata.pengunggah || '',
    'Status': metadata.status || 'Aktif'
  };

  const rowValues = HEADERS.map(header => updated[header] || '');
  sheet.getRange(found.rowNumber, 1, 1, HEADERS.length).setValues([rowValues]);
  return { success: true, message: 'Arsip berhasil diperbarui.', data: { id: id, previewUrl: fileId ? buildPreviewUrl_(fileId) : '' } };
}

function deleteArchive_(id) {
  const found = findRowById_(id);
  if (!found) {
    return { success: false, message: 'Arsip tidak ditemukan.', data: [] };
  }

  const statusCol = found.headers.indexOf('Status') + 1;
  found.sheet.getRange(found.rowNumber, statusCol).setValue('Terhapus');
  return { success: true, message: 'Arsip berhasil ditandai sebagai terhapus.', data: { id: id } };
}

function saveFile_(fileInput, year, category) {
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const yearFolder = getOrCreateChildFolder_(root, sanitizeFolderName_(year || 'Tanpa Tahun'));
  const categoryFolder = getOrCreateChildFolder_(yearFolder, sanitizeFolderName_(category || 'Lainnya'));

  const bytes = Utilities.base64Decode(fileInput.base64);
  const blob = Utilities.newBlob(bytes, fileInput.mimeType || 'application/octet-stream', fileInput.name || ('arsip-' + new Date().getTime()));
  const file = categoryFolder.createFile(blob);

  if (MAKE_FILES_PUBLIC) {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }

  return {
    id: file.getId(),
    name: file.getName(),
    url: file.getUrl()
  };
}

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function ensureHeaders_(sheet) {
  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const needsHeader = firstRow.join('').trim() === '' || HEADERS.some((header, i) => firstRow[i] !== header);
  if (needsHeader) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
}

function findRowById_(id) {
  if (!id) return null;
  const sheet = getOrCreateSheet_();
  ensureHeaders_(sheet);
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idIndex = headers.indexOf('ID Arsip');
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][idIndex]) === String(id)) {
      return {
        sheet: sheet,
        headers: headers,
        values: values[i],
        rowNumber: i + 1
      };
    }
  }
  return null;
}

function rowToObject_(headers) {
  return function(row) {
    const obj = {};
    headers.forEach((header, index) => {
      let value = row[index];
      if (value instanceof Date) {
        value = formatDate_(value);
      }
      obj[header] = value === undefined || value === null ? '' : String(value);
    });
    return obj;
  };
}

function getOrCreateChildFolder_(parent, name) {
  const iterator = parent.getFoldersByName(name);
  return iterator.hasNext() ? iterator.next() : parent.createFolder(name);
}

function validateMetadata_(metadata) {
  if (!metadata.tanggal_dokumen) throw new Error('Tanggal dokumen wajib diisi.');
  if (!metadata.tahun) throw new Error('Tahun wajib diisi.');
  if (!metadata.kategori) throw new Error('Kategori wajib diisi.');
  if (!metadata.judul_arsip) throw new Error('Judul arsip wajib diisi.');
}

function buildArchiveId_() {
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
  const random = Math.floor(Math.random() * 9000 + 1000);
  return 'ARSIP-' + stamp + '-' + random;
}

function sanitizeFolderName_(name) {
  return String(name).replace(/[\\/:*?"<>|]/g, '-').trim() || 'Lainnya';
}

function buildPreviewUrl_(fileId) {
  return 'https://drive.google.com/file/d/' + encodeURIComponent(fileId) + '/preview';
}

function extractFileId_(url) {
  const text = String(url || '');
  const fileMatch = text.match(/\/d\/([^/]+)/);
  if (fileMatch && fileMatch[1]) return fileMatch[1];
  const idMatch = text.match(/[?&]id=([^&]+)/);
  if (idMatch && idMatch[1]) return idMatch[1];
  return '';
}

function formatDate_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function formatDateTime_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
