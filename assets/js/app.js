(function () {
    'use strict';

    const cfg = window.APP_CONFIG || {};
    let archives = [];
    let currentPage = 'dashboard';
    let detailModal = null;

    const els = {};

    document.addEventListener('DOMContentLoaded', () => {
        collectElements();
        detailModal = new bootstrap.Modal(document.getElementById('detailModal'));
        bindEvents();
        fillCategorySelects();
        initAuth();
    });

    function collectElements() {
        Object.assign(els, {
            loginPage: document.getElementById('loginPage'),
            appShell: document.getElementById('appShell'),
            authMenu: document.querySelector('[data-auth-menu]'),
            authActions: document.querySelector('[data-auth-actions]'),
            currentUser: document.querySelector('[data-current-user]'),
            loginForm: document.getElementById('loginForm'),
            loginUsername: document.getElementById('loginUsername'),
            loginPassword: document.getElementById('loginPassword'),
            btnLogout: document.getElementById('btnLogout'),
            btnRefresh: document.getElementById('btnRefresh'),
            alertArea: document.getElementById('alertArea'),
            searchInput: document.getElementById('searchInput'),
            categoryFilter: document.getElementById('categoryFilter'),
            yearFilter: document.getElementById('yearFilter'),
            archiveTableBody: document.getElementById('archiveTableBody'),
            emptyFilter: document.getElementById('emptyFilter'),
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
            detailBody: document.getElementById('detailBody')
        });
    }

    function bindEvents() {
        els.loginForm.addEventListener('submit', handleLogin);
        els.btnLogout.addEventListener('click', logout);
        els.btnRefresh.addEventListener('click', loadArchives);
        els.searchInput.addEventListener('input', renderArchiveTable);
        els.categoryFilter.addEventListener('change', renderArchiveTable);
        els.yearFilter.addEventListener('change', renderArchiveTable);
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

            const detailBtn = event.target.closest('[data-action="detail"]');
            if (detailBtn) {
                showDetail(detailBtn.dataset.id);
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

        window.addEventListener('hashchange', () => {
            const target = (location.hash || '#dashboard').replace('#', '');
            if (isLoggedIn()) showPage(target);
        });
    }

    function initAuth() {
        if (isLoggedIn()) {
            showAuthenticatedShell();
            const target = (location.hash || '#dashboard').replace('#', '');
            showPage(target);
            loadArchives();
        } else {
            showLoginShell();
        }
    }

    function handleLogin(event) {
        event.preventDefault();
        const user = els.loginUsername.value.trim();
        const pass = els.loginPassword.value;
        if (user === cfg.ADMIN_USERNAME && pass === cfg.ADMIN_PASSWORD) {
            localStorage.setItem('kinilow_auth', '1');
            localStorage.setItem('kinilow_user', user);
            els.loginForm.reset();
            showAuthenticatedShell();
            showPage('dashboard');
            loadArchives();
        } else {
            showAlert('Username atau password salah.', 'danger');
        }
    }

    function logout() {
        localStorage.removeItem('kinilow_auth');
        localStorage.removeItem('kinilow_user');
        archives = [];
        showLoginShell();
    }

    function isLoggedIn() {
        return localStorage.getItem('kinilow_auth') === '1';
    }

    function showLoginShell() {
        els.loginPage.classList.remove('d-none');
        els.appShell.classList.add('d-none');
        els.authMenu.classList.add('d-none');
        els.authActions.classList.add('d-none');
        location.hash = '';
    }

    function showAuthenticatedShell() {
        els.loginPage.classList.add('d-none');
        els.appShell.classList.remove('d-none');
        els.authMenu.classList.remove('d-none');
        els.authActions.classList.remove('d-none');
        els.currentUser.textContent = 'Login: ' + (localStorage.getItem('kinilow_user') || cfg.ADMIN_USERNAME || 'admin');
    }

    function showPage(page) {
        const allowed = ['dashboard', 'arsip', 'tambah'];
        currentPage = allowed.includes(page) ? page : 'dashboard';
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
            const result = await apiRequest('listArchives');
            archives = Array.isArray(result.data) ? result.data : [];
            renderAll();
            showAlert('Data arsip berhasil dimuat.', 'success', 2500);
        } catch (error) {
            showAlert(error.message || String(error), 'danger');
        } finally {
            setLoading(false);
        }
    }

    async function apiRequest(action, payload) {
        if (!cfg.GAS_WEB_APP_URL || cfg.GAS_WEB_APP_URL.includes('PASTE_URL')) {
            throw new Error('URL Google Apps Script belum diisi di assets/js/config.js.');
        }
        if (!cfg.GAS_API_TOKEN || cfg.GAS_API_TOKEN.includes('ubah-ini')) {
            throw new Error('Token API belum diganti/disamakan di assets/js/config.js dan Google Apps Script.');
        }

        let response;
        if (!payload) {
            const url = new URL(cfg.GAS_WEB_APP_URL);
            url.searchParams.set('action', action);
            url.searchParams.set('token', cfg.GAS_API_TOKEN);
            response = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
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
            throw new Error('Respons Google Apps Script tidak berupa JSON. Pastikan URL Web App memakai akhiran /exec dan sudah dideploy.');
        }

        if (!json.success) {
            throw new Error(json.message || 'Proses gagal.');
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

        els.categoryFilter.value = oldCategory;
        els.yearFilter.value = oldYear;
    }

    function renderArchiveTable() {
        const keyword = els.searchInput.value.toLowerCase().trim();
        const category = els.categoryFilter.value;
        const year = els.yearFilter.value;
        const filtered = archives.filter(item => {
            const haystack = [
                item['ID Arsip'], item['Tanggal Dokumen'], item['Tahun'], item['Kategori'],
                item['Nomor Dokumen'], item['Judul Arsip'], item['Deskripsi'], item['Pengunggah'], item['Status']
            ].join(' ').toLowerCase();
            return (!keyword || haystack.includes(keyword)) &&
                (!category || item['Kategori'] === category) &&
                (!year || item['Tahun'] === year);
        });

        els.archiveTableBody.innerHTML = filtered.map((item, index) => {
            const id = item['ID Arsip'] || '';
            const link = item['Link File'] || '';
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHtml(item['Tanggal Dokumen'] || '-')}</td>
                    <td>${escapeHtml(item['Tahun'] || '-')}</td>
                    <td><span class="badge badge-soft-success">${escapeHtml(item['Kategori'] || '-')}</span></td>
                    <td>${escapeHtml(item['Nomor Dokumen'] || '-')}</td>
                    <td class="fw-semibold">${escapeHtml(item['Judul Arsip'] || '-')}</td>
                    <td><span class="badge text-bg-success">${escapeHtml(item['Status'] || 'Aktif')}</span></td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" type="button" data-action="detail" data-id="${escapeHtml(id)}" title="Detail"><i class="bi bi-eye"></i></button>
                        <button class="btn btn-sm btn-outline-warning" type="button" data-action="edit" data-id="${escapeHtml(id)}" title="Edit"><i class="bi bi-pencil-square"></i></button>
                        ${link ? `<a class="btn btn-sm btn-outline-success" target="_blank" rel="noopener" href="${escapeAttribute(link)}" title="Buka File"><i class="bi bi-box-arrow-up-right"></i></a>` : ''}
                        <button class="btn btn-sm btn-outline-danger" type="button" data-action="delete" data-id="${escapeHtml(id)}" title="Hapus"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>`;
        }).join('');

        els.emptyFilter.classList.toggle('d-none', filtered.length > 0);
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

    function showDetail(id) {
        const item = archives.find(row => String(row['ID Arsip']) === String(id));
        if (!item) {
            showAlert('Arsip tidak ditemukan.', 'danger');
            return;
        }
        const link = item['Link File'] || '';
        els.detailBody.innerHTML = `
            <dl class="row mb-0">
                ${detailRow('ID Arsip', item['ID Arsip'])}
                ${detailRow('Tanggal Input', item['Tanggal Input'])}
                ${detailRow('Tanggal Dokumen', item['Tanggal Dokumen'])}
                ${detailRow('Tahun', item['Tahun'])}
                ${detailRow('Kategori', item['Kategori'])}
                ${detailRow('Nomor Dokumen', item['Nomor Dokumen'])}
                ${detailRow('Judul Arsip', item['Judul Arsip'])}
                ${detailRow('Deskripsi', item['Deskripsi'])}
                ${detailRow('Nama File', item['Nama File'])}
                ${detailRow('Pengunggah', item['Pengunggah'])}
                ${detailRow('Status', item['Status'])}
                <dt class="col-sm-4">File</dt>
                <dd class="col-sm-8">${link ? `<a class="btn btn-sm btn-success" href="${escapeAttribute(link)}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right me-1"></i>Buka File</a>` : '-'}</dd>
            </dl>`;
        detailModal.show();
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

    function showAlert(message, type = 'info', timeout = 4500) {
        const id = 'alert-' + Date.now();
        els.alertArea.innerHTML = `<div id="${id}" class="alert alert-${type} alert-dismissible fade show" role="alert">${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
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

    function escapeAttribute(value) {
        return escapeHtml(value).replaceAll('`', '&#096;');
    }
})();
