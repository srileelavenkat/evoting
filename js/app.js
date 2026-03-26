// ════════════════════════════════════════════
//  app.js — Router, Toast, Init
// ════════════════════════════════════════════

/* ── Page Router ── */
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + name);
  if (!target) { console.warn('Page not found:', name); return; }
  target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Load page-specific data
  switch (name) {
    case 'voter-dashboard': loadVoterDashboard(); break;
    case 'admin':           loadAdminDashboard(); break;
  }
}

/* ── Toast Notifications ── */
function showToast(msg, type = 'info') {
  const icon = { success: '✅', error: '❌', info: 'ℹ️' }[type] || 'ℹ️';
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(toast);
  setTimeout(() => {
    toast.style.transition = 'opacity .4s, transform .4s';
    toast.style.opacity    = '0';
    toast.style.transform  = 'translateX(20px)';
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  showPage('landing');
  console.log('✅ ElectroVote loaded successfully.');
  console.log('Demo Logins:');
  console.log('  Voter → priya@vote.com / pass123');
  console.log('  Admin → admin@vote.com / admin123');
});
