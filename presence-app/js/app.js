// ===== STATE =====
let currentScreen = 'dashboard';
let currentCourse = 'Réseaux L3';
let demoIndex = 0;
let cameraStream = null;
let scanInterval = null;
let currentFilter = 'all';
let searchQuery = '';

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    document.getElementById('splash').style.opacity = '0';
    setTimeout(() => {
      document.getElementById('splash').style.display = 'none';
      document.getElementById('app').classList.remove('hidden');
    }, 500);
  }, 1800);

  renderDashboard();
  renderStudents();
  renderScanLog();
  renderAllSessions();
  renderStats();
  populateGenerator();

  // Set today's date in session form
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('new-date').value = today;
  document.getElementById('new-time').value = '08:00';
});

// ===== NAVIGATION =====
function switchScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));

  document.getElementById('screen-' + name).classList.add('active');

  const tabs = { dashboard: 0, scanner: 1, students: 2, stats: 4, generator: 4 };
  const tabEls = document.querySelectorAll('.nav-tab');
  const idx = { dashboard: 0, scanner: 1, students: 2, sessions: -1, stats: 3, generator: 4 };
  if (idx[name] >= 0) tabEls[idx[name]].classList.add('active');

  const titles = {
    dashboard: 'Tableau de bord',
    scanner: 'Scanner QR',
    students: 'Étudiants',
    sessions: 'Sessions',
    stats: 'Statistiques',
    generator: 'Cartes QR',
  };
  document.getElementById('header-title').textContent = titles[name] || name;
  currentScreen = name;

  if (name !== 'scanner') stopCamera();
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const isOpen = sidebar.classList.contains('open');
  sidebar.classList.toggle('open', !isOpen);
  overlay.classList.toggle('open', !isOpen);
}

// ===== DASHBOARD =====
function renderDashboard() {
  const present = DB.students.filter(s => s.status === 'present').length;
  const absent  = DB.students.filter(s => s.status === 'absent').length;
  const late    = DB.students.filter(s => s.status === 'late').length;
  document.getElementById('s-total').textContent   = DB.students.length;
  document.getElementById('s-present').textContent = present;
  document.getElementById('s-absent').textContent  = absent;
  document.getElementById('s-late').textContent    = late;

  // Sessions today
  const container = document.getElementById('sessions-today');
  container.innerHTML = DB.sessions.filter(s => s.date === '2026-04-11').map(s => `
    <div class="session-item">
      <div class="session-dot dot-${s.status}"></div>
      <div class="session-info">
        <div class="session-name">${s.course}</div>
        <div class="session-meta">${s.time} · ${s.room}</div>
      </div>
      <span class="badge badge-${s.status}">${s.status === 'active' ? 'En cours' : s.status === 'upcoming' ? 'À venir' : 'Terminé'}</span>
    </div>
  `).join('');

  // Week chart
  const chart = document.getElementById('week-chart');
  const labels = document.getElementById('week-labels');
  chart.innerHTML = DB.weekData.map((d, i) => `
    <div class="bar ${i === 3 ? 'bar-today' : ''}">
      <div class="bar-bg"><div class="bar-fill" style="height:${d.pct}%"></div></div>
    </div>
  `).join('');
  labels.innerHTML = DB.weekData.map(d => `<span class="week-lbl">${d.day}</span>`).join('');
}

// ===== SCANNER =====
function selectChip(el, course) {
  document.querySelectorAll('#course-chips .chip').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  currentCourse = course;
}

function triggerDemoScan() {
  const demo = DB.demoPool[demoIndex % DB.demoPool.length];
  demoIndex++;
  showScanResult(demo);
  if (demo.ok) {
    DB.scanLog.unshift({ ...demo, time: getCurrentTime() });
    renderScanLog();
    updateScanCount();
  }
}

function showScanResult(s) {
  const el = document.getElementById('scan-result');
  el.classList.remove('hidden', 'ok', 'err');
  el.classList.add(s.ok ? 'ok' : 'err');
  el.innerHTML = `
    <div class="scan-result-icon">${s.ok ? '✅' : '❌'}</div>
    <div>
      <div class="scan-result-name">${s.name}</div>
      <div class="scan-result-detail">${s.ok ? s.id + ' — ' + (s.late ? 'En retard · ' : 'Présent · ') + currentCourse : 'QR code invalide ou expiré'}</div>
    </div>`;
  setTimeout(() => el.classList.add('hidden'), 4000);
}

function renderScanLog() {
  const log = document.getElementById('scan-log');
  log.innerHTML = DB.scanLog.map(s => `
    <div class="student-row">
      <div class="avatar ${s.av}">${s.initials}</div>
      <div class="student-info">
        <div class="student-name">${s.name}</div>
        <div class="student-id">${s.id}</div>
      </div>
      <span class="presence-badge ${s.late ? 'p-late' : 'p-present'}">${s.late ? '⏱' : '✓'} ${s.time}</span>
    </div>`).join('');
}

function updateScanCount() {
  document.getElementById('scan-count').textContent = DB.scanLog.length;
}

// Camera
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    cameraStream = stream;
    const video = document.getElementById('qr-video');
    video.srcObject = stream;
    document.getElementById('camera-scanner').classList.remove('hidden');
    document.getElementById('demo-scanner').classList.add('hidden');
    startQRDetection();
  } catch (e) {
    alert('Accès caméra refusé ou non disponible. Utilisez le mode démo.');
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  if (scanInterval) { clearInterval(scanInterval); scanInterval = null; }
  document.getElementById('camera-scanner').classList.add('hidden');
  document.getElementById('demo-scanner').classList.remove('hidden');
}

function startQRDetection() {
  const video = document.getElementById('qr-video');
  const canvas = document.getElementById('qr-canvas');
  const ctx = canvas.getContext('2d');

  scanInterval = setInterval(() => {
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });
      if (code) {
        processQRCode(code.data);
      }
    }
  }, 300);
}

function processQRCode(data) {
  try {
    const parsed = JSON.parse(data);
    const student = DB.students.find(s => s.id === parsed.id);
    if (student) {
      const alreadyScanned = DB.scanLog.find(l => l.id === student.id);
      if (!alreadyScanned) {
        const entry = { name: student.name, id: student.id, time: getCurrentTime(), ok: true, av: student.av, initials: student.initials };
        DB.scanLog.unshift(entry);
        showScanResult(entry);
        renderScanLog();
        updateScanCount();
      } else {
        showScanResult({ ok: false, name: 'Déjà enregistré', id: student.id });
      }
    } else {
      showScanResult({ ok: false, name: 'Étudiant inconnu', id: data });
    }
  } catch(e) {
    // Not JSON, try matching ID directly
    const student = DB.students.find(s => s.id === data.trim());
    if (student) {
      const entry = { name: student.name, id: student.id, time: getCurrentTime(), ok: true, av: student.av, initials: student.initials };
      DB.scanLog.unshift(entry);
      showScanResult(entry);
      renderScanLog();
      updateScanCount();
    } else {
      showScanResult({ ok: false, name: 'QR non reconnu', id: data });
    }
  }
}

// ===== STUDENTS =====
function renderStudents() {
  let list = DB.students;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(s => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
  }
  if (currentFilter !== 'all') {
    list = list.filter(s => s.status === currentFilter);
  }

  const container = document.getElementById('students-list');
  if (list.length === 0) {
    container.innerHTML = '<div style="padding:24px;text-align:center;color:#718096;font-size:14px;">Aucun étudiant trouvé</div>';
    return;
  }
  container.innerHTML = list.map(s => `
    <div class="student-row">
      <div class="avatar ${s.av}">${s.initials}</div>
      <div class="student-info">
        <div class="student-name">${s.name}</div>
        <div class="student-id">${s.id}</div>
      </div>
      <span class="presence-badge ${s.status === 'present' ? 'p-present' : s.status === 'absent' ? 'p-absent' : 'p-late'}">
        ${s.status === 'present' ? '✓ Présent' : s.status === 'absent' ? '✗ Absent' : '⏱ Retard'}
      </span>
    </div>`).join('');
}

function filterStudents(val) {
  searchQuery = val;
  renderStudents();
}

function filterByStatus(el, status) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  currentFilter = status;
  renderStudents();
}

// ===== SESSIONS =====
function renderAllSessions() {
  const container = document.getElementById('all-sessions');
  container.innerHTML = DB.sessions.map(s => `
    <div class="session-item">
      <div class="session-dot dot-${s.status}"></div>
      <div class="session-info">
        <div class="session-name">${s.course}</div>
        <div class="session-meta">${s.date} · ${s.time} · ${s.room}</div>
      </div>
      <span class="badge badge-${s.status}">${s.status === 'active' ? 'En cours' : s.status === 'upcoming' ? 'À venir' : 'Terminé'}</span>
    </div>`).join('');
}

function addSession() {
  const course = document.getElementById('new-course').value;
  const date   = document.getElementById('new-date').value;
  const time   = document.getElementById('new-time').value;
  const room   = document.getElementById('new-room').value || 'Non spécifiée';
  if (!date || !time) { alert('Veuillez remplir tous les champs.'); return; }

  const newSession = {
    id: DB.sessions.length + 1,
    course, date, room,
    time: time + ' – ' + addHours(time, 2),
    status: 'upcoming'
  };
  DB.sessions.unshift(newSession);
  renderAllSessions();
  renderDashboard();
  document.getElementById('new-room').value = '';
}

// ===== STATS =====
function renderStats() {
  // Top students
  const sorted = [...DB.students].sort((a, b) => b.pct - a.pct).slice(0, 5);
  const medals = ['🥇','🥈','🥉','4️⃣','5️⃣'];
  document.getElementById('top-students').innerHTML = sorted.map((s, i) => `
    <div class="top-item">
      <span class="medal">${medals[i]}</span>
      <div class="avatar ${s.av}" style="width:32px;height:32px;font-size:11px">${s.initials}</div>
      <div class="student-info">
        <div class="student-name">${s.name}</div>
        <div class="student-id">${s.id}</div>
      </div>
      <span class="top-pct">${s.pct}%</span>
    </div>`).join('');

  // Course stats
  document.getElementById('course-stats').innerHTML = DB.courseStats.map(c => `
    <div class="course-stat">
      <div class="course-stat-top">
        <span>${c.name}</span>
        <span class="course-pct">${c.pct}%</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${c.pct}%"></div></div>
    </div>`).join('');

  // Notifications
  document.getElementById('notifications').innerHTML = DB.notifications.map(n => `
    <div class="notif-item">
      <div class="${n.read ? 'notif-dot-read' : 'notif-dot-unread'}"></div>
      <div>
        <div class="notif-text">${n.text}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    </div>`).join('');
}

// ===== QR GENERATOR =====
function populateGenerator() {
  const sel = document.getElementById('gen-student');
  sel.innerHTML = DB.students.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function generateCard() {
  const selId = document.getElementById('gen-student').value;
  const student = DB.students.find(s => s.id === selId);
  if (!student) return;

  document.getElementById('card-avatar').textContent = student.initials;
  document.getElementById('card-name').textContent   = student.name;
  document.getElementById('card-id').textContent     = student.id;

  const qrContainer = document.getElementById('qr-display');
  qrContainer.innerHTML = '';

  const qrData = JSON.stringify({ id: student.id, name: student.name, univ: 'Université de Douala', year: '2025/2026' });

  try {
    new QRCode(qrContainer, {
      text: qrData,
      width: 120, height: 120,
      colorDark: '#1a56a0',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch(e) {
    qrContainer.innerHTML = `<div style="width:120px;height:120px;background:#f0f4f8;display:flex;align-items:center;justify-content:center;font-size:11px;color:#718096;text-align:center;border-radius:6px;">QR: ${student.id}</div>`;
  }

  document.getElementById('card-preview-box').style.display = 'block';
}

function updatePreview() {}

function printCard() {
  window.print();
}

// ===== HELPERS =====
function getCurrentTime() {
  const now = new Date();
  return now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
}

function addHours(timeStr, hours) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h + hours;
  return total.toString().padStart(2,'0') + ':' + m.toString().padStart(2,'0');
}
