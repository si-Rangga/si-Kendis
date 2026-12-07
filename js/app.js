// js/app.js
const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const btnRefreshDashboard = document.getElementById('btn-refresh-dashboard');
const btnRefreshTax = document.getElementById('btn-refresh-tax');
const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
const appSidebar = document.getElementById('app-sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const userInfo = document.getElementById('user-info');
const globalErr = document.getElementById('global-alert-error');
const globalOk = document.getElementById('global-alert-success');

// Tab & Form elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const filterPeruntukan = document.getElementById('filter-peruntukan');
const btnToggleVehicleForm = document.getElementById('btn-toggle-vehicle-form');
const btnCancelVehicle = document.getElementById('btn-cancel-vehicle');
const vehicleForm = document.getElementById('vehicle-form');
const btnToggleMutationForm = document.getElementById('btn-toggle-mutation-form');
const btnCancelMutation = document.getElementById('btn-cancel-mutation');
const mutationForm = document.getElementById('mutation-form');
const mJenisMutasi = document.getElementById('m-jenis-mutasi');
const wrapMUserBaru = document.getElementById('wrap-m-user-baru');
const mUserBaru = document.getElementById('m-user-baru');
const mPeruntukan = document.getElementById('m-peruntukan');
const mStatus = document.getElementById('m-status');
const mPoolInfo = document.getElementById('m-pool-info');
const btnSaveMutation = document.getElementById('btn-save-mutation');
const btnToggleUserForm = document.getElementById('btn-toggle-user-form');
const btnCancelUser = document.getElementById('btn-cancel-user');
const userForm = document.getElementById('user-form');
const taxPaymentForm = document.getElementById('tax-payment-form');
const btnCancelTax = document.getElementById('btn-cancel-tax');
const btnToggleServiceForm = document.getElementById('btn-toggle-service-form');
const btnCancelService = document.getElementById('btn-cancel-service');
const serviceForm = document.getElementById('service-form');
const btnToggleLoanForm = document.getElementById('btn-toggle-loan-form');
const btnCancelLoan = document.getElementById('btn-cancel-loan');
const loanForm = document.getElementById('loan-form');

// State cache (pakai satu nama konsisten: cacheAllUsers)
let cacheVehicles = [];
let cacheUsers = [];
let cacheAllUsers = [];
let cacheMutations = [];
let cacheServices = [];
let cacheLoans = [];
let cacheTaxAlerts = [];
const compressedBastFiles = { 1: null, 2: null, 3: null };
let compressedTaxFile = null;
const compressedServiceFiles = { nota1: null, nota2: null, nota3: null, awal: null, proses: null, selesai: null };
const compressedLoanFiles = { sebelum1: null, sebelum2: null, sebelum3: null, sesudah1: null, sesudah2: null, sesudah3: null };
const BAST_GDRIVE_FOLDER_ID = '1ogYN1ccmUCIvZRfvCYjLWPBhfesKH_fF';

function showNotice(type, msg) {
  globalErr.classList.add('hidden');
  globalOk.classList.add('hidden');
  if (!msg) return;
  if (type === 'error') {
    globalErr.textContent = msg;
    globalErr.classList.remove('hidden');
  } else {
    globalOk.textContent = msg;
    globalOk.classList.remove('hidden');
  }
}

function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('hidden');
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('hidden');
}

// Tutup modal lewat tombol X
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
});

// Tutup modal saat klik area gelap di luar kotak modal
document.querySelectorAll('.modal-overlay').forEach((overlay) => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.add('hidden');
  });
});

// Tutup semua modal dengan tombol ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay').forEach((el) => el.classList.add('hidden'));
  }
});

function showLogin() {
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
}

function showDashboard(user) {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  userInfo.textContent = `${user.nama} (${user.role})`;
  showNotice(null, '');
  loadAllData();
}

function renderBadge(level) {
  if (level === 'OVERDUE') return '<span class="badge badge-overdue">Terlewat</span>';
  if (level === 'KRITIS') return '<span class="badge badge-kritis">Kritis (≤7 Hari)</span>';
  return '<span class="badge badge-peringatan">Peringatan (≤30 Hari)</span>';
}

function formatDays(days) {
  if (days < 0) return `Lewat ${Math.abs(days)} hari`;
  if (days === 0) return 'Hari ini';
  return `${days} hari lagi`;
}

function formatDateInput(val) {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val).slice(0, 10);
  return d.toISOString().slice(0, 10);
}

async function loadAllData() {
  showNotice(null, '');
  try {
    const [vehiclesRes, alertsRes, usersRes, mutationsRes, allUsersRes, servicesRes, loansRes] = await Promise.all([
      Api.getVehicles().catch((e) => { console.error('getVehicles:', e); return []; }),
      Api.getTaxAlerts(30).catch((e) => { console.error('getTaxAlerts:', e); return []; }),
      Api.getUsers().catch((e) => { console.error('getUsers:', e); return []; }),
      Api.getMutations().catch((e) => { console.error('getMutations:', e); return []; }),
      Api.getAllUsers().catch((e) => { console.error('getAllUsers:', e); return []; }),
      Api.getServices().catch((e) => { console.error('getServices:', e); return []; }),
      Api.getLoans().catch((e) => { console.error('getLoans:', e); return []; })
    ]);

    cacheVehicles = Array.isArray(vehiclesRes) ? vehiclesRes : [];
    cacheUsers = Array.isArray(usersRes) ? usersRes : [];
    cacheMutations = Array.isArray(mutationsRes) ? mutationsRes : [];
    cacheAllUsers = Array.isArray(allUsersRes) ? allUsersRes : [];
    cacheServices = Array.isArray(servicesRes) ? servicesRes : [];
    cacheLoans = Array.isArray(loansRes) ? loansRes : [];
    cacheTaxAlerts = Array.isArray(alertsRes) ? alertsRes : [];

    renderSummaryAndAlerts(cacheVehicles, cacheTaxAlerts);
    populateUserDropdowns(cacheUsers);
    populateMutationVehicleDropdown(cacheVehicles);
    populateServiceVehicleDropdown(cacheVehicles);
    populateLoanVehicleDropdown(cacheVehicles);
    renderVehiclesTable();
    renderMutationsTable(cacheMutations);
    renderUsersTable(cacheAllUsers);
    renderServicesTable(cacheServices);
    renderLoansTable(cacheLoans);
    renderReportPreview();
  } catch (err) {
    showNotice('error', err.message || 'Gagal memuat data.');
  }
}

function setNavBadge(id, count) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = count;
  el.classList.toggle('hidden', !count || count <= 0);
}

function parseLoanDueDate(loan) {
  if (loan.Tambahan_Waktu) {
    const d = new Date(formatDateInput(loan.Tambahan_Waktu) + 'T00:00:00');
    if (!isNaN(d.getTime())) return d;
  }
  if (loan.Tgl_Kembali_Rencana) {
    const d = new Date(formatDateInput(loan.Tgl_Kembali_Rencana) + 'T00:00:00');
    if (!isNaN(d.getTime())) return d;
  }
  if (!loan.Tgl_Pinjam) return null;
  const start = new Date(formatDateInput(loan.Tgl_Pinjam) + 'T00:00:00');
  if (isNaN(start.getTime())) return null;

  const lamaStr = String(loan.Lama_Peminjaman || '').trim().toLowerCase();
  const numMatch = lamaStr.match(/(\d+)/);
  const num = numMatch ? parseInt(numMatch[1], 10) : 1;

  if (lamaStr.includes('jam')) {
    const extraDays = num >= 24 ? Math.ceil(num / 24) : 0;
    start.setDate(start.getDate() + extraDays);
  } else {
    start.setDate(start.getDate() + Math.max(num, 1));
  }
  return start;
}

function computeLoanAlerts(loans) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const alerts = [];

  loans.forEach((l) => {
    if (!['Disetujui', 'Sedang_Dipakai'].includes(l.Status)) return;
    const dueDate = parseLoanDueDate(l);
    if (!dueDate) return;

    const sisaHari = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
    if (sisaHari <= 1) {
      let level = 'PERINGATAN';
      if (sisaHari < 0) level = 'OVERDUE';
      else if (sisaHari === 0) level = 'KRITIS';
      alerts.push({
        loan: l,
        dueDateStr: formatDateInput(dueDate),
        sisaHari,
        level
      });
    }
  });

  alerts.sort((a, b) => a.sisaHari - b.sisaHari);
  return alerts;
}

function renderLoanAlerts(loanAlerts) {
  const card = document.getElementById('loan-alerts-card');
  const tbody = document.getElementById('loan-alerts-body');
  if (!card || !tbody) return;

  if (!loanAlerts.length) {
    card.classList.add('hidden');
    card.classList.remove('has-overdue');
    tbody.innerHTML = '';
    return;
  }

  const hasOverdue = loanAlerts.some((a) => a.level === 'OVERDUE');
  card.classList.remove('hidden');
  card.classList.toggle('has-overdue', hasOverdue);

  tbody.innerHTML = loanAlerts
    .map((item) => {
      const l = item.loan;
      const v = cacheVehicles.find((vh) => vh.ID_Kendaraan === l.ID_Kendaraan);
      const unitLabel = v ? `${v.Merk_Type || '-'} (${v.Nopol_Merah || '-'})` : (l.ID_Kendaraan || '-');
      const badge =
        item.level === 'OVERDUE'
          ? '<span class="badge badge-overdue">Terlewat</span>'
          : item.level === 'KRITIS'
            ? '<span class="badge badge-kritis">Jatuh Tempo Hari Ini</span>'
            : '<span class="badge badge-peringatan">Besok (≤1 Hari)</span>';

      return `
        <tr>
          <td>${badge}</td>
          <td><strong>${formatDays(item.sisaHari)}</strong></td>
          <td>${l.ID_Peminjaman}</td>
          <td><strong>${l.Nama_Peminjam || '-'}</strong><br><small>${l.Divisi_Peminjam || '-'}</small></td>
          <td>${unitLabel}</td>
          <td>${formatDateInput(l.Tgl_Pinjam) || '-'} <br><small>${l.Lama_Peminjaman || '-'}</small></td>
          <td><strong>${item.dueDateStr}</strong></td>
          <td>
            <button type="button" class="btn btn-primary btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'return')">Kembalikan</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'extend')">Perpanjang</button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function printRecordForm(title, subtitle, rows, leftSigner, rightSigner) {
  const win = window.open('', '_blank', 'width=850,height=700');
  if (!win) {
    alert('Popup cetak diblokir browser. Izinkan popup untuk mencetak formulir.');
    return;
  }

  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <th style="width:34%; text-align:left; background:#f8fafc; padding:8px 12px; border:1px solid #cbd5e1;">${label}</th>
          <td style="padding:8px 12px; border:1px solid #cbd5e1;">${value || '-'}</td>
        </tr>
      `
    )
    .join('');

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  win.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #1e293b; margin: 28px; font-size: 13px; }
        .doc-header { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #067ac1; padding-bottom: 12px; margin-bottom: 18px; }
        .doc-header img { width: 54px; height: 54px; object-fit: contain; }
        .doc-title { font-size: 17px; font-weight: 700; color: #067ac1; margin: 0; }
        .doc-sub { font-size: 12px; color: #475569; margin: 2px 0 0; }
        .form-heading { text-align: center; margin: 14px 0 16px; }
        .form-heading h2 { margin: 0; font-size: 16px; text-transform: uppercase; letter-spacing: 0.5px; }
        .form-heading p { margin: 4px 0 0; font-size: 12px; color: #475569; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        .sign-grid { display: flex; justify-content: space-between; margin-top: 32px; gap: 24px; }
        .sign-box { width: 42%; text-align: center; }
        .sign-space { height: 68px; }
        .sign-name { font-weight: 700; text-decoration: underline; }
        @media print { body { margin: 14mm; } }
      </style>
    </head>
    <body>
      <div class="doc-header">
        <img src="tut-wuri-handayani.svg" alt="Logo" />
        <div>
          <div class="doc-title">si-Kendis</div>
          <div class="doc-sub">Sistem Informasi Manajemen Kendaraan Dinas</div>
        </div>
      </div>
      <div class="form-heading">
        <h2>${title}</h2>
        <p>${subtitle || ''}</p>
      </div>
      <table>${rowsHtml}</table>
      <div style="text-align:right; font-size:12px; margin-bottom:8px;">Dicetak pada: ${todayStr}</div>
      <div class="sign-grid">
        <div class="sign-box">
          <div>${leftSigner.role}</div>
          <div class="sign-space"></div>
          <div class="sign-name">${leftSigner.name || '( ............................ )'}</div>
        </div>
        <div class="sign-box">
          <div>${rightSigner.role}</div>
          <div class="sign-space"></div>
          <div class="sign-name">${rightSigner.name || '( ............................ )'}</div>
        </div>
      </div>
      <script>
        window.onload = function () { window.print(); };
      </script>
    </body>
    </html>
  `);
  win.document.close();
}

window.printMutationForm = function (idMutasi) {
  const m = cacheMutations.find((item) => item.ID_Mutasi === idMutasi);
  if (!m) return;
  const v = cacheVehicles.find((vh) => vh.ID_Kendaraan === m.ID_Kendaraan);
  const unitInfo = v ? `${v.Merk_Type || '-'} (${v.Nopol_Merah || '-'})` : m.ID_Kendaraan;
  const isPoolReturn = m.Jenis_Mutasi === 'Kembali_Pool' || (!m.ID_User_Baru && !m.Nama_Pengguna_Baru);

  printRecordForm(
    'Formulir Berita Acara Serah Terima (Mutasi)',
    `ID Mutasi: ${m.ID_Mutasi} | No. BAST: ${m.No_BAST || '-'}`,
    [
      ['ID Mutasi', m.ID_Mutasi],
      ['Tanggal Efektif', formatDateInput(m.Tgl_Efektif) || '-'],
      ['Nomor BAST', m.No_BAST || '-'],
      ['Kendaraan', unitInfo],
      ['Pengguna Lama', `${m.Nama_Pengguna_Lama || '-'} (${m.Unit_Lama || '-'})`],
      ['Pengguna Baru', isPoolReturn ? 'Pool / Operasional (Operasional_Pool)' : `${m.Nama_Pengguna_Baru || '-'} (${m.Unit_Baru || '-'})`],
      ['Keterangan', m.Keterangan || '-'],
      ['Dicatat Oleh (Admin)', m.Dicatat_Oleh || '-']
    ],
    { role: 'Penerima / Pemegang Baru', name: isPoolReturn ? 'Pengelola Pool' : (m.Nama_Pengguna_Baru || '') },
    { role: 'Admin Pencatat', name: m.Dicatat_Oleh || '' }
  );
};

window.printServiceForm = function (idServis) {
  const s = cacheServices.find((item) => item.ID_Servis === idServis);
  if (!s) return;
  const v = cacheVehicles.find((vh) => vh.ID_Kendaraan === s.ID_Kendaraan);
  const unitInfo = v ? `${v.Merk_Type || '-'} (${v.Nopol_Merah || '-'})` : s.ID_Kendaraan;
  const dicatatOleh = s.Dicatat_Oleh || s.Nama_User || s.Nama_Pelapor || s.Approved_By || '-';

  printRecordForm(
    'Formulir Pencatatan Servis Kendaraan Dinas',
    `ID Servis: ${s.ID_Servis} | Status: ${s.Status || '-'}`,
    [
      ['ID Servis', s.ID_Servis],
      ['Kendaraan', unitInfo],
      ['Jenis Servis', s.Jenis_Servis || '-'],
      ['Nama Bengkel', s.Nama_Bengkel || '-'],
      ['Tanggal Masuk', formatDateInput(s.Tgl_Masuk) || '-'],
      ['Tanggal Selesai', formatDateInput(s.Tgl_Selesai) || '-'],
      ['Odometer / KM', `${Number(s.KM_Saat_Servis || 0).toLocaleString('id-ID')} km`],
      ['Uraian Servis', s.Uraian_Servis || '-'],
      ['Part / Suku Cadang', s.Nama_Part || '-'],
      ['Biaya Servis', `Rp ${Number(s.Biaya_Servis || 0).toLocaleString('id-ID')}`],
      ['Keterangan', s.Keterangan || '-'],
      ['Dicatat Oleh (Admin)', dicatatOleh]
    ],
    { role: 'Pengguna / Pengemudi', name: s.Nama_Pengguna || '' },
    { role: 'Admin Pencatat', name: dicatatOleh }
  );
};

window.printLoanForm = function (idPeminjaman) {
  const l = cacheLoans.find((item) => item.ID_Peminjaman === idPeminjaman);
  if (!l) return;
  const v = cacheVehicles.find((vh) => vh.ID_Kendaraan === l.ID_Kendaraan);
  const merkUnit = v ? (v.Merk_Type || '-') : (l.ID_Kendaraan || 'Belum dipilih');
  const nopolUnit = v ? (v.Nopol_Merah || v.Nopol_Khusus || '-') : '-';
  const adminName = l.Approved_By || l.Dicatat_Oleh || '-';

  printRecordForm(
    'Formulir Peminjaman Kendaraan Dinas Operasional',
    `ID Peminjaman: ${l.ID_Peminjaman} | Status: ${l.Status || '-'}`,
    [
      ['ID Peminjaman', l.ID_Peminjaman],
      ['Nama Peminjam', l.Nama_Peminjam || '-'],
      ['Unit Kerja', l.Divisi_Peminjam || '-'],
      ['Keperluan / Tujuan', l.Keperluan || l.Tujuan || '-'],
      ['Jenis Kendaraan Diminta', (l.Req_Jenis_Kendaraan || '-').replace('_', ' ')],
      ['Jumlah Penumpang', l.Jumlah_Penumpang || '-'],
      ['Tanggal Peminjaman', formatDateInput(l.Tgl_Pinjam) || '-'],
      ['Lama Peminjaman', l.Lama_Peminjaman || '-'],
      ['Tambahan Waktu', formatDateInput(l.Tambahan_Waktu) || '-'],
      ['Merk / Type Kendaraan', merkUnit],
      ['Nomor Polisi (Nopol)', nopolUnit],
      ['Kondisi Sebelum', l.Kondisi_Sebelum || '-'],
      ['Tanggal Kembali', formatDateInput(l.Tgl_Kembali_Aktual) || '-'],
      ['Kondisi Sesudah', l.Kondisi_Kembali || '-'],
      ['Admin Pencatat', adminName]
    ],
    { role: 'Peminjam', name: l.Nama_Peminjam || '' },
    { role: 'Admin Pencatat', name: adminName }
  );
};

window.printTaxAlertForm = function (idKendaraan, nopol, merkTipe, jenisPajak, tglJatuhTempo, namaPengguna) {
  const currentUser = AuthStore.getUser();
  const adminName = currentUser ? currentUser.nama : '-';
  const labelJenis = jenisPajak === 'STNK_5Thn' ? 'STNK 5 Tahunan' : 'Pajak Tahunan';

  printRecordForm(
    'Formulir Perpanjangan Pajak / STNK Kendaraan Dinas',
    `ID Kendaraan: ${idKendaraan} | Jenis: ${labelJenis}`,
    [
      ['ID Kendaraan', idKendaraan],
      ['Nomor Polisi', nopol || '-'],
      ['Merk / Tipe', merkTipe || '-'],
      ['Jenis Pajak', labelJenis],
      ['Jatuh Tempo Lama', formatDateInput(tglJatuhTempo) || '-'],
      ['Pengguna / Pemegang', namaPengguna || '-'],
      ['Admin Pencatat', adminName]
    ],
    { role: 'Pengguna / Pemegang', name: namaPengguna || '' },
    { role: 'Admin Pencatat', name: adminName }
  );
};

function printCurrentTaxPaymentForm() {
  const currentUser = AuthStore.getUser();
  const adminName = currentUser ? currentUser.nama : '-';
  const idKendaraan = document.getElementById('t-id-kendaraan').value || '-';
  const infoKendaraan = document.getElementById('t-info-kendaraan').value || '-';
  const tglLama = document.getElementById('t-tgl-lama').value || '-';
  const tglBaru = document.getElementById('t-tgl-baru').value || '-';
  const tglTahunanIkut = document.getElementById('t-tgl-tahunan-ikut').value || '';
  const tglBayar = document.getElementById('t-tgl-bayar').value || '-';
  const biaya = Number(document.getElementById('t-biaya').value || 0);
  const v = cacheVehicles.find((item) => item.ID_Kendaraan === idKendaraan);
  const namaPengguna = v ? (v.Nama_Pengguna || '-') : '-';

  const rows = [
    ['ID Kendaraan', idKendaraan],
    ['Kendaraan & Jenis Pajak', infoKendaraan],
    ['Pengguna / Pemegang', namaPengguna],
    ['Jatuh Tempo Lama', tglLama],
    ['Jatuh Tempo Baru', tglBaru]
  ];
  if (tglTahunanIkut) {
    rows.push(['Jatuh Tempo Pajak Tahunan Baru', tglTahunanIkut]);
  }
  rows.push(
    ['Tanggal Bayar', tglBayar],
    ['Biaya Pajak', `Rp ${biaya.toLocaleString('id-ID')}`],
    ['Admin Pencatat', adminName]
  );

  printRecordForm(
    'Formulir Pencatatan Perpanjangan Pajak / STNK',
    `ID Kendaraan: ${idKendaraan} | Tgl Bayar: ${tglBayar}`,
    rows,
    { role: 'Pengguna / Pemegang', name: namaPengguna !== '-' ? namaPengguna : '' },
    { role: 'Admin Pencatat', name: adminName }
  );
}

const btnPrintTaxForm = document.getElementById('btn-print-tax-form');
if (btnPrintTaxForm) {
  btnPrintTaxForm.addEventListener('click', printCurrentTaxPaymentForm);
}

function setStatText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderSummaryAndAlerts(vehicles, alerts) {
  const activeVehicles = vehicles.filter((v) => v.Status !== 'Dihapus');
  const availableCount = activeVehicles.filter((v) => v.Status === 'Tersedia').length;
  const borrowedCount = activeVehicles.filter((v) => v.Status === 'Dipinjam').length;
  const serviceVehicleCount = activeVehicles.filter((v) => ['Servis', 'Rusak_Berat'].includes(v.Status)).length;

  setStatText('stat-total-vehicles', activeVehicles.length);
  setStatText('stat-available-vehicles', availableCount);
  setStatText('stat-borrowed-vehicles', borrowedCount);
  setStatText('stat-service-vehicles', serviceVehicleCount);
  setStatText('stat-tax-alerts', alerts.length);

  // Ringkasan Servis Kendaraan (semua status)
  const srvProses = cacheServices.filter((s) => s.Status === 'Proses').length;
  const srvSelesai = cacheServices.filter((s) => s.Status === 'Selesai').length;
  setStatText('stat-services-total', cacheServices.length);
  setStatText('stat-services-proses', srvProses);
  setStatText('stat-services-selesai', srvSelesai);

  // Ringkasan Peminjaman Kendaraan (semua status)
  const loanPending = cacheLoans.filter((l) => l.Status === 'Pending').length;
  const loanApproved = cacheLoans.filter((l) => l.Status === 'Disetujui').length;
  const loanActive = cacheLoans.filter((l) => l.Status === 'Sedang_Dipakai').length;
  const loanDone = cacheLoans.filter((l) => l.Status === 'Selesai').length;
  const loanRejected = cacheLoans.filter((l) => l.Status === 'Ditolak').length;
  setStatText('stat-loans-total', cacheLoans.length);
  setStatText('stat-loans-pending', loanPending);
  setStatText('stat-loans-approved', loanApproved);
  setStatText('stat-loans-active', loanActive);
  setStatText('stat-loans-done', loanDone);
  setStatText('stat-loans-rejected', loanRejected);

  // Peringatan Peminjaman (Jatuh Tempo / Terlewat) & Badge Sidebar
  const loanAlerts = computeLoanAlerts(cacheLoans);
  setStatText('stat-loan-alerts', loanAlerts.length);
  setNavBadge('nav-badge-tax', alerts.length);
  setNavBadge('nav-badge-loans', loanAlerts.length);
  renderLoanAlerts(loanAlerts);

  // Ringkasan Data User & Mutasi
  const activeUsersCount = cacheAllUsers.filter((u) => String(u.Status_Aktif).toUpperCase() === 'TRUE' || u.Status_Aktif === true).length;
  setStatText('stat-users-summary', `${activeUsersCount} / ${cacheAllUsers.length}`);
  setStatText('stat-mutations-total', cacheMutations.length);

  const tbody = document.getElementById('tax-alerts-body');
  if (!alerts.length) {
    tbody.innerHTML = '<tr><td colspan="8">Tidak ada kendaraan yang mendekati jatuh tempo pajak dalam 30 hari.</td></tr>';
    return;
  }

  tbody.innerHTML = alerts
    .map((item) => {
      const jenisPajak = item.Jenis_Pajak === 'STNK_5Thn' ? 'STNK 5 Tahunan' : 'Pajak Tahunan';
      return `
        <tr>
          <td>${renderBadge(item.Level)}</td>
          <td><strong>${formatDays(item.Sisa_Hari)}</strong></td>
          <td>${item.Nopol_Merah || '-'}</td>
          <td>${item.Merk_Type || '-'}</td>
          <td>${jenisPajak}</td>
          <td>${item.Tgl_Jatuh_Tempo || '-'}</td>
          <td>${item.Nama_Pengguna || '-'}</td>
          <td>
            <button type="button" class="btn btn-accent btn-sm"
              onclick="openTaxPaymentForm('${item.ID_Kendaraan}', '${item.Nopol_Merah || item.ID_Kendaraan}', '${item.Jenis_Pajak}', '${item.Tgl_Jatuh_Tempo}')">
              Catat Perpanjangan
            </button>
            <button type="button" class="btn btn-secondary btn-sm"
              onclick="printTaxAlertForm('${item.ID_Kendaraan}', '${(item.Nopol_Merah || '').replace(/'/g, "\\'")}', '${(item.Merk_Type || '').replace(/'/g, "\\'")}', '${item.Jenis_Pajak}', '${item.Tgl_Jatuh_Tempo}', '${(item.Nama_Pengguna || '').replace(/'/g, "\\'")}')">
              Cetak
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function populateUserDropdowns(users) {
  const vSelect = document.getElementById('v-user-pengguna');
  const mSelect = document.getElementById('m-user-baru');
  const options = users
    .map((u) => `<option value="${u.ID_User}">${u.Nama_Lengkap} — ${u.Unit_Kerja || '-'}</option>`)
    .join('');

  if (vSelect) vSelect.innerHTML = '<option value="">-- Pilih Pegawai / Pool --</option>' + options;
  if (mSelect) mSelect.innerHTML = '<option value="">-- Pilih Pegawai Baru --</option>' + options;
}

function populateMutationVehicleDropdown(vehicles) {
  const mSelect = document.getElementById('m-kendaraan');
  if (!mSelect) return;
  const active = vehicles.filter((v) => v.Status !== 'Dihapus');
  mSelect.innerHTML =
    '<option value="">-- Pilih Kendaraan --</option>' +
    active
      .map(
        (v) =>
          `<option value="${v.ID_Kendaraan}">${v.Nopol_Merah || v.ID_Kendaraan} — ${v.Merk_Type || '-'} (Saat ini: ${v.Nama_Pengguna || '-'})</option>`
      )
      .join('');
}

function renderVehiclesTable() {
  const tbody = document.getElementById('vehicles-body');
  if (!tbody) return;
  const peruntukanVal = filterPeruntukan ? filterPeruntukan.value : '';

  const rows = cacheVehicles.filter((v) => {
    if (v.Status === 'Dihapus') return false;
    if (peruntukanVal && v.Peruntukan !== peruntukanVal) return false;
    return true;
  });

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="9">Belum ada data kendaraan sesuai filter.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map(
      (v) => `
      <tr>
        <td>${v.ID_Kendaraan}</td>
        <td><strong>${v.Nopol_Merah || '-'}</strong></td>
        <td>${v.Merk_Type || '-'}</td>
        <td>${v.Peruntukan || '-'}</td>
        <td>${v.Nama_Pengguna || '-'} <br><small>${v.Unit_Pengguna || ''}</small></td>
        <td>${formatDateInput(v.Tgl_Pajak_Tahunan) || '-'}</td>
        <td>${Number(v.Odometer_Terakhir || 0).toLocaleString('id-ID')} km</td>
        <td>${v.Status || '-'}</td>
        <td>
          <button type="button" class="btn btn-secondary btn-sm" onclick="openEditVehicle('${v.ID_Kendaraan}')">Edit</button>
          <button type="button" class="btn btn-accent btn-sm" onclick="jumpToMutation('${v.ID_Kendaraan}')">Mutasi</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function toDisplayImageUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (fileMatch) return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1200`;
  const idMatch = trimmed.match(/drive\.google\.com\/.*[?&]id=([^&]+)/i);
  if (idMatch) return `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1200`;
  return trimmed;
}

function parseMultiImageUrls(rawValues, maxItems = 4) {
  const urls = [];
  const list = rawValues.filter((v) => typeof v === 'string' && v.trim() !== '');

  for (const raw of list) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (item && String(item).trim()) urls.push(String(item).trim());
          });
          continue;
        }
      } catch (_) {
        // fallback ke pemisahan baris/koma
      }
    }
    trimmed
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((u) => urls.push(u));
  }

  return [...new Set(urls)].slice(0, maxItems);
}

function extractBastUrls(m) {
  return parseMultiImageUrls(
    [
      m.File_BAST_URL,
      m.Dokumen_BAST_URL,
      m.Bast_URL,
      m.Dokumentasi_BAST,
      m.File_BAST_1_URL,
      m.File_BAST_2_URL,
      m.File_BAST_3_URL
    ],
    3
  );
}

window.openBastImageViewer = function (displayUrl, originalUrl, label) {
  const titleEl = document.getElementById('bast-viewer-title');
  const imgEl = document.getElementById('bast-viewer-img');
  const linkEl = document.getElementById('bast-viewer-link');

  if (titleEl) titleEl.textContent = label || 'Dokumentasi BAST';
  if (imgEl) imgEl.src = displayUrl;
  if (linkEl) linkEl.href = originalUrl || displayUrl;
  openModal('modal-bast-viewer');
};

function renderMutationsTable(mutations) {
  const tbody = document.getElementById('mutations-body');
  if (!tbody) return;
  if (!mutations.length) {
    tbody.innerHTML = '<tr><td colspan="9">Belum ada data mutasi pengguna.</td></tr>';
    return;
  }

  tbody.innerHTML = [...mutations]
    .reverse()
    .map((m) => {
      const isPoolReturn = m.Jenis_Mutasi === 'Kembali_Pool' || (!m.ID_User_Baru && !m.Nama_Pengguna_Baru);
      const penerimaLabel = isPoolReturn ? 'Pool / Operasional' : (m.Nama_Pengguna_Baru || '-');
      const unitBaruLabel = isPoolReturn ? 'Operasional_Pool' : (m.Unit_Baru || '');
      const bastUrls = extractBastUrls(m);
      const bastThumbsHtml = bastUrls.length
        ? `<div class="bast-thumb-list">${bastUrls
            .map((origUrl, idx) => {
              const dispUrl = toDisplayImageUrl(origUrl);
              const safeDisp = dispUrl.replace(/'/g, "\\'");
              const safeOrig = origUrl.replace(/'/g, "\\'");
              const label = `Dokumentasi BAST ${m.No_BAST || m.ID_Mutasi} — Halaman ${idx + 1}`;
              const safeLabel = label.replace(/'/g, "\\'");
              return `
                <button type="button" class="bast-thumb-btn" onclick="openBastImageViewer('${safeDisp}', '${safeOrig}', '${safeLabel}')" title="Klik untuk memperbesar Halaman ${idx + 1}">
                  <img src="${dispUrl}" alt="BAST Hal ${idx + 1}" loading="lazy" />
                  <span>Hal ${idx + 1}</span>
                </button>
              `;
            })
            .join('')}</div>`
        : '-';
      return `
      <tr>
        <td>${m.ID_Mutasi}</td>
        <td>${formatDateInput(m.Tgl_Efektif) || '-'}</td>
        <td>${m.ID_Kendaraan}</td>
        <td>${m.Nama_Pengguna_Lama || '-'} <br><small>${m.Unit_Lama || ''}</small></td>
        <td><strong>${penerimaLabel}</strong> <br><small>${unitBaruLabel}</small></td>
        <td>${m.No_BAST || '-'}</td>
        <td>${bastThumbsHtml}</td>
        <td>${m.Dicatat_Oleh || '-'}</td>
        <td>
          <button type="button" class="btn btn-secondary btn-sm" onclick="printMutationForm('${m.ID_Mutasi}')">Cetak</button>
        </td>
      </tr>
    `;
    })
    .join('');
}

function renderUsersTable(usersList) {
  const tbody = document.getElementById('users-body');
  if (!tbody) return;
  const list = Array.isArray(usersList) ? usersList : cacheAllUsers;

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7">Belum ada data user.</td></tr>';
    return;
  }

  tbody.innerHTML = list
    .map(
      (u) => `
      <tr>
        <td>${u.ID_User}</td>
        <td><strong>${u.Nama_Lengkap}</strong><br><small>${u.NIP_NIK || ''}</small></td>
        <td>${u.Unit_Kerja || '-'}</td>
        <td>${u.Username}</td>
        <td>${u.Role}</td>
        <td>${u.Status_Aktif ? 'Aktif' : 'Nonaktif'}</td>
        <td>
          <button type="button" class="btn btn-secondary btn-sm" onclick="openEditUser('${u.ID_User}')">Edit</button>
        </td>
      </tr>
    `
    )
    .join('');
}

window.openEditVehicle = function (idKendaraan) {
  const v = cacheVehicles.find((item) => item.ID_Kendaraan === idKendaraan);
  if (!v) return;

  document.getElementById('vehicle-form-title').textContent = `Edit Kendaraan (${v.ID_Kendaraan})`;
  document.getElementById('v-id-kendaraan').value = v.ID_Kendaraan;
  document.getElementById('v-peruntukan').value = v.Peruntukan || 'Operasional_Pool';
  document.getElementById('v-jenis').value = v.Jenis_Kendaraan || 'Roda_4';
  document.getElementById('v-merk').value = v.Merk_Type || '';
  document.getElementById('v-tahun').value = v.Thn_Perolehan || '';
  document.getElementById('v-nopol-merah').value = v.Nopol_Merah || '';
  document.getElementById('v-nopol-khusus').value = v.Nopol_Khusus || '';
  document.getElementById('v-no-rangka').value = v.No_Rangka || '';
  document.getElementById('v-no-mesin').value = v.No_Mesin || '';
  document.getElementById('v-pajak-tahunan').value = formatDateInput(v.Tgl_Pajak_Tahunan);
  document.getElementById('v-stnk-5thn').value = formatDateInput(v.Tgl_STNK_5Thn);
  document.getElementById('v-odometer').value = v.Odometer_Terakhir || 0;
  document.getElementById('v-user-pengguna').value = v.ID_User_Pengguna || '';
  document.getElementById('v-status').value = v.Status || 'Tersedia';
  document.getElementById('v-keterangan').value = v.Keterangan || '';
  openModal('modal-vehicle');
};

function findPoolUser() {
  const candidates = [...cacheUsers, ...cacheAllUsers.filter((u) => u.Status_Aktif !== false)];
  return (
    candidates.find(
      (u) =>
        /pool/i.test(u.Username || '') ||
        /pool/i.test(u.Nama_Lengkap || '') ||
        /pool/i.test(u.Unit_Kerja || '')
    ) || null
  );
}

function syncMutationModeUI() {
  const isReturnToPool = mJenisMutasi && mJenisMutasi.value === 'Kembali_Pool';
  if (wrapMUserBaru) wrapMUserBaru.classList.toggle('hidden', isReturnToPool);
  if (mUserBaru) {
    mUserBaru.required = !isReturnToPool;
    if (isReturnToPool) mUserBaru.value = '';
  }
  if (mPeruntukan) {
    mPeruntukan.value = isReturnToPool ? 'Operasional_Pool' : 'Jabatan';
  }
  if (mStatus) {
    mStatus.value = isReturnToPool ? 'Tersedia' : 'Dipinjam';
  }
  if (mPoolInfo) {
    mPoolInfo.classList.toggle('hidden', !isReturnToPool);
    if (isReturnToPool) {
      const poolUser = findPoolUser();
      mPoolInfo.innerHTML = poolUser
        ? `Kendaraan akan dikembalikan ke Pool (<strong>${poolUser.Nama_Lengkap}</strong>): peruntukan menjadi <strong>Operasional_Pool</strong> dan status unit menjadi <strong>Tersedia</strong>.`
        : 'Kendaraan akan dikembalikan ke Pool: peruntukan menjadi <strong>Operasional_Pool</strong>, pemegang dikosongkan, dan status unit menjadi <strong>Tersedia</strong>.';
    }
  }
  if (btnSaveMutation) {
    btnSaveMutation.textContent = isReturnToPool ? 'Kembalikan ke Pool' : 'Proses Mutasi';
  }
}

if (mJenisMutasi) {
  mJenisMutasi.addEventListener('change', syncMutationModeUI);
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function clearBastSlot(page) {
  compressedBastFiles[page] = null;
  const fileEl = document.getElementById(`m-bast-file-${page}`);
  const imgEl = document.getElementById(`m-bast-preview-img-${page}`);
  const infoEl = document.getElementById(`m-bast-size-info-${page}`);
  const wrapEl = document.getElementById(`m-bast-preview-wrap-${page}`);
  if (fileEl) fileEl.value = '';
  if (imgEl) imgEl.removeAttribute('src');
  if (infoEl) infoEl.textContent = '';
  if (wrapEl) wrapEl.classList.add('hidden');
}

function clearBastFileInput() {
  [1, 2, 3].forEach(clearBastSlot);
}

function compressImageToJpg(file, maxDimension = 1280, initialQuality = 0.75) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        const scale = maxDimension / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      let quality = initialQuality;
      let dataUrl = canvas.toDataURL('image/jpeg', quality);
      let base64 = dataUrl.split(',')[1] || '';
      let compressedSize = Math.round((base64.length * 3) / 4);

      if (compressedSize > 250 * 1024) {
        quality = 0.62;
        dataUrl = canvas.toDataURL('image/jpeg', quality);
        base64 = dataUrl.split(',')[1] || '';
        compressedSize = Math.round((base64.length * 3) / 4);
      }

      resolve({
        base64,
        dataUrl,
        width,
        height,
        originalSize: file.size,
        compressedSize
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca file gambar BAST.'));
    };
    img.src = objectUrl;
  });
}

[1, 2, 3].forEach((page) => {
  const fileEl = document.getElementById(`m-bast-file-${page}`);
  const clearBtn = document.getElementById(`btn-clear-bast-${page}`);

  if (fileEl) {
    fileEl.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        clearBastSlot(page);
        return;
      }

      const isImg = /^image\//i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!isImg) {
        alert(`Format file Dokumen BAST Halaman ${page} harus berupa gambar (JPG/PNG).`);
        clearBastSlot(page);
        return;
      }

      try {
        const result = await compressImageToJpg(file);
        compressedBastFiles[page] = result;
        const imgEl = document.getElementById(`m-bast-preview-img-${page}`);
        const infoEl = document.getElementById(`m-bast-size-info-${page}`);
        const wrapEl = document.getElementById(`m-bast-preview-wrap-${page}`);
        if (imgEl) imgEl.src = result.dataUrl;
        if (infoEl) {
          infoEl.textContent = `${formatBytes(result.originalSize)} → ${formatBytes(result.compressedSize)} (${result.width}×${result.height} px)`;
        }
        if (wrapEl) wrapEl.classList.remove('hidden');
      } catch (err) {
        alert(err.message);
        clearBastSlot(page);
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => clearBastSlot(page));
  }
});

window.jumpToMutation = function (idKendaraan) {
  switchTab('tab-mutations');
  mutationForm.reset();
  clearBastFileInput();
  if (mJenisMutasi) mJenisMutasi.value = 'Mutasi_Pegawai';
  syncMutationModeUI();
  document.getElementById('m-kendaraan').value = idKendaraan;
  document.getElementById('m-tgl-efektif').value = new Date().toISOString().slice(0, 10);
  openModal('modal-mutation');
};

window.openEditUser = function (idUser) {
  const u = cacheAllUsers.find((item) => item.ID_User === idUser);
  if (!u) return;

  document.getElementById('user-form-title').textContent = `Edit User (${u.ID_User})`;
  document.getElementById('u-id-user').value = u.ID_User;
  document.getElementById('u-nip').value = u.NIP_NIK || '';
  document.getElementById('u-nama').value = u.Nama_Lengkap || '';
  document.getElementById('u-unit').value = u.Unit_Kerja || '';
  document.getElementById('u-email').value = u.Email || '';
  document.getElementById('u-hp').value = u.No_HP || '';
  document.getElementById('u-username').value = u.Username || '';
  document.getElementById('u-password').value = '';
  document.getElementById('u-role').value = u.Role || 'Pegawai';
  document.getElementById('u-status').value = u.Status_Aktif ? 'true' : 'false';
  openModal('modal-user');
};

function closeMobileSidebar() {
  if (appSidebar) appSidebar.classList.remove('open');
  if (sidebarBackdrop) sidebarBackdrop.classList.add('hidden');
}

if (btnToggleSidebar) {
  btnToggleSidebar.addEventListener('click', () => {
    if (!appSidebar) return;
    const isOpen = appSidebar.classList.toggle('open');
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle('hidden', !isOpen);
  });
}

if (sidebarBackdrop) {
  sidebarBackdrop.addEventListener('click', closeMobileSidebar);
}

function switchTab(tabId) {
  tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  tabContents.forEach((c) => c.classList.toggle('hidden', c.id !== tabId));
  closeMobileSidebar();
}

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.querySelectorAll('[data-jump-tab]').forEach((card) => {
  card.addEventListener('click', () => switchTab(card.dataset.jumpTab));
});

if (filterPeruntukan) {
  filterPeruntukan.addEventListener('change', renderVehiclesTable);
}

if (btnToggleVehicleForm) {
  btnToggleVehicleForm.addEventListener('click', () => {
    vehicleForm.reset();
    document.getElementById('v-id-kendaraan').value = '';
    document.getElementById('vehicle-form-title').textContent = 'Tambah Kendaraan Baru';
    openModal('modal-vehicle');
  });
}

if (btnCancelVehicle) {
  btnCancelVehicle.addEventListener('click', () => {
    vehicleForm.reset();
    closeModal('modal-vehicle');
  });
}

if (vehicleForm) {
  vehicleForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const payload = {
      ID_Kendaraan: document.getElementById('v-id-kendaraan').value.trim(),
      Peruntukan: document.getElementById('v-peruntukan').value,
      Jenis_Kendaraan: document.getElementById('v-jenis').value,
      Merk_Type: document.getElementById('v-merk').value.trim(),
      Thn_Perolehan: document.getElementById('v-tahun').value,
      Nopol_Merah: document.getElementById('v-nopol-merah').value.trim(),
      Nopol_Khusus: document.getElementById('v-nopol-khusus').value.trim(),
      No_Rangka: document.getElementById('v-no-rangka').value.trim(),
      No_Mesin: document.getElementById('v-no-mesin').value.trim(),
      Tgl_Pajak_Tahunan: document.getElementById('v-pajak-tahunan').value,
      Tgl_STNK_5Thn: document.getElementById('v-stnk-5thn').value,
      Odometer_Terakhir: Number(document.getElementById('v-odometer').value || 0),
      ID_User_Pengguna: document.getElementById('v-user-pengguna').value,
      Status: document.getElementById('v-status').value,
      Keterangan: document.getElementById('v-keterangan').value.trim()
    };

    try {
      await Api.saveVehicle(payload);
      vehicleForm.reset();
      closeModal('modal-vehicle');
      showNotice('success', 'Data kendaraan berhasil disimpan.');
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

if (btnToggleMutationForm) {
  btnToggleMutationForm.addEventListener('click', () => {
    mutationForm.reset();
    clearBastFileInput();
    if (mJenisMutasi) mJenisMutasi.value = 'Mutasi_Pegawai';
    syncMutationModeUI();
    document.getElementById('m-tgl-efektif').value = new Date().toISOString().slice(0, 10);
    openModal('modal-mutation');
  });
}

if (btnCancelMutation) {
  btnCancelMutation.addEventListener('click', () => {
    mutationForm.reset();
    clearBastFileInput();
    syncMutationModeUI();
    closeModal('modal-mutation');
  });
}

if (mutationForm) {
  mutationForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const isReturnToPool = mJenisMutasi && mJenisMutasi.value === 'Kembali_Pool';
    const idKendaraan = document.getElementById('m-kendaraan').value;
    const tglEfektif = document.getElementById('m-tgl-efektif').value;
    const noBast = document.getElementById('m-no-bast').value.trim();
    const ketInput = document.getElementById('m-keterangan').value.trim();

    const poolUser = isReturnToPool ? findPoolUser() : null;
    const idUserBaru = isReturnToPool ? (poolUser ? poolUser.ID_User : '') : document.getElementById('m-user-baru').value;
    const peruntukanBaru = mPeruntukan ? mPeruntukan.value : (isReturnToPool ? 'Operasional_Pool' : 'Jabatan');
    const statusBaru = mStatus ? mStatus.value : (isReturnToPool ? 'Tersedia' : 'Dipinjam');

    const payload = {
      id_kendaraan: idKendaraan,
      id_user_baru: idUserBaru,
      jenis_mutasi: isReturnToPool ? 'Kembali_Pool' : 'Mutasi_Pegawai',
      tgl_efektif: tglEfektif,
      no_bast: noBast,
      keterangan: ketInput || (isReturnToPool ? 'Pengembalian kendaraan ke Pool / Operasional' : '')
    };

    const bastFiles = [1, 2, 3]
      .filter((page) => compressedBastFiles[page])
      .map((page) => {
        const safeBast = (noBast || 'BAST').replace(/[^a-zA-Z0-9_-]/g, '_');
        return {
          page,
          base64: compressedBastFiles[page].base64,
          file_name: `${safeBast}_${idKendaraan}_${tglEfektif || Date.now()}_Hal${page}.jpg`,
          mime_type: 'image/jpeg'
        };
      });

    if (bastFiles.length > 0) {
      payload.bast_files = bastFiles;
      payload.bast_folder_id = BAST_GDRIVE_FOLDER_ID;
      // Kompatibilitas mundur dengan payload tunggal
      payload.bast_file_base64 = bastFiles[0].base64;
      payload.bast_file_name = bastFiles[0].file_name;
      payload.bast_mime_type = 'image/jpeg';
    }

    try {
      let mutationLogged = true;
      try {
        await Api.createMutation(payload);
      } catch (mutErr) {
        const msg = (mutErr && mutErr.message) ? mutErr.message.toLowerCase() : '';
        if (isReturnToPool && msg.includes('tidak ditemukan')) {
          mutationLogged = false;
        } else {
          throw mutErr;
        }
      }

      const vehicle = cacheVehicles.find((item) => item.ID_Kendaraan === idKendaraan);
      if (vehicle) {
        await Api.saveVehicle({
          ID_Kendaraan: vehicle.ID_Kendaraan,
          Peruntukan: peruntukanBaru,
          Jenis_Kendaraan: vehicle.Jenis_Kendaraan || 'Roda_4',
          Merk_Type: vehicle.Merk_Type || '',
          Thn_Perolehan: vehicle.Thn_Perolehan || '',
          Nopol_Merah: vehicle.Nopol_Merah || '',
          Nopol_Khusus: vehicle.Nopol_Khusus || '',
          No_Rangka: vehicle.No_Rangka || '',
          No_Mesin: vehicle.No_Mesin || '',
          Tgl_Pajak_Tahunan: formatDateInput(vehicle.Tgl_Pajak_Tahunan),
          Tgl_STNK_5Thn: formatDateInput(vehicle.Tgl_STNK_5Thn),
          Odometer_Terakhir: Number(vehicle.Odometer_Terakhir || 0),
          ID_User_Pengguna: idUserBaru,
          Status: statusBaru,
          Keterangan: !mutationLogged && isReturnToPool
            ? `Kembali ke Pool (${tglEfektif} | ${noBast})${ketInput ? ' - ' + ketInput : ''}`
            : (vehicle.Keterangan || '')
        });
      }

      mutationForm.reset();
      clearBastFileInput();
      syncMutationModeUI();
      closeModal('modal-mutation');
      showNotice(
        'success',
        isReturnToPool
          ? mutationLogged
            ? 'Kendaraan berhasil dikembalikan ke Pool / Operasional dan riwayat mutasi dicatat.'
            : 'Kendaraan berhasil dikembalikan ke Pool / Operasional (Master Kendaraan diperbarui). Untuk mencatat ke Log Mutasi, buat user "Pool" di Data User atau sesuaikan fungsi createMutation di backend.'
          : 'Mutasi pengguna berhasil dicatat dan pemegang kendaraan diperbarui.'
      );
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

if (btnToggleUserForm) {
  btnToggleUserForm.addEventListener('click', () => {
    userForm.reset();
    document.getElementById('u-id-user').value = '';
    document.getElementById('user-form-title').textContent = 'Tambah User Baru';
    openModal('modal-user');
  });
}

if (btnCancelUser) {
  btnCancelUser.addEventListener('click', () => {
    userForm.reset();
    closeModal('modal-user');
  });
}

if (userForm) {
  userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const payload = {
      ID_User: document.getElementById('u-id-user').value.trim(),
      NIP_NIK: document.getElementById('u-nip').value.trim(),
      Nama_Lengkap: document.getElementById('u-nama').value.trim(),
      Unit_Kerja: document.getElementById('u-unit').value.trim(),
      Email: document.getElementById('u-email').value.trim(),
      No_HP: document.getElementById('u-hp').value.trim(),
      Username: document.getElementById('u-username').value.trim(),
      Password: document.getElementById('u-password').value,
      Role: document.getElementById('u-role').value,
      Status_Aktif: document.getElementById('u-status').value === 'true'
    };

    try {
      await Api.saveUser(payload);
      userForm.reset();
      closeModal('modal-user');
      showNotice('success', 'Data user berhasil disimpan.');
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    btnLogin.disabled = true;
    btnLogin.textContent = 'Memverifikasi...';

    try {
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;
      const data = await Api.login(username, password);
      AuthStore.setSession(data.token, data.user);
      showDashboard(data.user);
    } catch (err) {
      loginError.textContent = err.message;
      loginError.classList.remove('hidden');
    } finally {
      btnLogin.disabled = false;
      btnLogin.textContent = 'Masuk';
    }
  });
}

if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    AuthStore.clear();
    loginForm.reset();
    showLogin();
  });
}

if (btnRefreshDashboard) {
  btnRefreshDashboard.addEventListener('click', loadAllData);
}

if (btnRefreshTax) {
  btnRefreshTax.addEventListener('click', loadAllData);
}

function addYearsToDateStr(dateStr, years) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  d.setFullYear(d.getFullYear() + years);
  return d.toISOString().slice(0, 10);
}

function bindImageUploadSlot({ fileInputId, previewWrapId, previewImgId, sizeInfoId, clearBtnId, label, onChange }) {
  const fileEl = document.getElementById(fileInputId);
  const clearBtn = document.getElementById(clearBtnId);

  const clear = () => {
    if (onChange) onChange(null);
    if (fileEl) fileEl.value = '';
    const imgEl = document.getElementById(previewImgId);
    const infoEl = document.getElementById(sizeInfoId);
    const wrapEl = document.getElementById(previewWrapId);
    if (imgEl) imgEl.removeAttribute('src');
    if (infoEl) infoEl.textContent = '';
    if (wrapEl) wrapEl.classList.add('hidden');
  };

  if (fileEl) {
    fileEl.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        clear();
        return;
      }

      const isImg = /^image\//i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!isImg) {
        alert(`Format file ${label} harus berupa gambar (JPG/PNG).`);
        clear();
        return;
      }

      try {
        const result = await compressImageToJpg(file);
        if (onChange) onChange(result);
        const imgEl = document.getElementById(previewImgId);
        const infoEl = document.getElementById(sizeInfoId);
        const wrapEl = document.getElementById(previewWrapId);
        if (imgEl) imgEl.src = result.dataUrl;
        if (infoEl) {
          infoEl.textContent = `${formatBytes(result.originalSize)} → ${formatBytes(result.compressedSize)} (${result.width}×${result.height} px)`;
        }
        if (wrapEl) wrapEl.classList.remove('hidden');
      } catch (err) {
        alert(err.message);
        clear();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', clear);
  }

  return clear;
}

const clearTaxFileInput = bindImageUploadSlot({
  fileInputId: 't-bukti-file',
  previewWrapId: 't-bukti-preview-wrap',
  previewImgId: 't-bukti-preview-img',
  sizeInfoId: 't-bukti-size-info',
  clearBtnId: 'btn-clear-tax-file',
  label: 'Bukti / Scan STNK',
  onChange: (val) => { compressedTaxFile = val; }
});

const serviceSlotClearers = [
  ['nota1', 's-file-nota-1', 's-preview-wrap-nota-1', 's-preview-img-nota-1', 's-size-info-nota-1', 'btn-clear-s-nota-1', 'Bukti Nota Servis/Bukti Serah Terima 1'],
  ['nota2', 's-file-nota-2', 's-preview-wrap-nota-2', 's-preview-img-nota-2', 's-size-info-nota-2', 'btn-clear-s-nota-2', 'Bukti Nota Servis/Bukti Serah Terima 2'],
  ['nota3', 's-file-nota-3', 's-preview-wrap-nota-3', 's-preview-img-nota-3', 's-size-info-nota-3', 'btn-clear-s-nota-3', 'Bukti Nota Servis/Bukti Serah Terima 3'],
  ['awal', 's-file-awal', 's-preview-wrap-awal', 's-preview-img-awal', 's-size-info-awal', 'btn-clear-s-awal', 'Foto Kondisi Awal'],
  ['proses', 's-file-proses', 's-preview-wrap-proses', 's-preview-img-proses', 's-size-info-proses', 'btn-clear-s-proses', 'Foto Saat Proses Perbaikan'],
  ['selesai', 's-file-selesai', 's-preview-wrap-selesai', 's-preview-img-selesai', 's-size-info-selesai', 'btn-clear-s-selesai', 'Foto Setelah Selesai']
].map(([key, fileInputId, previewWrapId, previewImgId, sizeInfoId, clearBtnId, label]) =>
  bindImageUploadSlot({
    fileInputId,
    previewWrapId,
    previewImgId,
    sizeInfoId,
    clearBtnId,
    label,
    onChange: (val) => { compressedServiceFiles[key] = val; }
  })
);

function clearServiceFilesInput() {
  serviceSlotClearers.forEach((fn) => fn());
}

window.openTaxPaymentForm = function (idKendaraan, nopol, jenisPajak, tglLama) {
  taxPaymentForm.reset();
  clearTaxFileInput();
  taxPaymentForm.classList.remove('hidden');

  const is5Thn = jenisPajak === 'STNK_5Thn';
  const labelJenis = is5Thn ? 'STNK 5 Tahunan' : 'Pajak Tahunan';

  document.getElementById('t-id-kendaraan').value = idKendaraan;
  document.getElementById('t-jenis-pajak').value = jenisPajak;
  document.getElementById('t-info-kendaraan').value = `${nopol} — ${labelJenis}`;
  document.getElementById('t-tgl-lama').value = formatDateInput(tglLama);
  document.getElementById('t-tgl-baru').value = addYearsToDateStr(tglLama, is5Thn ? 5 : 1);
  document.getElementById('t-tgl-bayar').value = new Date().toISOString().slice(0, 10);

  const wrapTahunan = document.getElementById('wrap-pajak-tahunan-ikut');
  const inputTahunan = document.getElementById('t-tgl-tahunan-ikut');
  if (is5Thn) {
    wrapTahunan.classList.remove('hidden');
    inputTahunan.value = addYearsToDateStr(tglLama, 1);
  } else {
    wrapTahunan.classList.add('hidden');
    inputTahunan.value = '';
  }

  taxPaymentForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

if (btnCancelTax) {
  btnCancelTax.addEventListener('click', () => {
    taxPaymentForm.reset();
    clearTaxFileInput();
    taxPaymentForm.classList.add('hidden');
  });
}

if (taxPaymentForm) {
  taxPaymentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const idKendaraan = document.getElementById('t-id-kendaraan').value;
    const tglBayar = document.getElementById('t-tgl-bayar').value;
    const payload = {
      id_kendaraan: idKendaraan,
      jenis_pajak: document.getElementById('t-jenis-pajak').value,
      tgl_jatuh_tempo_baru: document.getElementById('t-tgl-baru').value,
      tgl_pajak_tahunan_baru: document.getElementById('t-tgl-tahunan-ikut').value,
      tgl_bayar: tglBayar,
      biaya_pajak: Number(document.getElementById('t-biaya').value || 0),
      bukti_stnk_url: ''
    };

    if (compressedTaxFile) {
      payload.bukti_stnk_base64 = compressedTaxFile.base64;
      payload.bukti_stnk_file_name = `STNK_${idKendaraan}_${tglBayar || Date.now()}.jpg`;
      payload.bukti_stnk_mime_type = 'image/jpeg';
      payload.bukti_folder_id = BAST_GDRIVE_FOLDER_ID;
    }

    try {
      await Api.recordTaxPayment(payload);
      taxPaymentForm.reset();
      clearTaxFileInput();
      taxPaymentForm.classList.add('hidden');
      showNotice('success', 'Perpanjangan pajak berhasil dicatat dan masa pajak kendaraan telah diperbarui.');
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

function populateServiceVehicleDropdown(vehicles) {
  const sSelect = document.getElementById('s-kendaraan');
  if (!sSelect) return;
  const active = vehicles.filter((v) => v.Status !== 'Dihapus');
  sSelect.innerHTML =
    '<option value="">-- Pilih Kendaraan --</option>' +
    active
      .map(
        (v) =>
          `<option value="${v.ID_Kendaraan}">${v.Nopol_Merah || v.ID_Kendaraan} — ${v.Merk_Type || '-'} (Odo: ${Number(v.Odometer_Terakhir || 0).toLocaleString('id-ID')} km)</option>`
      )
      .join('');
}

function renderServicesTable(services) {
  const tbody = document.getElementById('services-body');
  if (!tbody) return;
  if (!services.length) {
    tbody.innerHTML = '<tr><td colspan="11">Belum ada riwayat servis kendaraan.</td></tr>';
    return;
  }

  tbody.innerHTML = [...services]
    .reverse()
    .map((s) => {
      const v = cacheVehicles.find((item) => item.ID_Kendaraan === s.ID_Kendaraan);
      const labelKendaraan = v ? `${v.Nopol_Merah || v.ID_Kendaraan}<br><small>${v.Merk_Type || ''}</small>` : s.ID_Kendaraan;
      const aksiBtn =
        (s.Status === 'Proses'
          ? `<button type="button" class="btn btn-primary btn-sm" onclick="finishService('${s.ID_Servis}')">Selesaikan</button> `
          : '') +
        `<button type="button" class="btn btn-secondary btn-sm" onclick="printServiceForm('${s.ID_Servis}')">Cetak</button>`;

      const notaUrls = parseMultiImageUrls([s.Bukti_Nota_URL], 3);
      const fotoUrls = parseMultiImageUrls(
        [s.Foto_Perbaikan_URL, s.Foto_Awal_URL, s.Foto_Kondisi_Awal_URL, s.Foto_Proses_URL, s.Foto_Selesai_URL],
        3
      );
      const docItems = [
        ...notaUrls.map((u, idx) => [notaUrls.length > 1 ? `Nota ${idx + 1}` : 'Nota', u]),
        ...fotoUrls.map((u, idx) => [`Foto ${idx + 1}`, u])
      ];

      const docsHtml = docItems.length
        ? `<div class="bast-thumb-list">${docItems
            .map(([lbl, origUrl]) => {
              const dispUrl = toDisplayImageUrl(origUrl);
              const safeDisp = dispUrl.replace(/'/g, "\\'");
              const safeOrig = String(origUrl).trim().replace(/'/g, "\\'");
              const title = `Servis ${s.ID_Servis} — ${lbl}`.replace(/'/g, "\\'");
              return `
                <button type="button" class="bast-thumb-btn" onclick="openBastImageViewer('${safeDisp}', '${safeOrig}', '${title}')" title="Klik untuk memperbesar ${lbl}">
                  <img src="${dispUrl}" alt="${lbl}" loading="lazy" />
                  <span>${lbl}</span>
                </button>
              `;
            })
            .join('')}</div>`
        : '-';

      const dicatatOleh = s.Dicatat_Oleh || s.Nama_User || s.Nama_Pelapor || s.Approved_By || '-';

      return `
        <tr>
          <td>${s.ID_Servis}</td>
          <td>${formatDateInput(s.Tgl_Masuk) || '-'}</td>
          <td>${labelKendaraan}</td>
          <td><strong>${s.Jenis_Servis || '-'}</strong><br><small>${s.Nama_Bengkel || '-'}</small></td>
          <td>${s.Uraian_Servis || '-'}<br><small>${s.Nama_Part || ''}</small></td>
          <td>${Number(s.KM_Saat_Servis || 0).toLocaleString('id-ID')}</td>
          <td>Rp ${Number(s.Biaya_Servis || 0).toLocaleString('id-ID')}</td>
          <td>${s.Status || '-'}</td>
          <td>${docsHtml}</td>
          <td>${dicatatOleh}</td>
          <td>${aksiBtn}</td>
        </tr>
      `;
    })
    .join('');
}

window.finishService = function (idServis) {
  const s = cacheServices.find((item) => item.ID_Servis === idServis);
  if (!s) return;

  serviceForm.reset();
  clearServiceFilesInput();
  document.getElementById('service-form-title').textContent = `Selesaikan Servis (${s.ID_Servis})`;
  document.getElementById('s-id-servis').value = s.ID_Servis;

  const sKendaraan = document.getElementById('s-kendaraan');
  sKendaraan.value = s.ID_Kendaraan || '';
  sKendaraan.disabled = true;

  document.getElementById('s-jenis').value = s.Jenis_Servis || 'Berkala';
  document.getElementById('s-km').value = s.KM_Saat_Servis || '';
  document.getElementById('s-bengkel').value = s.Nama_Bengkel || '';
  document.getElementById('s-tgl-masuk').value = formatDateInput(s.Tgl_Masuk);
  document.getElementById('s-tgl-selesai').value = formatDateInput(s.Tgl_Selesai) || new Date().toISOString().slice(0, 10);
  document.getElementById('s-uraian').value = s.Uraian_Servis || '';
  document.getElementById('s-part').value = s.Nama_Part || '';
  document.getElementById('s-biaya').value = Number(s.Biaya_Servis || 0);
  document.getElementById('s-status').value = 'Selesai';
  document.getElementById('s-keterangan').value = s.Keterangan || '';

  openModal('modal-service');
};

if (btnToggleServiceForm) {
  btnToggleServiceForm.addEventListener('click', () => {
    serviceForm.reset();
    clearServiceFilesInput();
    document.getElementById('service-form-title').textContent = 'Catat Servis Kendaraan';
    document.getElementById('s-id-servis').value = '';
    document.getElementById('s-kendaraan').disabled = false;
    document.getElementById('s-tgl-masuk').value = new Date().toISOString().slice(0, 10);
    openModal('modal-service');
  });
}

if (btnCancelService) {
  btnCancelService.addEventListener('click', () => {
    serviceForm.reset();
    clearServiceFilesInput();
    document.getElementById('s-id-servis').value = '';
    document.getElementById('s-kendaraan').disabled = false;
    closeModal('modal-service');
  });
}

if (serviceForm) {
  serviceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const idServis = document.getElementById('s-id-servis').value.trim();
    const idKendaraan = document.getElementById('s-kendaraan').value;
    const tglMasuk = document.getElementById('s-tgl-masuk').value;
    const stamp = tglMasuk || Date.now();

    const makeFileObj = (slotKey, prefix) => {
      const f = compressedServiceFiles[slotKey];
      if (!f) return null;
      return {
        base64: f.base64,
        file_name: `${prefix}_${idKendaraan}_${stamp}.jpg`,
        mime_type: 'image/jpeg'
      };
    };

    const filesNota = [
      makeFileObj('nota1', 'NOTA_SERVIS_1'),
      makeFileObj('nota2', 'NOTA_SERVIS_2'),
      makeFileObj('nota3', 'NOTA_SERVIS_3')
    ].filter(Boolean);

    const payload = {
      id_kendaraan: idKendaraan,
      jenis_servis: document.getElementById('s-jenis').value,
      km_saat_servis: document.getElementById('s-km').value ? Number(document.getElementById('s-km').value) : '',
      nama_bengkel: document.getElementById('s-bengkel').value.trim(),
      tgl_masuk: tglMasuk,
      tgl_selesai: document.getElementById('s-tgl-selesai').value,
      uraian_servis: document.getElementById('s-uraian').value.trim(),
      nama_part: document.getElementById('s-part').value.trim(),
      biaya_servis: Number(document.getElementById('s-biaya').value || 0),
      bukti_nota_url: '',
      status: document.getElementById('s-status').value,
      keterangan: document.getElementById('s-keterangan').value.trim(),
      service_folder_id: BAST_GDRIVE_FOLDER_ID,
      files_nota: filesNota,
      file_nota: filesNota[0] || null,
      file_awal: makeFileObj('awal', 'SERVIS_AWAL'),
      file_proses: makeFileObj('proses', 'SERVIS_PROSES'),
      file_selesai: makeFileObj('selesai', 'SERVIS_SELESAI')
    };

    try {
      if (idServis) {
        await Api.updateServiceStatus({ id_servis: idServis, ...payload });
      } else {
        await Api.createService(payload);
      }
      serviceForm.reset();
      clearServiceFilesInput();
      document.getElementById('s-id-servis').value = '';
      document.getElementById('s-kendaraan').disabled = false;
      closeModal('modal-service');
      showNotice(
        'success',
        idServis
          ? 'Data servis berhasil diperbarui/diselesaikan dan status kendaraan disinkronkan.'
          : 'Data servis berhasil dicatat dan odometer/status kendaraan disinkronkan.'
      );
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

function populateLoanVehicleDropdown(vehicles) {
  const lSelect = document.getElementById('l-kendaraan');
  if (!lSelect) return;
  // Hanya kendaraan Operasional_Pool yang aktif
  const poolVehicles = vehicles.filter(
    (v) => v.Peruntukan === 'Operasional_Pool' && !['Dihapus', 'Rusak_Berat'].includes(v.Status)
  );
  lSelect.innerHTML =
    '<option value="">-- Pilih Kendaraan Pool --</option>' +
    poolVehicles
      .map(
        (v) =>
          `<option value="${v.ID_Kendaraan}">${v.Nopol_Merah || v.ID_Kendaraan} — ${v.Merk_Type || '-'} (${v.Status})</option>`
      )
      .join('');
}

function formatDateTimeDisplay(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val).replace('T', ' ');
  return d.toLocaleString('id-ID', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

function renderLoansTable(loans) {
  const tbody = document.getElementById('loans-body');
  if (!tbody) return;
  if (!loans.length) {
    tbody.innerHTML = '<tr><td colspan="9">Belum ada data peminjaman kendaraan.</td></tr>';
    return;
  }

  const currentUser = AuthStore.getUser();
  const canApprove = currentUser && ['Admin', 'Approver'].includes(currentUser.role);

  tbody.innerHTML = [...loans]
    .reverse()
    .map((l) => {
      const v = cacheVehicles.find((item) => item.ID_Kendaraan === l.ID_Kendaraan);
      const merkUnit = v ? (v.Merk_Type || '-') : (l.ID_Kendaraan || 'Belum dipilih');
      const nopolUnit = v ? (v.Nopol_Merah || v.Nopol_Khusus || '-') : '-';
      const penumpangInfo = l.Jumlah_Penumpang ? `${l.Jumlah_Penumpang} org` : '';
      const lamaInfo = l.Lama_Peminjaman ? `Lama: ${l.Lama_Peminjaman}` : '';
      const reqJenis = l.Req_Jenis_Kendaraan ? l.Req_Jenis_Kendaraan.replace('_', ' ') : '';
      const tambahanInfo = l.Tambahan_Waktu ? `<br><small>Perpanjangan: ${formatDateInput(l.Tambahan_Waktu)}</small>` : '';
      const kembaliInfo = l.Tgl_Kembali_Aktual
        ? `<br><small>Kembali: ${formatDateInput(l.Tgl_Kembali_Aktual)}</small>`
        : (l.Tgl_Kembali_Rencana ? `<br><small>Rencana: ${formatDateTimeDisplay(l.Tgl_Kembali_Rencana)}</small>` : '');

      const kondisiSebelum = l.Kondisi_Sebelum || '-';
      const kondisiSesudah = l.Kondisi_Kembali || '-';

      let aksiHtml = '';
      if (canApprove) {
        if (l.Status === 'Pending') {
          aksiHtml = `
            <button type="button" class="btn btn-primary btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'approve')">Proses / Terima</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="changeLoanStatus('${l.ID_Peminjaman}', 'Ditolak')">Tolak</button>
          `;
        } else if (l.Status === 'Disetujui') {
          aksiHtml = `
            <button type="button" class="btn btn-accent btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'approve')">Serahkan Unit</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'extend')">Tambahan Waktu</button>
          `;
        } else if (l.Status === 'Sedang_Dipakai') {
          aksiHtml = `
            <button type="button" class="btn btn-secondary btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'extend')">Tambahan Waktu</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="openLoanAdminModal('${l.ID_Peminjaman}', 'return')">Kembalikan</button>
          `;
        }
      }
      aksiHtml += ` <button type="button" class="btn btn-secondary btn-sm" onclick="printLoanForm('${l.ID_Peminjaman}')">Cetak</button>`;

      const fotoSebelumUrls = parseMultiImageUrls([l.Foto_Sebelum_URL], 3);
      const fotoSesudahUrls = parseMultiImageUrls([l.Foto_Sesudah_URL], 3);
      const loanThumbs = [
        ...fotoSebelumUrls.map((u, idx) => [`Sblm ${idx + 1}`, u]),
        ...fotoSesudahUrls.map((u, idx) => [`Ssdh ${idx + 1}`, u])
      ];
      const loanThumbsHtml = loanThumbs.length
        ? `<div class="bast-thumb-list" style="margin-top:4px;">${loanThumbs
            .map(([lbl, origUrl]) => {
              const dispUrl = toDisplayImageUrl(origUrl);
              const safeDisp = dispUrl.replace(/'/g, "\\'");
              const safeOrig = String(origUrl).trim().replace(/'/g, "\\'");
              const title = `Peminjaman ${l.ID_Peminjaman} — ${lbl}`.replace(/'/g, "\\'");
              return `
                <button type="button" class="bast-thumb-btn" onclick="openBastImageViewer('${safeDisp}', '${safeOrig}', '${title}')" title="Klik untuk memperbesar ${lbl}">
                  <img src="${dispUrl}" alt="${lbl}" loading="lazy" />
                  <span>${lbl}</span>
                </button>
              `;
            })
            .join('')}</div>`
        : '';
      const kmAkhirInfo = l.KM_Akhir ? `<br><small>KM Akhir: ${Number(l.KM_Akhir).toLocaleString('id-ID')} km</small>` : '';

      return `
        <tr>
          <td>${l.ID_Peminjaman}</td>
          <td>
            <strong>${l.Nama_Peminjam || '-'}</strong><br>
            <small>${l.Divisi_Peminjam || '-'}${penumpangInfo ? ' • ' + penumpangInfo : ''}</small>
          </td>
          <td>
            ${reqJenis ? `<strong>${reqJenis}</strong><br>` : ''}
            <small>Pinjam: ${formatDateInput(l.Tgl_Pinjam) || '-'}</small>
            ${lamaInfo ? `<br><small>${lamaInfo}</small>` : ''}
            ${tambahanInfo}
            ${kembaliInfo}
          </td>
          <td>
            <strong>${merkUnit}</strong><br>
            <small>Nopol: ${nopolUnit}</small>
          </td>
          <td><strong>${l.Keperluan || l.Tujuan || '-'}</strong></td>
          <td>
            <small>Sebelum: ${kondisiSebelum}</small><br>
            <small>Sesudah: ${kondisiSesudah}</small>${kmAkhirInfo}${loanThumbsHtml}
          </td>
          <td>${l.Status || '-'}</td>
          <td>${l.Approved_By || l.Dicatat_Oleh || '-'}</td>
          <td>${aksiHtml}</td>
        </tr>
      `;
    })
    .join('');
}

const loanAdminForm = document.getElementById('loan-admin-form');
const btnCancelLoanAdmin = document.getElementById('btn-cancel-loan-admin');
const laKendaraanSelect = document.getElementById('la-kendaraan');
const laNopolInput = document.getElementById('la-nopol');

const loanSlotClearers = [
  ['sebelum1', 'la-file-sebelum-1', 'la-preview-wrap-sebelum-1', 'la-preview-img-sebelum-1', 'la-size-info-sebelum-1', 'btn-clear-la-sebelum-1', 'Foto Kondisi Sebelum 1'],
  ['sebelum2', 'la-file-sebelum-2', 'la-preview-wrap-sebelum-2', 'la-preview-img-sebelum-2', 'la-size-info-sebelum-2', 'btn-clear-la-sebelum-2', 'Foto Kondisi Sebelum 2'],
  ['sebelum3', 'la-file-sebelum-3', 'la-preview-wrap-sebelum-3', 'la-preview-img-sebelum-3', 'la-size-info-sebelum-3', 'btn-clear-la-sebelum-3', 'Foto Kondisi Sebelum 3'],
  ['sesudah1', 'la-file-sesudah-1', 'la-preview-wrap-sesudah-1', 'la-preview-img-sesudah-1', 'la-size-info-sesudah-1', 'btn-clear-la-sesudah-1', 'Foto Kondisi Sesudah 1'],
  ['sesudah2', 'la-file-sesudah-2', 'la-preview-wrap-sesudah-2', 'la-preview-img-sesudah-2', 'la-size-info-sesudah-2', 'btn-clear-la-sesudah-2', 'Foto Kondisi Sesudah 2'],
  ['sesudah3', 'la-file-sesudah-3', 'la-preview-wrap-sesudah-3', 'la-preview-img-sesudah-3', 'la-size-info-sesudah-3', 'btn-clear-la-sesudah-3', 'Foto Kondisi Sesudah 3']
].map(([key, fileInputId, previewWrapId, previewImgId, sizeInfoId, clearBtnId, label]) =>
  bindImageUploadSlot({
    fileInputId,
    previewWrapId,
    previewImgId,
    sizeInfoId,
    clearBtnId,
    label,
    onChange: (val) => { compressedLoanFiles[key] = val; }
  })
);

function clearLoanFilesInput() {
  loanSlotClearers.forEach((fn) => fn());
}

function populateAvailableAdminLoanVehicles(selectedId = '') {
  if (!laKendaraanSelect) return;
  const available = cacheVehicles.filter(
    (v) => v.Status === 'Tersedia' || (selectedId && v.ID_Kendaraan === selectedId)
  );
  // Prioritaskan Operasional_Pool di atas
  available.sort((a, b) => {
    const aPool = a.Peruntukan === 'Operasional_Pool' ? 0 : 1;
    const bPool = b.Peruntukan === 'Operasional_Pool' ? 0 : 1;
    return aPool - bPool;
  });

  laKendaraanSelect.innerHTML =
    '<option value="">-- Pilih Merk / Type Kendaraan --</option>' +
    available
      .map(
        (v) =>
          `<option value="${v.ID_Kendaraan}">${v.Merk_Type || v.ID_Kendaraan} (${v.Jenis_Kendaraan ? v.Jenis_Kendaraan.replace('_', ' ') : '-'} — ${v.Peruntukan || '-'})</option>`
      )
      .join('');
}

function syncLaNopolFromSelectedVehicle() {
  if (!laKendaraanSelect || !laNopolInput) return;
  const v = cacheVehicles.find((item) => item.ID_Kendaraan === laKendaraanSelect.value);
  laNopolInput.value = v ? (v.Nopol_Merah || v.Nopol_Khusus || '-') : '';
}

if (laKendaraanSelect) {
  laKendaraanSelect.addEventListener('change', syncLaNopolFromSelectedVehicle);
}

window.openLoanAdminModal = function (idPeminjaman, mode) {
  const l = cacheLoans.find((item) => item.ID_Peminjaman === idPeminjaman);
  if (!l || !loanAdminForm) return;

  loanAdminForm.reset();
  clearLoanFilesInput();
  document.getElementById('la-id-peminjaman').value = idPeminjaman;
  document.getElementById('la-mode').value = mode;

  populateAvailableAdminLoanVehicles(l.ID_Kendaraan || '');
  if (l.ID_Kendaraan) {
    laKendaraanSelect.value = l.ID_Kendaraan;
  }
  syncLaNopolFromSelectedVehicle();

  const summary = document.getElementById('la-info-summary');
  if (summary) {
    summary.innerHTML = `
      <strong>${l.Nama_Peminjam || '-'}</strong> (${l.Divisi_Peminjam || '-'}) •
      Jenis: <strong>${(l.Req_Jenis_Kendaraan || '-').replace('_', ' ')}</strong> •
      Penumpang: <strong>${l.Jumlah_Penumpang || '-'}</strong> •
      Lama: <strong>${l.Lama_Peminjaman || '-'}</strong><br>
      Tgl Pinjam: ${formatDateInput(l.Tgl_Pinjam) || '-'} • Keperluan: ${l.Keperluan || l.Tujuan || '-'}
    `;
  }

  const wrapKendaraan = document.getElementById('wrap-la-kendaraan');
  const wrapNopol = document.getElementById('wrap-la-nopol');
  const wrapSebelum = document.getElementById('wrap-la-kondisi-sebelum');
  const wrapStatus = document.getElementById('wrap-la-status');
  const wrapTambahan = document.getElementById('wrap-la-tambahan-waktu');
  const wrapKembali = document.getElementById('wrap-la-tgl-kembali');
  const wrapKmAkhir = document.getElementById('wrap-la-km-akhir');
  const wrapSesudah = document.getElementById('wrap-la-kondisi-sesudah');
  const wrapFotoSebelum = document.getElementById('wrap-la-foto-sebelum');
  const wrapFotoSesudah = document.getElementById('wrap-la-foto-sesudah');

  const inputSebelum = document.getElementById('la-kondisi-sebelum');
  const inputTambahan = document.getElementById('la-tambahan-waktu');
  const inputKembali = document.getElementById('la-tgl-kembali');
  const inputKmAkhir = document.getElementById('la-km-akhir');
  const inputSesudah = document.getElementById('la-kondisi-sesudah');
  const selectStatus = document.getElementById('la-status');
  const titleEl = document.getElementById('loan-admin-title');

  const vUnit = cacheVehicles.find((vh) => vh.ID_Kendaraan === l.ID_Kendaraan);
  inputSebelum.value = l.Kondisi_Sebelum || '';
  inputTambahan.value = formatDateInput(l.Tambahan_Waktu);
  inputKembali.value = formatDateInput(l.Tgl_Kembali_Aktual) || new Date().toISOString().slice(0, 10);
  if (inputKmAkhir) {
    inputKmAkhir.value = l.KM_Akhir || (vUnit ? vUnit.Odometer_Terakhir || '' : '');
    inputKmAkhir.placeholder = vUnit ? `Odometer saat ini: ${vUnit.Odometer_Terakhir || 0} km` : 'Contoh: 45800';
  }
  inputSesudah.value = l.Kondisi_Kembali || '';

  const isApprove = mode === 'approve';
  const isExtend = mode === 'extend';
  const isReturn = mode === 'return';

  wrapKendaraan.classList.toggle('hidden', !isApprove);
  wrapNopol.classList.toggle('hidden', !isApprove);
  wrapSebelum.classList.toggle('hidden', !isApprove);
  wrapStatus.classList.toggle('hidden', !isApprove);
  wrapTambahan.classList.toggle('hidden', isReturn);
  wrapKembali.classList.toggle('hidden', !isReturn);
  if (wrapKmAkhir) wrapKmAkhir.classList.toggle('hidden', !isReturn);
  wrapSesudah.classList.toggle('hidden', !isReturn);
  if (wrapFotoSebelum) wrapFotoSebelum.classList.toggle('hidden', !isApprove);
  if (wrapFotoSesudah) wrapFotoSesudah.classList.toggle('hidden', !isReturn);

  laKendaraanSelect.required = isApprove;
  inputSebelum.required = isApprove;
  inputTambahan.required = isExtend;
  inputKembali.required = isReturn;
  if (inputKmAkhir) inputKmAkhir.required = isReturn;
  inputSesudah.required = isReturn;

  if (isApprove) {
    titleEl.textContent = `Proses Pengajuan Peminjaman (${idPeminjaman})`;
    selectStatus.value = 'Sedang_Dipakai';
  } else if (isExtend) {
    titleEl.textContent = `Perpanjangan Waktu Peminjaman (${idPeminjaman})`;
  } else if (isReturn) {
    titleEl.textContent = `Pengembalian Kendaraan (${idPeminjaman})`;
  }

  openModal('modal-loan-admin');
};

if (btnCancelLoanAdmin) {
  btnCancelLoanAdmin.addEventListener('click', () => {
    loanAdminForm.reset();
    closeModal('modal-loan-admin');
  });
}

if (loanAdminForm) {
  loanAdminForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const idPeminjaman = document.getElementById('la-id-peminjaman').value;
    const mode = document.getElementById('la-mode').value;
    const loan = cacheLoans.find((item) => item.ID_Peminjaman === idPeminjaman);

    const payload = {
      id_peminjaman: idPeminjaman,
      loan_folder_id: BAST_GDRIVE_FOLDER_ID
    };

    const buildLoanPhotoList = (keys, prefix) =>
      keys
        .map((k, idx) => {
          const f = compressedLoanFiles[k];
          if (!f) return null;
          return {
            base64: f.base64,
            file_name: `${prefix}_${idPeminjaman}_${idx + 1}.jpg`,
            mime_type: 'image/jpeg'
          };
        })
        .filter(Boolean);

    if (mode === 'approve') {
      payload.id_kendaraan = laKendaraanSelect.value;
      payload.kondisi_sebelum = document.getElementById('la-kondisi-sebelum').value.trim();
      payload.status = document.getElementById('la-status').value;
      const tambahan = document.getElementById('la-tambahan-waktu').value;
      if (tambahan) payload.tambahan_waktu = tambahan;
      const filesSebelum = buildLoanPhotoList(['sebelum1', 'sebelum2', 'sebelum3'], 'PINJAM_SEBELUM');
      if (filesSebelum.length) payload.files_sebelum = filesSebelum;
    } else if (mode === 'extend') {
      payload.status = loan ? loan.Status : 'Sedang_Dipakai';
      payload.tambahan_waktu = document.getElementById('la-tambahan-waktu').value;
    } else if (mode === 'return') {
      payload.status = 'Selesai';
      payload.tgl_kembali_aktual = document.getElementById('la-tgl-kembali').value;
      payload.km_akhir = Number(document.getElementById('la-km-akhir').value || 0);
      payload.kondisi_kembali = document.getElementById('la-kondisi-sesudah').value.trim();
      const filesSesudah = buildLoanPhotoList(['sesudah1', 'sesudah2', 'sesudah3'], 'PINJAM_SESUDAH');
      if (filesSesudah.length) payload.files_sesudah = filesSesudah;
    }

    try {
      await Api.updateLoanStatus(payload);
      loanAdminForm.reset();
      clearLoanFilesInput();
      closeModal('modal-loan-admin');
      showNotice('success', 'Data peminjaman berhasil diperbarui.');
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

window.changeLoanStatus = async function (idPeminjaman, newStatus) {
  showNotice(null, '');
  try {
    await Api.updateLoanStatus({ id_peminjaman: idPeminjaman, status: newStatus });
    showNotice('success', `Status peminjaman berhasil diubah menjadi ${newStatus}.`);
    await loadAllData();
  } catch (err) {
    showNotice('error', err.message);
  }
};

window.returnLoan = async function (idPeminjaman) {
  const kmAkhir = prompt('Masukkan Odometer / KM Akhir saat pengembalian:', '');
  if (kmAkhir === null) return;
  const kondisi = prompt('Kondisi kendaraan saat kembali (misal: Baik / BBM Penuh):', 'Baik');
  if (kondisi === null) return;

  showNotice(null, '');
  try {
    await Api.updateLoanStatus({
      id_peminjaman: idPeminjaman,
      status: 'Selesai',
      km_akhir: Number(kmAkhir) || 0,
      kondisi_kembali: kondisi.trim() || 'Baik'
    });
    showNotice('success', 'Kendaraan berhasil dikembalikan, odometer & status unit telah diperbarui.');
    await loadAllData();
  } catch (err) {
    showNotice('error', err.message);
  }
};

if (btnToggleLoanForm) {
  btnToggleLoanForm.addEventListener('click', () => {
    loanForm.reset();
    openModal('modal-loan');
  });
}

if (btnCancelLoan) {
  btnCancelLoan.addEventListener('click', () => {
    loanForm.reset();
    closeModal('modal-loan');
  });
}

if (loanForm) {
  loanForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showNotice(null, '');

    const tglPinjam = document.getElementById('l-tgl-pinjam').value.replace('T', ' ');
    const tglKembali = document.getElementById('l-tgl-kembali').value.replace('T', ' ');

    const payload = {
      id_kendaraan: document.getElementById('l-kendaraan').value,
      nama_pengemudi: document.getElementById('l-pengemudi').value.trim(),
      tgl_pinjam: tglPinjam,
      tgl_kembali_rencana: tglKembali,
      tujuan: document.getElementById('l-tujuan').value.trim(),
      keperluan: document.getElementById('l-keperluan').value.trim(),
      km_awal: document.getElementById('l-km-awal').value,
      keterangan: document.getElementById('l-keterangan').value.trim()
    };

    try {
      await Api.createLoan(payload);
      loanForm.reset();
      closeModal('modal-loan');
      showNotice('success', 'Pengajuan peminjaman berhasil dicatat.');
      await loadAllData();
    } catch (err) {
      showNotice('error', err.message);
    }
  });
}

const existingUser = AuthStore.getUser();
if (AuthStore.getToken() && existingUser) {
  showDashboard(existingUser);
} else {
  showLogin();
}

/* ==================== MODUL LAPORAN PIMPINAN ==================== */
const rJenisLaporan = document.getElementById('r-jenis-laporan');
const rTglMulai = document.getElementById('r-tgl-mulai');
const rTglAkhir = document.getElementById('r-tgl-akhir');
const btnGenerateReport = document.getElementById('btn-generate-report');
const btnPrintReport = document.getElementById('btn-print-report');
const btnExportReportCsv = document.getElementById('btn-export-report-csv');
const reportPreviewArea = document.getElementById('report-preview-area');

(function initReportDateDefaults() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const today = now.toISOString().slice(0, 10);
  if (rTglMulai && !rTglMulai.value) rTglMulai.value = firstDay;
  if (rTglAkhir && !rTglAkhir.value) rTglAkhir.value = today;
})();

function isDateInRange(dateVal, startStr, endStr) {
  const d = formatDateInput(dateVal);
  if (!d) return !startStr && !endStr;
  if (startStr && d < startStr) return false;
  if (endStr && d > endStr) return false;
  return true;
}

function buildReportData() {
  const type = rJenisLaporan ? rJenisLaporan.value : 'rekap_eksekutif';
  const startStr = rTglMulai ? rTglMulai.value : '';
  const endStr = rTglAkhir ? rTglAkhir.value : '';
  const periodLabel =
    startStr || endStr
      ? `Periode: ${startStr || 'Awal'} s/d ${endStr || 'Sekarang'}`
      : 'Periode: Semua Waktu';

  const activeVehicles = cacheVehicles.filter((v) => v.Status !== 'Dihapus');
  const filteredServices = cacheServices.filter((s) => isDateInRange(s.Tgl_Masuk, startStr, endStr));
  const filteredLoans = cacheLoans.filter((l) => isDateInRange(l.Tgl_Pinjam, startStr, endStr));
  const filteredMutations = cacheMutations.filter((m) => isDateInRange(m.Tgl_Efektif, startStr, endStr));
  const totalBiayaServis = filteredServices.reduce((sum, s) => sum + (Number(s.Biaya_Servis) || 0), 0);

  if (type === 'kendaraan') {
    const tersedia = activeVehicles.filter((v) => v.Status === 'Tersedia').length;
    const dipinjam = activeVehicles.filter((v) => v.Status === 'Dipinjam').length;
    const servisRusak = activeVehicles.filter((v) => ['Servis', 'Rusak_Berat'].includes(v.Status)).length;

    return {
      fileKey: 'laporan_aset_kendaraan',
      title: 'Laporan Daftar Aset & Kondisi Kendaraan Dinas',
      periodLabel: `Per Tanggal: ${new Date().toISOString().slice(0, 10)}`,
      summaryCards: [
        { label: 'Total Kendaraan Aktif', value: activeVehicles.length },
        { label: 'Unit Tersedia', value: tersedia },
        { label: 'Unit Dipinjam', value: dipinjam },
        { label: 'Servis / Rusak Berat', value: servisRusak }
      ],
      headers: ['ID', 'Nopol Merah', 'Merk / Tipe', 'Jenis', 'Peruntukan', 'Pengguna & Unit', 'Pajak Tahunan', 'Odometer (KM)', 'Status'],
      rows: activeVehicles.map((v) => [
        v.ID_Kendaraan || '-',
        v.Nopol_Merah || '-',
        v.Merk_Type || '-',
        (v.Jenis_Kendaraan || '-').replace('_', ' '),
        v.Peruntukan || '-',
        `${v.Nama_Pengguna || '-'} (${v.Unit_Pengguna || '-'})`,
        formatDateInput(v.Tgl_Pajak_Tahunan) || '-',
        Number(v.Odometer_Terakhir || 0).toLocaleString('id-ID'),
        v.Status || '-'
      ]),
      footnote: `Total aset kendaraan aktif tercatat: ${activeVehicles.length} unit.`
    };
  }

  if (type === 'servis') {
    const proses = filteredServices.filter((s) => s.Status === 'Proses').length;
    const selesai = filteredServices.filter((s) => s.Status === 'Selesai').length;

    return {
      fileKey: 'laporan_servis_kendaraan',
      title: 'Laporan Servis & Realisasi Biaya Pemeliharaan Kendaraan',
      periodLabel,
      summaryCards: [
        { label: 'Total Pengajuan Servis', value: filteredServices.length },
        { label: 'Sedang Proses', value: proses },
        { label: 'Selesai', value: selesai },
        { label: 'Total Biaya Servis', value: `Rp ${totalBiayaServis.toLocaleString('id-ID')}` }
      ],
      headers: ['ID Servis', 'Tgl Masuk', 'Tgl Selesai', 'Kendaraan', 'Jenis', 'Bengkel', 'Uraian & Part', 'KM', 'Biaya (Rp)', 'Status', 'Dicatat Oleh'],
      rows: filteredServices.map((s) => {
        const v = cacheVehicles.find((vh) => vh.ID_Kendaraan === s.ID_Kendaraan);
        const unit = v ? `${v.Nopol_Merah || v.ID_Kendaraan} (${v.Merk_Type || '-'})` : s.ID_Kendaraan;
        return [
          s.ID_Servis || '-',
          formatDateInput(s.Tgl_Masuk) || '-',
          formatDateInput(s.Tgl_Selesai) || '-',
          unit,
          s.Jenis_Servis || '-',
          s.Nama_Bengkel || '-',
          `${s.Uraian_Servis || '-'}${s.Nama_Part ? ' | Part: ' + s.Nama_Part : ''}`,
          Number(s.KM_Saat_Servis || 0).toLocaleString('id-ID'),
          Number(s.Biaya_Servis || 0).toLocaleString('id-ID'),
          s.Status || '-',
          s.Dicatat_Oleh || s.Nama_User || s.Approved_By || '-'
        ];
      }),
      footnote: `Total Realisasi Biaya Servis (${periodLabel}): Rp ${totalBiayaServis.toLocaleString('id-ID')}`
    };
  }

  if (type === 'peminjaman') {
    const pending = filteredLoans.filter((l) => l.Status === 'Pending').length;
    const dipakai = filteredLoans.filter((l) => l.Status === 'Sedang_Dipakai').length;
    const selesai = filteredLoans.filter((l) => l.Status === 'Selesai').length;

    return {
      fileKey: 'laporan_peminjaman_kendaraan',
      title: 'Laporan Peminjaman Kendaraan Dinas Operasional',
      periodLabel,
      summaryCards: [
        { label: 'Total Pengajuan', value: filteredLoans.length },
        { label: 'Pending', value: pending },
        { label: 'Sedang Dipakai', value: dipakai },
        { label: 'Selesai', value: selesai }
      ],
      headers: ['ID', 'Peminjam', 'Unit Kerja', 'Kendaraan & Nopol', 'Tgl Pinjam', 'Lama', 'Tgl Kembali', 'Keperluan', 'Status', 'Admin'],
      rows: filteredLoans.map((l) => {
        const v = cacheVehicles.find((vh) => vh.ID_Kendaraan === l.ID_Kendaraan);
        const unit = v ? `${v.Merk_Type || '-'} (${v.Nopol_Merah || '-'})` : (l.ID_Kendaraan || '-');
        return [
          l.ID_Peminjaman || '-',
          l.Nama_Peminjam || '-',
          l.Divisi_Peminjam || '-',
          unit,
          formatDateInput(l.Tgl_Pinjam) || '-',
          l.Lama_Peminjaman || '-',
          formatDateInput(l.Tgl_Kembali_Aktual) || '-',
          l.Keperluan || l.Tujuan || '-',
          l.Status || '-',
          l.Approved_By || l.Dicatat_Oleh || '-'
        ];
      }),
      footnote: `Total transaksi peminjaman pada periode ini: ${filteredLoans.length} pengajuan.`
    };
  }

  if (type === 'mutasi') {
    return {
      fileKey: 'laporan_mutasi_pengguna',
      title: 'Laporan Riwayat Mutasi Pengguna Kendaraan Dinas (BAST)',
      periodLabel,
      summaryCards: [
        { label: 'Total Mutasi Periode', value: filteredMutations.length },
        { label: 'Total Mutasi Keseluruhan', value: cacheMutations.length }
      ],
      headers: ['ID Mutasi', 'Tgl Efektif', 'ID Kendaraan', 'Pengguna Lama', 'Pengguna Baru', 'No. BAST', 'Keterangan', 'Dicatat Oleh'],
      rows: filteredMutations.map((m) => {
        const isPool = m.Jenis_Mutasi === 'Kembali_Pool' || (!m.ID_User_Baru && !m.Nama_Pengguna_Baru);
        return [
          m.ID_Mutasi || '-',
          formatDateInput(m.Tgl_Efektif) || '-',
          m.ID_Kendaraan || '-',
          `${m.Nama_Pengguna_Lama || '-'} (${m.Unit_Lama || '-'})`,
          isPool ? 'Pool / Operasional' : `${m.Nama_Pengguna_Baru || '-'} (${m.Unit_Baru || '-'})`,
          m.No_BAST || '-',
          m.Keterangan || '-',
          m.Dicatat_Oleh || '-'
        ];
      }),
      footnote: `Total berita acara mutasi pada periode ini: ${filteredMutations.length} dokumen.`
    };
  }

  if (type === 'pajak') {
    const overdue = cacheTaxAlerts.filter((a) => a.Level === 'OVERDUE').length;
    const kritis = cacheTaxAlerts.filter((a) => a.Level === 'KRITIS').length;

    return {
      fileKey: 'laporan_masa_pajak',
      title: 'Laporan Status & Peringatan Masa Pajak Kendaraan (≤ 30 Hari)',
      periodLabel: `Per Tanggal: ${new Date().toISOString().slice(0, 10)}`,
      summaryCards: [
        { label: 'Total Jatuh Tempo ≤ 30 Hari', value: cacheTaxAlerts.length },
        { label: 'Terlewat (Overdue)', value: overdue },
        { label: 'Kritis (≤ 7 Hari)', value: kritis }
      ],
      headers: ['Level', 'Sisa Hari', 'No. Polisi', 'Merk / Tipe', 'Jenis Pajak', 'Jatuh Tempo', 'Pengguna'],
      rows: cacheTaxAlerts.map((a) => [
        a.Level || '-',
        formatDays(a.Sisa_Hari),
        a.Nopol_Merah || '-',
        a.Merk_Type || '-',
        a.Jenis_Pajak === 'STNK_5Thn' ? 'STNK 5 Tahunan' : 'Pajak Tahunan',
        a.Tgl_Jatuh_Tempo || '-',
        a.Nama_Pengguna || '-'
      ]),
      footnote: `Total unit yang memerlukan tindak lanjut perpanjangan pajak/STNK: ${cacheTaxAlerts.length} item.`
    };
  }

  // Default: Ringkasan Eksekutif (Semua Modul)
  const loanAlerts = computeLoanAlerts(cacheLoans);
  return {
    fileKey: 'laporan_ringkasan_eksekutif',
    title: 'Laporan Ringkasan Eksekutif Manajemen Kendaraan Dinas',
    periodLabel,
    summaryCards: [
      { label: 'Kendaraan Aktif', value: activeVehicles.length },
      { label: 'Pajak ≤ 30 Hari', value: cacheTaxAlerts.length },
      { label: 'Biaya Servis Periode', value: `Rp ${totalBiayaServis.toLocaleString('id-ID')}` },
      { label: 'Peminjaman Periode', value: filteredLoans.length }
    ],
    headers: ['Modul', 'Indikator Kinerja', 'Jumlah / Nilai', 'Keterangan'],
    rows: [
      ['Master Kendaraan', 'Total Kendaraan Aktif', `${activeVehicles.length} unit`, `Tersedia: ${activeVehicles.filter((v) => v.Status === 'Tersedia').length}, Dipinjam: ${activeVehicles.filter((v) => v.Status === 'Dipinjam').length}, Servis/Rusak: ${activeVehicles.filter((v) => ['Servis', 'Rusak_Berat'].includes(v.Status)).length}`],
      ['Masa Pajak (H-30)', 'Kendaraan Jatuh Tempo ≤ 30 Hari', `${cacheTaxAlerts.length} item`, `Overdue: ${cacheTaxAlerts.filter((a) => a.Level === 'OVERDUE').length}, Kritis ≤7 Hari: ${cacheTaxAlerts.filter((a) => a.Level === 'KRITIS').length}`],
      ['Servis Kendaraan', 'Jumlah Servis (Periode)', `${filteredServices.length} servis`, `Proses: ${filteredServices.filter((s) => s.Status === 'Proses').length}, Selesai: ${filteredServices.filter((s) => s.Status === 'Selesai').length}`],
      ['Servis Kendaraan', 'Total Realisasi Biaya Servis (Periode)', `Rp ${totalBiayaServis.toLocaleString('id-ID')}`, 'Akumulasi biaya servis pada periode terpilih'],
      ['Peminjaman Kendaraan', 'Pengajuan Peminjaman (Periode)', `${filteredLoans.length} pengajuan`, `Pending: ${filteredLoans.filter((l) => l.Status === 'Pending').length}, Dipakai: ${filteredLoans.filter((l) => l.Status === 'Sedang_Dipakai').length}, Selesai: ${filteredLoans.filter((l) => l.Status === 'Selesai').length}`],
      ['Peminjaman Kendaraan', 'Peringatan Pengembalian Aktif', `${loanAlerts.length} unit`, 'Peminjaman jatuh tempo hari ini / terlewat'],
      ['Mutasi Pengguna', 'Mutasi / Serah Terima (Periode)', `${filteredMutations.length} BAST`, `Total seluruh mutasi tercatat: ${cacheMutations.length} BAST`]
    ],
    footnote: 'Laporan ini dihasilkan secara otomatis dari sistem si-Kendis sebagai bahan pelaporan kepada pimpinan.'
  };
}

function renderReportPreview() {
  if (!reportPreviewArea) return;
  const data = buildReportData();

  const cardsHtml = data.summaryCards
    .map(
      (c) => `
        <div class="card">
          <div class="stat-label">${c.label}</div>
          <div class="stat-value" style="font-size: 1.35rem;">${c.value}</div>
        </div>
      `
    )
    .join('');

  const headHtml = data.headers.map((h) => `<th>${h}</th>`).join('');
  const bodyHtml = data.rows.length
    ? data.rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${data.headers.length}">Tidak ada data untuk periode/filter yang dipilih.</td></tr>`;

  reportPreviewArea.innerHTML = `
    <div style="margin-bottom: 14px;">
      <h3 class="section-title" style="margin-bottom: 4px;">${data.title}</h3>
      <div style="font-size: 0.85rem; color: var(--muted);">${data.periodLabel}</div>
    </div>
    <div class="summary-grid" style="margin-bottom: 18px;">${cardsHtml}</div>
    <div class="table-responsive">
      <table>
        <thead><tr>${headHtml}</tr></thead>
        <tbody>${bodyHtml}</tbody>
      </table>
    </div>
    <div style="margin-top: 12px; font-size: 0.85rem; color: var(--muted);">${data.footnote}</div>
  `;
}

function printExecutiveReport() {
  const data = buildReportData();
  const currentUser = AuthStore.getUser();
  const adminName = currentUser ? currentUser.nama : '-';
  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  const win = window.open('', '_blank', 'width=1024,height=740');
  if (!win) {
    alert('Popup cetak diblokir browser. Izinkan popup untuk mencetak laporan.');
    return;
  }

  const cardsHtml = data.summaryCards
    .map(
      (c) => `
        <div class="kpi-box">
          <div class="kpi-label">${c.label}</div>
          <div class="kpi-val">${c.value}</div>
        </div>
      `
    )
    .join('');

  const headHtml = data.headers.map((h) => `<th>${h}</th>`).join('');
  const bodyHtml = data.rows.length
    ? data.rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${data.headers.length}" style="text-align:center;">Tidak ada data.</td></tr>`;

  win.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>${data.title}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #1e293b; margin: 24px; font-size: 12px; }
        .doc-header { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #067ac1; padding-bottom: 10px; margin-bottom: 16px; }
        .doc-header img { width: 52px; height: 52px; object-fit: contain; }
        .doc-title { font-size: 16px; font-weight: 700; color: #067ac1; }
        .doc-sub { font-size: 11px; color: #475569; }
        .report-heading { text-align: center; margin-bottom: 14px; }
        .report-heading h2 { margin: 0; font-size: 15px; text-transform: uppercase; }
        .report-heading p { margin: 4px 0 0; font-size: 12px; color: #475569; }
        .kpi-grid { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
        .kpi-box { flex: 1; min-width: 140px; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
        .kpi-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
        .kpi-val { font-size: 15px; font-weight: 700; color: #067ac1; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #f1f5f9; font-weight: 700; }
        .footnote { font-size: 11px; color: #475569; margin-bottom: 20px; }
        .sign-grid { display: flex; justify-content: space-between; margin-top: 28px; }
        .sign-box { width: 38%; text-align: center; }
        .sign-space { height: 64px; }
        .sign-name { font-weight: 700; text-decoration: underline; }
        @media print { body { margin: 12mm; } }
      </style>
    </head>
    <body>
      <div class="doc-header">
        <img src="tut-wuri-handayani.svg" alt="Logo" />
        <div>
          <div class="doc-title">si-Kendis</div>
          <div class="doc-sub">Sistem Informasi Manajemen Kendaraan Dinas</div>
        </div>
      </div>
      <div class="report-heading">
        <h2>${data.title}</h2>
        <p>${data.periodLabel}</p>
      </div>
      <div class="kpi-grid">${cardsHtml}</div>
      <table>
        <thead><tr>${headHtml}</tr></thead>
        <tbody>${bodyHtml}</tbody>
      </table>
      <div class="footnote">${data.footnote}</div>
      <div style="text-align:right; font-size:11px; margin-bottom:6px;">Tanggal Cetak: ${todayStr}</div>
      <div class="sign-grid">
        <div class="sign-box">
          <div>Mengetahui,<br>Pimpinan</div>
          <div class="sign-space"></div>
          <div class="sign-name">( ............................ )</div>
        </div>
        <div class="sign-box">
          <div>Dibuat Oleh,<br>Admin Pengelola</div>
          <div class="sign-space"></div>
          <div class="sign-name">${adminName}</div>
        </div>
      </div>
      <script>window.onload = function () { window.print(); };</script>
    </body>
    </html>
  `);
  win.document.close();
}

function exportReportToCsv() {
  const data = buildReportData();
  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const lines = [
    data.headers.map(escapeCsv).join(','),
    ...data.rows.map((row) => row.map(escapeCsv).join(','))
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.fileKey}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

if (btnGenerateReport) btnGenerateReport.addEventListener('click', renderReportPreview);
if (rJenisLaporan) rJenisLaporan.addEventListener('change', renderReportPreview);
if (btnPrintReport) btnPrintReport.addEventListener('click', printExecutiveReport);
if (btnExportReportCsv) btnExportReportCsv.addEventListener('click', exportReportToCsv);

/* ==================== PILIHAN UPLOAD FILE / FOTO KAMERA REAL-TIME ==================== */
(function enhanceFileInputsWithCamera() {
  const fileInputs = document.querySelectorAll('input[type="file"]');
  fileInputs.forEach((input) => {
    if (input.dataset.cameraEnhanced === '1') return;
    input.dataset.cameraEnhanced = '1';

    const camInput = document.createElement('input');
    camInput.type = 'file';
    camInput.accept = 'image/*';
    camInput.setAttribute('capture', 'environment');
    camInput.className = 'hidden';

    camInput.addEventListener('change', () => {
      const file = camInput.files && camInput.files[0];
      if (!file) return;
      try {
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      } catch (_) {
        alert('Browser tidak mendukung pemindahan file kamera otomatis. Silakan gunakan tombol Upload File.');
      }
      camInput.value = '';
    });

    const bar = document.createElement('div');
    bar.className = 'upload-mode-bar';

    const btnUpload = document.createElement('button');
    btnUpload.type = 'button';
    btnUpload.className = 'btn btn-secondary btn-sm';
    btnUpload.textContent = 'Upload File';
    btnUpload.addEventListener('click', () => input.click());

    const btnCamera = document.createElement('button');
    btnCamera.type = 'button';
    btnCamera.className = 'btn btn-accent btn-sm';
    btnCamera.textContent = 'Foto Kamera';
    btnCamera.addEventListener('click', () => camInput.click());

    bar.appendChild(btnUpload);
    bar.appendChild(btnCamera);

    input.insertAdjacentElement('afterend', bar);
    bar.insertAdjacentElement('afterend', camInput);
  });
})();