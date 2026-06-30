/*
 * Salin file ini menjadi config.js, lalu isi URL Apps Script dan token.
 * Catatan: pada GitHub Pages, isi file JS dapat dilihat pengguna browser.
 * Untuk produksi dengan fitur tambah/edit/hapus, gunakan akses terbatas atau hosting PHP.
 */
window.APP_CONFIG = {
    APP_NAME: 'Arsip Digital Kelurahan Kinilow',
    APP_SHORT_NAME: 'Arsip Kinilow',
    GAS_WEB_APP_URL: 'PASTE_URL_GOOGLE_APPS_SCRIPT_WEB_APP_DI_SINI',
    GAS_API_TOKEN: 'kinilow-token-ubah-ini',
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'admin123',
    MAX_UPLOAD_BYTES: 10 * 1024 * 1024,
    CATEGORIES: [
        'Surat Masuk',
        'Surat Keluar',
        'SK / Surat Keputusan',
        'Dokumen Kependudukan',
        'Dokumen Keuangan',
        'Dokumen Kegiatan',
        'Laporan',
        'Data Administrasi',
        'Lainnya'
    ]
};
