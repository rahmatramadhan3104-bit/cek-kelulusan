// =============================================
//  SHARED STORAGE KEY
// =============================================
const STORAGE_KEY = 'kelulusan_mahasiswa';

// =============================================
//  UTILITY: Get & Save Data from localStorage
// =============================================
function getData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// =============================================
//  STATUS LOGIC
//  - Nilai > 75  → LULUS
//  - Nilai <= 75 → TIDAK LULUS
// =============================================
function getStatus(ipk) {
  const v = parseFloat(ipk);
  if (isNaN(v)) return 'unknown';
  if (v > 75) return 'lulus';
  return 'tidak';
}

// =============================================
//  INDEX PAGE (index.html)
// =============================================
if (document.getElementById('studentList')) {

  // Logo click → go to admin
  document.getElementById('logoBtn').addEventListener('click', function () {
    window.location.href = 'admin.html';
  });

  // Enter key on search
  document.getElementById('searchInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') searchData();
  });

  renderStudentPage();
}

function renderStudentPage(filter) {
  let data = getData();

  if (filter && filter.trim() !== '') {
    const q = filter.trim().toLowerCase();
    data = data.filter(m =>
      m.nim.toLowerCase().includes(q) ||
      m.nama.toLowerCase().includes(q) ||
      m.prodi.toLowerCase().includes(q)
    );
  }

  // Stats
  const total   = data.length;
  const lulus   = data.filter(m => getStatus(m.ipk) === 'lulus').length;
  const tidakOrUnknown = data.filter(m => getStatus(m.ipk) !== 'lulus').length;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statLulus').textContent = lulus;
  document.getElementById('statTidak').textContent = tidakOrUnknown;

  // Render cards
  const list = document.getElementById('studentList');
  const emptyState = document.getElementById('emptyState');

  // Clear previous cards (keep emptyState)
  const existing = list.querySelectorAll('.student-card');
  existing.forEach(c => c.remove());

  if (data.length === 0) {
    emptyState.style.display = '';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  data.forEach(m => {
    const status = getStatus(m.ipk);
    const card = document.createElement('div');
    card.className = 'student-card ' + status;

    let badgeHTML = '';
    let badgeClass = '';
    if (status === 'lulus') {
      badgeHTML = '✅ SELAMAT! ANDA LULUS 🎉';
      badgeClass = 'badge-lulus';
    } else if (status === 'tidak') {
      badgeHTML = '❌ TIDAK LULUS ✖';
      badgeClass = 'badge-tidak';
    } else {
      badgeHTML = '⚠ UNKNOWN';
      badgeClass = 'badge-unknown';
    }

    card.innerHTML = `
      <div class="avatar">${m.nama.charAt(0).toUpperCase()}</div>
      <div class="student-info">
        <div class="name">${escHtml(m.nama)}</div>
        <div class="detail">
          <span>NIM:</span> ${escHtml(m.nim)}<br>
          <span>Prodi:</span> ${escHtml(m.prodi)}<br>
          <span>Nilai:</span> ${parseFloat(m.ipk).toFixed(0)}
        </div>
      </div>
      <div class="status-badge ${badgeClass}">${badgeHTML}</div>
    `;

    list.appendChild(card);
  });
}

function searchData() {
  const q = document.getElementById('searchInput').value;
  renderStudentPage(q);
}

// =============================================
//  ADMIN PAGE (admin.html)
// =============================================
if (document.getElementById('loginPage')) {

  const isLoggedIn = sessionStorage.getItem('admin_logged_in');
  if (isLoggedIn === '1') {
    showAdminPanel();
  }

  // Enter key on login
  document.getElementById('loginPass').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doLogin();
  });
}

function doLogin() {
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;
  const err  = document.getElementById('loginError');

  if (user === 'admin' && pass === '123') {
    sessionStorage.setItem('admin_logged_in', '1');
    err.textContent = '';
    showAdminPanel();
  } else {
    err.textContent = 'Username atau password salah!';
  }
}

function doLogout() {
  sessionStorage.removeItem('admin_logged_in');
  document.getElementById('adminPage').classList.add('hidden');
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('loginPass').value = '';
}

function showAdminPanel() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('adminPage').classList.remove('hidden');
  renderAdminTable();
}

function renderAdminTable() {
  const data = getData();
  const tbody = document.getElementById('adminTableBody');
  const emptyAdmin = document.getElementById('emptyAdmin');
  tbody.innerHTML = '';

  if (data.length === 0) {
    emptyAdmin.style.display = '';
    return;
  }
  emptyAdmin.style.display = 'none';

  data.forEach((m, idx) => {
    const status = getStatus(m.ipk);
    let statusTxt = '';
    let statusClass = '';
    if (status === 'lulus')   { statusTxt = 'LULUS';    statusClass = 'tbl-lulus'; }
    else if (status === 'tidak') { statusTxt = 'TIDAK LULUS'; statusClass = 'tbl-tidak'; }
    else                      { statusTxt = 'UNKNOWN';  statusClass = 'tbl-unknown'; }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escHtml(m.nim)}</td>
      <td>${escHtml(m.nama)}</td>
      <td>${escHtml(m.prodi)}</td>
      <td>${parseFloat(m.ipk).toFixed(0)}</td>
      <td class="${statusClass}">${statusTxt}</td>
      <td><button class="btn-delete" onclick="hapusMahasiswa(${idx})">Hapus</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function tambahMahasiswa() {
  const nim   = document.getElementById('inputNIM').value.trim();
  const nama  = document.getElementById('inputNama').value.trim();
  const prodi = document.getElementById('inputProdi').value.trim();
  const ipk   = document.getElementById('inputNilai').value.trim();

  if (!nim || !nama || !prodi || !ipk) {
    alert('Semua field harus diisi!');
    return;
  }

  const ipkNum = parseFloat(ipk);
  if (isNaN(ipkNum) || ipkNum < 0 || ipkNum > 100) {
    alert('Nilai harus berupa angka antara 0 dan 100!');
    return;
  }

  const data = getData();

  // Check duplicate NIM
  if (data.find(m => m.nim === nim)) {
    alert('NIM sudah terdaftar!');
    return;
  }

  data.push({ nim, nama, prodi, ipk: ipkNum.toFixed(2) });
  saveData(data);

  // Clear inputs
  document.getElementById('inputNIM').value   = '';
  document.getElementById('inputNama').value  = '';
  document.getElementById('inputProdi').value = '';
  document.getElementById('inputNilai').value = '';

  renderAdminTable();
  alert(`Data ${nama} berhasil ditambahkan!`);
}

function hapusMahasiswa(idx) {
  const data = getData();
  const nama = data[idx].nama;
  if (!confirm(`Hapus data ${nama}?`)) return;
  data.splice(idx, 1);
  saveData(data);
  renderAdminTable();
}

function exportExcel() {
  const data = getData();

  if (data.length === 0) {
    alert('Tidak ada data untuk diekspor!');
    return;
  }

  // Build worksheet data
  const wsData = [
    ['NIM', 'Nama', 'Prodi', 'IPK', 'Status']
  ];

  data.forEach(m => {
    const status = getStatus(m.ipk);
    let statusTxt = '';
    if (status === 'lulus')      statusTxt = 'LULUS';
    else if (status === 'tidak') statusTxt = 'TIDAK LULUS';
    else                         statusTxt = 'UNKNOWN';

    wsData.push([m.nim, m.nama, m.prodi, parseFloat(m.ipk), statusTxt]);
  });

  // Check if SheetJS is loaded
  if (typeof XLSX === 'undefined') {
    alert('Library XLSX belum dimuat. Coba refresh halaman.');
    return;
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths
  ws['!cols'] = [
    { wch: 12 },
    { wch: 22 },
    { wch: 18 },
    { wch: 8 },
    { wch: 14 }
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Data Kelulusan');
  XLSX.writeFile(wb, 'data_kelulusan_mahasiswa.xlsx');
}

// =============================================
//  HELPER
// =============================================
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}