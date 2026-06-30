/*
 * Salin file ini menjadi config.js, lalu isi URL Apps Script dan token.
 * Catatan: pada GitHub Pages, isi file JS dapat dilihat pengguna browser.
 * Untuk produksi dengan fitur tambah/edit/hapus, gunakan akses terbatas atau hosting PHP.
 */
window.APP_CONFIG = {
    APP_NAME: 'Arsip Digital Kelurahan Kinilow',
    APP_SHORT_NAME: 'Arsip Kinilow',
    GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbzyxP8O4_hdQxf3-vcU5ElSL4FEO_lNjSYIOLjAXMaxm4vhY3SY55libOB5Gjk2-cB4/exec',
    GAS_API_TOKEN: 'kinilow-token-9xK27mPq2026',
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
