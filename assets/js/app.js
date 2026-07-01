(function () {
    'use strict';

    const cfg = window.APP_CONFIG || {};
    let archives = [];
    let currentPage = 'dashboard';
    let detailModal = null;
    let loginModal = null;
    let previewModal = null;
    let currentTablePage = 1;

    const els = {};

    document.addEventListener('DOMContentLoaded', () => {
        collectElements();
        detailModal = new bootstrap.Modal(document.getElementById('detailModal'));
        loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
        previewModal = new bootstrap.Modal(document.getElementById('previewModal'));
        bindEvents();
        fillCategorySelects();
        initApp();
    });

    function collectElements() {
        Object.assign(els, {
            appShell: document.getElementById('appShell'),
            currentUser: document.querySelector('[data-current-user]'),
            loginForm: document.getElementById('loginForm'),
            loginUsername: document.getElementById('loginUsername'),
            loginPassword: document.getElementById('loginPassword'),
            btnOpenLogin: document.getElementById('btnOpenLogin'),
            btnLogout: document.getElementById('btnLogout'),
            btnRefresh: document.getElementById('btnRefresh'),
            alertArea: document.getElementById('alertArea'),
            archivePageSubtitle: document.getElementById('archivePageSubtitle'),
            searchInput: document.getElementById('searchInput'),
            categoryFilter: document.getElementById('categoryFilter'),
            yearFilter: document.getElementById('yearFilter'),
            pageSizeSelect: document.getElementById('pageSizeSelect'),
            btnClearFilters: document.getElementById('btnClearFilters'),
            filterInfo: document.getElementById('filterInfo'),
            archiveTableHead: document.getElementById('archiveTableHead'),
            archiveTableBody: document.getElementById('archiveTableBody'),
            emptyFilter: document.getElementById('emptyFilter'),
            paginationSummary: document.getElementById('paginationSummary'),
            paginationControls: document.getElementById('paginationControls'),
            categorySummaryBody: document.getElementById('categorySummaryBody'),
            latestBody: document.getElementById('latestBody'),
            archiveForm: document.getElementById('archiveForm'),
            formTitle: document.getElementById('formTitle'),
            archiveId: document.getElementById('archiveId'),
            tanggalDokumen: document.getElementById('tanggalDokumen'),
            tahun: document.getElementById('tahun'),
            kategori: document.getElementById('kategori'),
            nomorDokumen: document.getElementById('nomorDokumen'),
            judulArsip: document.getElementById('judulArsip'),
            deskripsi: document.getElementById('deskripsi'),
            pengunggah: document.getElementById('pengunggah'),
            status: document.getElementById('status'),
            fileArsip: document.getElementById('fileArsip'),
            fileRequiredMark: document.getElementById('fileRequiredMark'),
            btnSave: document.getElementById('btnSave'),
            btnResetForm: document.getElementById('btnResetForm'),
            detailBody: document.getElementById('detailBody'),
            previewFrame: document.getElementById('previewFrame'),
            previewTitle: document.getElementById('previewTitle'),
            previewSubtitle: document.getElementById('previewSubtitle'),
            previewOpenNew: document.getElementById('previewOpenNew')
        });
    }

    function bindEvents() {
        els.btnOpenLogin.addEventListener('click', () => loginModal.show());
        els.loginForm.addEventListener('submit', handleLogin);
        els.btnLogout.addEventListener('click', logout);
        els.btnRefresh.addEventListener('click', loadArchives);
        els.searchInput.addEventListener('input', () => {
            currentTablePage = 1;
            renderArchiveTable();
        });
        els.categoryFilter.addEventListener('change', () => {
            currentTablePage = 1;
            renderArchiveTable();
        });
        els.yearFilter.addEventListener('change', () => {
            currentTablePage = 1;
            renderArchiveTable();
        });
        els.pageSizeSelect.addEventListener('change', () => {
            currentTablePage = 1;
            renderArchiveTable();
        });
        els.btnClearFilters.addEventListener('click', clearFilters);
        els.archiveForm.addEventListener('submit', handleArchiveSubmit);
        els.btnResetForm.addEventListener('click', () => {
            resetArchiveForm();
            showPage('arsip');
        });

        document.body.addEventListener('click', event => {
            const nav = event.target.closest('[data-nav]');
            if (nav) {
                event.preventDefault();
                showPage(nav.dataset.nav);
                return;
            }

            const pageBtn = event.target.closest('[data-page]');
            if (pageBtn) {
                event.preventDefault();
                currentTablePage = Number(pageBtn.dataset.page) || 1;
                renderArchiveTable();
                return;
            }

            const detailBtn = event.target.closest('[data-action="detail"]');
            if (detailBtn) {
                showDetailByIndex(detailBtn.dataset.index);
                return;
            }

            const previewBtn = event.target.closest('[data-action="preview"]');
            if (previewBtn) {
                showPreviewByIndex(previewBtn.dataset.index);
                return;
            }

            const editBtn = event.target.closest('[data-action="edit"]');
            if (editBtn) {
                startEdit(editBtn.dataset.id);
                return;
            }

            const deleteBtn = event.target.closest('[data-action="delete"]');
            if (deleteBtn) {
                deleteArchive(deleteBtn.dataset.id);
            }
        });

        document.getElementById('previewModal').addEventListener('hidden.bs.modal', () => {
            els.previewFrame.src = 'about:blank';
        });

        window.addEventListener('hashchange', () => {
            const target = (location.hash || '#dashboard').replace('#', '');
            showPage(target);
        });
    }

    function initApp() {
        applyAuthUi();
        const target = (location.hash || '#dashboard').replace('#', '');
        showPage(target);
        loadArchives();
    }

    function handleLogin(event) {
        event.preventDefault();
        const user = els.loginUsername.value.trim();
        const pass = els.loginPassword.value;
        if (user === cfg.ADMIN_USERNAME && pass === cfg.ADMIN_PASSWORD) {
            localStorage.setItem('kinilow_auth', '1');
            localStorage.setItem('kinilow_user', user);
            els.loginForm.reset();
            loginModal.hide();
            applyAuthUi();
            showPage('dashboard');
            loadArchives();
            showAlert('Login admin berhasil. Mode pengelolaan aktif.', 'success', 3000);
        } else {
            showAlert('Username atau password salah.', 'danger');
        }
    }

    function logout() {
        localStorage.removeItem('kinilow_auth');
        localStorage.removeItem('kinilow_user');
        applyAuthUi();
        showPage('dashboard');
        loadArchives();
        showAlert('Anda keluar dari mode admin. Tampilan kembali ke mode pengunjung.', 'info', 3000);
    }

    function isLoggedIn() {
        return localStorage.getItem('kinilow_auth') === '1';
    }

    function applyAuthUi() {
        const admin = isLoggedIn();
        document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('d-none', !admin));
        document.querySelectorAll('.public-only').forEach(el => el.classList.toggle('d-none', admin));
        els.currentUser.classList.toggle('d-none', !admin);
        els.currentUser.innerHTML = admin ? `<span class="admin-mode-pill"><i class="bi bi-shield-check"></i>Admin: ${escapeHtml(localStorage.getItem('kinilow_user') || cfg.ADMIN_USERNAME || 'admin')}</span>` : '';
        els.archivePageSubtitle.textContent = admin
            ? 'Cari, lihat, edit, dan hapus arsip digital.'
            : 'Cari, filter, dan lihat dokumen arsip digital. Kode/nomor dokumen hanya tersedia untuk admin.';
    }

    function showPage(page) {
        const allowed = ['dashboard', 'arsip', 'tambah'];
        const requested = allowed.includes(page) ? page : 'dashboard';
        currentPage = requested;

        if (currentPage === 'tambah' && !isLoggedIn()) {
            currentPage = 'dashboard';
            showAlert('Halaman tambah arsip hanya untuk admin. Silakan login terlebih dahulu.', 'warning');
        }

        document.querySelectorAll('.section-page').forEach(section => section.classList.remove('active'));
        document.getElementById('page-' + currentPage).classList.add('active');
        document.querySelectorAll('[data-nav]').forEach(link => {
            link.classList.toggle('active', link.dataset.nav === currentPage);
        });
        location.hash = currentPage;
        if (currentPage === 'tambah' && !els.archiveId.value) {
            resetArchiveForm(false);
        }
    }

    async function loadArchives() {
        try {
            setLoading(true, 'Memuat data arsip...');
            const adminMode = isLoggedIn();
            const action = adminMode ? 'listArchives' : 'listPublicArchives';
            const result = await apiRequest(action, null, { publicRead: !adminMode });
            archives = Array.isArray(result.data) ? result.data : [];
            currentTablePage = 1;
            renderAll();
            showAlert('Data arsip berhasil dimuat.', 'success', 2200);
        } catch (error) {
            const message = error.message || String(error);

            // Jika browser masih menyimpan sesi admin lama tetapi token admin tidak cocok,
            // jangan hentikan akses publik. Keluar dari mode admin lalu muat endpoint publik.
            if (isLoggedIn() && /token tidak valid/i.test(message)) {
                try {
                    localStorage.removeItem('kinilow_auth');
                    localStorage.removeItem('kinilow_user');
                    applyAuthUi();
                    const publicResult = await apiRequest('listPublicArchives', null, { publicRead: true });
                    archives = Array.isArray(publicResult.data) ? publicResult.data : [];
                    currentTablePage = 1;
                    renderAll();
                    showAlert('Token admin tidak valid atau berubah. Website otomatis kembali ke mode pengunjung dan data publik berhasil dimuat.', 'warning', 6000);
                    return;
                } catch (publicError) {
                    showAlert(publicError.message || String(publicError), 'danger', 0);
                    return;
                }
            }

            showAlert(message, 'danger', 0);
        } finally {
            setLoading(false);
        }
    }

    async function apiRequest(action, payload, options = {}) {
        if (!cfg.GAS_WEB_APP_URL || cfg.GAS_WEB_APP_URL.includes('PASTE_URL')) {
            throw new Error('URL Google Apps Script belum diisi di assets/js/config.js. File config.js Bapak tetap dipakai dan tidak perlu diganti.');
        }

        const isPublicRead = Boolean(options.publicRead);
        if (!isPublicRead && (!cfg.GAS_API_TOKEN || cfg.GAS_API_TOKEN.includes('ubah-ini'))) {
            throw new Error('Token API belum diganti/disamakan di assets/js/config.js dan Google Apps Script.');
        }

        let response;
        if (!payload) {
            const url = new URL(cfg.GAS_WEB_APP_URL);
            url.searchParams.set('action', action);
            url.searchParams.set('_', String(Date.now()));
            if (isPublicRead) url.searchParams.set('public', '1');
            if (!isPublicRead) url.searchParams.set('token', cfg.GAS_API_TOKEN);
            response = await fetch(url.toString(), { method: 'GET', redirect: 'follow', cache: 'no-store' });
        } else {
            response = await fetch(cfg.GAS_WEB_APP_URL, {
                method: 'POST',
                body: JSON.stringify({ action, token: cfg.GAS_API_TOKEN, ...payload }),
                redirect: 'follow'
            });
        }

        if (!response.ok) {
            throw new Error('Gagal menghubungi Google Apps Script. HTTP ' + response.status);
        }

        const text = await response.text();
        let json;
        try {
            json = JSON.parse(text);
        } catch (err) {
            throw new Error('Respons Google Apps Script tidak berupa JSON. Pastikan URL Web App memakai akhiran /exec dan sudah dideploy ulang.');
        }

        if (!json.success) {
            const message = json.message || 'Proses gagal.';
            if (options.publicRead && /token tidak valid/i.test(message)) {
                throw new Error('Endpoint publik masih belum aktif pada URL Web App yang sedang dipakai. Buka URL Web App + ?action=apiStatus. Jika tidak muncul versi public-endpoint-v3, berarti deployment/URL Apps Script yang aktif belum memakai Code.gs terbaru.');
            }
            throw new Error(message);
        }
        return json;
    }

    function renderAll() {
        renderFilters();
        renderArchiveTable();
        renderDashboard();
    }

    function renderFilters() {
        const categories = uniqueValues(archives, 'Kategori').sort();
        const years = uniqueValues(archives, 'Tahun').sort().reverse();

        const oldCategory = els.categoryFilter.value;
        const oldYear = els.yearFilter.value;

        els.categoryFilter.innerHTML = '<option value="">Semua Kategori</option>' + categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
        els.yearFilter.innerHTML = '<option value="">Semua Tahun</option>' + years.map(year => `<option value="${escapeHtml(year)}">${escapeHtml(year)}</option>`).join('');

        if (categories.includes(oldCategory)) els.categoryFilter.value = oldCategory;
        if (years.includes(oldYear)) els.yearFilter.value = oldYear;
    }

    function getFilteredArchives() {
        const keyword = els.searchInput.value.toLowerCase().trim();
        const category = els.categoryFilter.value;
        const year = els.yearFilter.value;
        const admin = isLoggedIn();

        return archives.filter(item => {
            const fields = [
                item['Tanggal Dokumen'], item['Tahun'], item['Kategori'], item['Judul Arsip'],
                item['Deskripsi'], item['Nama File'], item['Pengunggah'], item['Status']
            ];
            if (admin) {
                fields.push(item['ID Arsip'], item['Nomor Dokumen']);
            }
            const haystack = fields.join(' ').toLowerCase();
            return (!keyword || haystack.includes(keyword)) &&
                (!category || item['Kategori'] === category) &&
                (!year || item['Tahun'] === year);
        });
    }

    function renderArchiveTable() {
        const admin = isLoggedIn();
        const filtered = getFilteredArchives();
        const pageSize = Number(els.pageSizeSelect.value) || 10;
        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        if (currentTablePage > totalPages) currentTablePage = totalPages;
        if (currentTablePage < 1) currentTablePage = 1;

        const start = (currentTablePage - 1) * pageSize;
        const pageRows = filtered.slice(start, start + pageSize);

        els.archiveTableHead.innerHTML = admin ? `
            <tr>
                <th>No</th><th>Tanggal Dokumen</th><th>Tahun</th><th>Kategori</th><th>Nomor/Kode Dokumen</th><th>Judul Arsip</th><th>Status</th><th>Aksi</th>
            </tr>` : `
            <tr>
                <th>No</th><th>Tanggal Dokumen</th><th>Tahun</th><th>Kategori</th><th>Judul Arsip</th><th>Status</th><th>Aksi</th>
            </tr>`;

        els.archiveTableBody.innerHTML = pageRows.map((item, index) => {
            const globalIndex = archives.indexOf(item);
            const number = start + index + 1;
            const id = item['ID Arsip'] || '';
            const previewUrl = getPreviewUrl(item);
            const commonCells = `
                <td>${number}</td>
                <td>${escapeHtml(item['Tanggal Dokumen'] || '-')}</td>
                <td>${escapeHtml(item['Tahun'] || '-')}</td>
                <td><span class="badge badge-soft-success">${escapeHtml(item['Kategori'] || '-')}</span></td>`;

            const actionButtons = `
                <button class="btn btn-sm btn-outline-primary" type="button" data-action="detail" data-index="${globalIndex}" title="Detail"><i class="bi bi-eye"></i></button>
                ${previewUrl ? `<button class="btn btn-sm btn-outline-success" type="button" data-action="preview" data-index="${globalIndex}" title="Lihat Dokumen/Gambar"><i class="bi bi-file-earmark-richtext"></i></button>` : ''}
                ${admin ? `<button class="btn btn-sm btn-outline-warning" type="button" data-action="edit" data-id="${escapeHtml(id)}" title="Edit"><i class="bi bi-pencil-square"></i></button>
                <button class="btn btn-sm btn-outline-danger" type="button" data-action="delete" data-id="${escapeHtml(id)}" title="Hapus"><i class="bi bi-trash"></i></button>` : ''}`;

            if (admin) {
                return `<tr>${commonCells}<td>${escapeHtml(item['Nomor Dokumen'] || '-')}</td><td class="fw-semibold">${escapeHtml(item['Judul Arsip'] || '-')}</td><td><span class="badge ${statusBadgeClass(item['Status'])}">${escapeHtml(item['Status'] || 'Aktif')}</span></td><td class="action-buttons">${actionButtons}</td></tr>`;
            }
            return `<tr>${commonCells}<td class="fw-semibold">${escapeHtml(item['Judul Arsip'] || '-')}</td><td><span class="badge ${statusBadgeClass(item['Status'])}">${escapeHtml(item['Status'] || 'Aktif')}</span></td><td class="action-buttons">${actionButtons}</td></tr>`;
        }).join('');

        els.emptyFilter.classList.toggle('d-none', filtered.length > 0);
        els.filterInfo.textContent = filtered.length
            ? `Menampilkan ${pageRows.length} dari ${filtered.length} data hasil filter. Total data: ${archives.length}.`
            : `Tidak ada data yang sesuai. Total data: ${archives.length}.`;
        renderPagination(filtered.length, pageSize, totalPages);
    }

    function renderPagination(totalRows, pageSize, totalPages) {
        const from = totalRows ? ((currentTablePage - 1) * pageSize) + 1 : 0;
        const to = Math.min(totalRows, currentTablePage * pageSize);
        els.paginationSummary.textContent = totalRows
            ? `Menampilkan ${from}-${to} dari ${totalRows} data | Halaman ${currentTablePage} dari ${totalPages}`
            : 'Tidak ada data untuk ditampilkan.';

        const buttons = [];
        buttons.push(pageButton('Sebelumnya', currentTablePage - 1, currentTablePage === 1));

        const pages = buildVisiblePages(currentTablePage, totalPages);
        pages.forEach(page => {
            if (page === '...') {
                buttons.push('<li class="page-item disabled"><span class="page-link">...</span></li>');
            } else {
                buttons.push(pageButton(String(page), page, false, page === currentTablePage));
            }
        });

        buttons.push(pageButton('Berikutnya', currentTablePage + 1, currentTablePage === totalPages));
        els.paginationControls.innerHTML = buttons.join('');
    }

    function buildVisiblePages(current, total) {
        if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
        const pages = [1];
        if (current > 4) pages.push('...');
        const start = Math.max(2, current - 1);
        const end = Math.min(total - 1, current + 1);
        for (let i = start; i <= end; i++) pages.push(i);
        if (current < total - 3) pages.push('...');
        pages.push(total);
        return pages;
    }

    function pageButton(label, page, disabled = false, active = false) {
        return `<li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}"><a class="page-link" href="#" data-page="${page}">${label}</a></li>`;
    }

    function clearFilters() {
        els.searchInput.value = '';
        els.categoryFilter.value = '';
        els.yearFilter.value = '';
        currentTablePage = 1;
        renderArchiveTable();
    }

    function renderDashboard() {
        const categories = uniqueValues(archives, 'Kategori');
        const years = uniqueValues(archives, 'Tahun');
        setText('[data-stat="total"]', archives.length);
        setText('[data-stat="years"]', years.length);
        setText('[data-stat="categories"]', categories.length);
        setText('[data-stat="latest"]', archives[0]?.['Judul Arsip'] || '-');

        const countByCategory = new Map();
        archives.forEach(item => {
            const cat = item['Kategori'] || 'Tanpa Kategori';
            countByCategory.set(cat, (countByCategory.get(cat) || 0) + 1);
        });
        const categoryRows = Array.from(countByCategory.entries())
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
        els.categorySummaryBody.innerHTML = categoryRows.length ? categoryRows.map(([cat, count]) => `<tr><td>${escapeHtml(cat)}</td><td class="text-end fw-semibold">${count}</td></tr>`).join('') : '<tr><td colspan="2" class="text-muted text-center">Belum ada data.</td></tr>';

        els.latestBody.innerHTML = archives.slice(0, 5).map(item => `<tr><td>${escapeHtml(item['Tanggal Dokumen'] || '-')}</td><td>${escapeHtml(item['Judul Arsip'] || '-')}</td><td>${escapeHtml(item['Kategori'] || '-')}</td></tr>`).join('') || '<tr><td colspan="3" class="text-muted text-center">Belum ada data.</td></tr>';
    }

    function fillCategorySelects() {
        const options = (cfg.CATEGORIES || []).map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
        els.kategori.innerHTML = '<option value="">Pilih kategori</option>' + options;
    }

    async function handleArchiveSubmit(event) {
        event.preventDefault();
        if (!isLoggedIn()) {
            showAlert('Aksi tambah/edit hanya untuk admin.', 'danger');
            return;
        }

        const isEdit = Boolean(els.archiveId.value);
        const file = els.fileArsip.files[0] || null;

        if (!isEdit && !file) {
            showAlert('File arsip wajib dipilih saat menambah arsip baru.', 'warning');
            return;
        }

        if (file && file.size > (cfg.MAX_UPLOAD_BYTES || 10 * 1024 * 1024)) {
            showAlert('Ukuran file melebihi batas maksimal yang diizinkan.', 'warning');
            return;
        }

        const metadata = {
            tanggal_dokumen: els.tanggalDokumen.value,
            tahun: els.tahun.value,
            kategori: els.kategori.value,
            nomor_dokumen: els.nomorDokumen.value.trim(),
            judul_arsip: els.judulArsip.value.trim(),
            deskripsi: els.deskripsi.value.trim(),
            pengunggah: els.pengunggah.value.trim(),
            status: els.status.value
        };

        try {
            setSaving(true);
            const payload = { metadata };
            if (file) {
                payload.file = await fileToPayload(file);
            }
            if (isEdit) {
                payload.id = els.archiveId.value;
                await apiRequest('editArchive', payload);
                showAlert('Arsip berhasil diperbarui.', 'success');
            } else {
                await apiRequest('addArchive', payload);
                showAlert('Arsip berhasil disimpan.', 'success');
            }
            resetArchiveForm();
            await loadArchives();
            showPage('arsip');
        } catch (error) {
            showAlert(error.message || String(error), 'danger');
        } finally {
            setSaving(false);
        }
    }

    function fileToPayload(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const result = String(reader.result || '');
                const base64 = result.includes(',') ? result.split(',').pop() : result;
                resolve({ name: file.name, mimeType: file.type || 'application/octet-stream', base64 });
            };
            reader.onerror = () => reject(new Error('Gagal membaca file.'));
            reader.readAsDataURL(file);
        });
    }

    function resetArchiveForm(clearAlert = true) {
        els.archiveForm.reset();
        els.archiveId.value = '';
        els.formTitle.textContent = 'Tambah Arsip';
        els.fileRequiredMark.classList.remove('d-none');
        els.btnSave.innerHTML = '<i class="bi bi-save me-1"></i>Simpan Arsip';
        const yearNow = new Date().getFullYear();
        els.tahun.value = yearNow;
        fillCategorySelects();
        if (clearAlert) clearAlerts();
    }

    function startEdit(id) {
        if (!isLoggedIn()) {
            showAlert('Edit arsip hanya untuk admin.', 'danger');
            return;
        }
        const item = archives.find(row => String(row['ID Arsip']) === String(id));
        if (!item) {
            showAlert('Arsip tidak ditemukan.', 'danger');
            return;
        }
        els.archiveId.value = item['ID Arsip'] || '';
        els.tanggalDokumen.value = item['Tanggal Dokumen'] || '';
        els.tahun.value = item['Tahun'] || '';
        fillCategorySelects();
        els.kategori.value = item['Kategori'] || '';
        els.nomorDokumen.value = item['Nomor Dokumen'] || '';
        els.judulArsip.value = item['Judul Arsip'] || '';
        els.deskripsi.value = item['Deskripsi'] || '';
        els.pengunggah.value = item['Pengunggah'] || '';
        els.status.value = item['Status'] || 'Aktif';
        els.fileArsip.value = '';
        els.formTitle.textContent = 'Edit Arsip';
        els.fileRequiredMark.classList.add('d-none');
        els.btnSave.innerHTML = '<i class="bi bi-save me-1"></i>Perbarui Arsip';
        showPage('tambah');
    }

    async function deleteArchive(id) {
        if (!isLoggedIn()) {
            showAlert('Hapus arsip hanya untuk admin.', 'danger');
            return;
        }
        if (!confirm('Arsip akan ditandai sebagai Terhapus. Lanjutkan?')) return;
        try {
            setLoading(true, 'Menghapus arsip...');
            await apiRequest('deleteArchive', { id });
            showAlert('Arsip berhasil ditandai sebagai terhapus.', 'success');
            await loadArchives();
        } catch (error) {
            showAlert(error.message || String(error), 'danger');
        } finally {
            setLoading(false);
        }
    }

    function showDetailByIndex(indexValue) {
        const item = archives[Number(indexValue)];
        if (!item) {
            showAlert('Arsip tidak ditemukan.', 'danger');
            return;
        }

        const admin = isLoggedIn();
        const previewUrl = getPreviewUrl(item);
        els.detailBody.innerHTML = `
            <dl class="row mb-0">
                ${admin ? detailRow('ID Arsip', item['ID Arsip']) : ''}
                ${detailRow('Tanggal Dokumen', item['Tanggal Dokumen'])}
                ${detailRow('Tahun', item['Tahun'])}
                ${detailRow('Kategori', item['Kategori'])}
                ${admin ? detailRow('Nomor/Kode Dokumen', item['Nomor Dokumen']) : ''}
                ${detailRow('Judul Arsip', item['Judul Arsip'])}
                ${detailRow('Deskripsi', item['Deskripsi'])}
                ${detailRow('Nama File', item['Nama File'])}
                ${detailRow('Pengunggah', item['Pengunggah'])}
                ${detailRow('Status', item['Status'])}
                <dt class="col-sm-4">File</dt>
                <dd class="col-sm-8">${previewUrl ? `<button class="btn btn-sm btn-success" type="button" data-action="preview" data-index="${Number(indexValue)}"><i class="bi bi-file-earmark-richtext me-1"></i>Lihat Dokumen/Gambar</button>` : '-'}</dd>
            </dl>`;
        detailModal.show();
    }

    function showPreviewByIndex(indexValue) {
        const item = archives[Number(indexValue)];
        if (!item) {
            showAlert('File arsip tidak ditemukan.', 'danger');
            return;
        }
        const previewUrl = getPreviewUrl(item);
        if (!previewUrl) {
            showAlert('File arsip belum memiliki URL preview.', 'warning');
            return;
        }
        els.previewTitle.textContent = item['Judul Arsip'] || 'Preview Dokumen';
        els.previewSubtitle.textContent = item['Nama File'] || '';
        els.previewFrame.src = previewUrl;
        els.previewOpenNew.href = previewUrl;
        previewModal.show();
    }

    function getPreviewUrl(item) {
        return item['Preview URL'] || item['Link Preview'] || item['Link File'] || '';
    }

    function detailRow(label, value) {
        return `<dt class="col-sm-4">${escapeHtml(label)}</dt><dd class="col-sm-8">${escapeHtml(value || '-')}</dd>`;
    }

    function uniqueValues(rows, key) {
        return Array.from(new Set(rows.map(row => row[key]).filter(Boolean).map(String)));
    }

    function setText(selector, value) {
        const el = document.querySelector(selector);
        if (el) el.textContent = value;
    }

    function setLoading(isLoading, message) {
        els.btnRefresh.disabled = isLoading;
        if (isLoading && message) showAlert(message, 'info', 0);
    }

    function setSaving(isSaving) {
        els.btnSave.disabled = isSaving;
        if (isSaving) {
            els.btnSave.dataset.original = els.btnSave.innerHTML;
            els.btnSave.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan...';
        } else if (els.btnSave.dataset.original) {
            els.btnSave.innerHTML = els.btnSave.dataset.original;
            delete els.btnSave.dataset.original;
        }
    }

    function statusBadgeClass(status) {
        return String(status || '').toLowerCase() === 'diarsipkan' ? 'text-bg-secondary' : 'text-bg-success';
    }

    function showAlert(message, type = 'info', timeout = 4500) {
        const id = 'alert-' + Date.now();
        els.alertArea.innerHTML = `<div id="${id}" class="alert alert-${type} alert-dismissible fade show" role="alert">${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button></div>`;
        if (timeout > 0) {
            setTimeout(() => {
                const alert = document.getElementById(id);
                if (alert) bootstrap.Alert.getOrCreateInstance(alert).close();
            }, timeout);
        }
    }

    function clearAlerts() {
        els.alertArea.innerHTML = '';
    }

    function escapeHtml(value) {
        return String(value ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }
})();
