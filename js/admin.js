// ════════════════════════════════════════════
//  admin.js — Admin Panel (elections, voters, logs)
// ════════════════════════════════════════════

function loadAdminDashboard() {
  if (!APP.currentUser || APP.currentUser.role !== 'admin') return showPage('login');

  const totalVotes = APP.elections.reduce(
    (s, e) => s + e.candidates.reduce((sv, c) => sv + c.votes, 0), 0
  );
  document.getElementById('adm-kpi-el').textContent     = APP.elections.length;
  document.getElementById('adm-kpi-voters').textContent = APP.users.filter(u => u.role === 'voter').length;
  document.getElementById('adm-kpi-votes').textContent  = totalVotes;

  renderAdminElections();
  renderAdminVoters();
  renderAdminLogs();
  initCandidateInputs();
}

/* ── Elections table ── */
function renderAdminElections() {
  const tbody = document.getElementById('admin-el-tbody');
  tbody.innerHTML = APP.elections.map(el => {
    const total  = el.candidates.reduce((s,c) => s + c.votes, 0);
    const badge  = el.status === 'active'
      ? `<span class="status-tag st-active">ACTIVE</span>`
      : `<span class="status-tag st-closed">CLOSED</span>`;
    const toggleLabel = el.status === 'active' ? 'Close' : 'Reopen';
    return `
      <tr>
        <td><strong>${el.title}</strong></td>
        <td>${badge}</td>
        <td>${el.candidates.length}</td>
        <td>${total}</td>
        <td style="display:flex;gap:.45rem;flex-wrap:wrap">
          <button class="btn btn-ghost" style="font-size:.75rem;padding:.3rem .75rem"
            onclick="toggleElectionStatus('${el.id}')">${toggleLabel}</button>
          <button class="btn btn-ghost" style="font-size:.75rem;padding:.3rem .75rem"
            onclick="openResults('${el.id}')">📊 Results</button>
        </td>
      </tr>`;
  }).join('');
}

function toggleElectionStatus(eid) {
  const el = APP.elections.find(e => e.id === eid);
  el.status = el.status === 'active' ? 'closed' : 'active';
  addLog('ELECTION_STATUS', APP.currentUser.email, `"${el.title}" → ${el.status.toUpperCase()}`);
  showToast(`Election ${el.status === 'active' ? 'reopened' : 'closed'} successfully.`, 'success');
  loadAdminDashboard();
}

/* ── Voters table ── */
function renderAdminVoters() {
  const tbody = document.getElementById('admin-voters-tbody');
  tbody.innerHTML = APP.users.map(u => {
    const roleTag   = u.role === 'admin'
      ? `<span class="role-tag rt-admin">ADMIN</span>`
      : `<span class="role-tag rt-voter">VOTER</span>`;
    const statusTag = u.active
      ? `<span class="status-tag st-active">Active</span>`
      : `<span class="status-tag st-closed">Inactive</span>`;
    return `
      <tr>
        <td><strong>${u.name}</strong></td>
        <td style="color:var(--muted)">${u.email}</td>
        <td>${roleTag}</td>
        <td style="color:var(--muted)">${u.registered}</td>
        <td>${statusTag}</td>
      </tr>`;
  }).join('');
}

/* ── Audit Log table ── */
function renderAdminLogs() {
  const tbody = document.getElementById('admin-logs-tbody');
  tbody.innerHTML = [...APP.auditLog].reverse().map(l => `
    <tr>
      <td style="font-family:monospace;font-size:.78rem;color:var(--muted)">${l.time}</td>
      <td>
        <span style="font-size:.7rem;font-weight:700;letter-spacing:.05em;
          background:rgba(0,212,255,.08);color:var(--accent);
          padding:2px 8px;border-radius:4px">${l.action}</span>
      </td>
      <td style="color:var(--muted);font-size:.85rem">${l.user}</td>
      <td style="color:var(--text);font-size:.85rem">${l.detail}</td>
    </tr>`).join('');
}

/* ── Tab switching ── */
function switchTab(btn, name) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
  if (name === 'create') initCandidateInputs();
}

/* ── Create Election ── */
function initCandidateInputs() {
  const cont = document.getElementById('cand-inputs');
  cont.innerHTML = '';
  addCandInputTo(cont);
  addCandInputTo(cont);
}

function addCandInput() {
  addCandInputTo(document.getElementById('cand-inputs'));
}

function addCandInputTo(cont) {
  const n   = cont.children.length + 1;
  const row = document.createElement('div');
  row.className = 'cand-row';
  row.innerHTML = `
    <input type="text" placeholder="Candidate ${n} name" class="cand-name-input"/>
    <input type="text" placeholder="Party / Group" class="cand-party-input" style="max-width:160px"/>
    ${n > 2 ? `<button class="btn btn-ghost" style="padding:.45rem .7rem;font-size:.8rem" onclick="this.parentElement.remove()">✕</button>` : '<div style="width:44px"></div>'}`;
  cont.appendChild(row);
}

function createElection() {
  const title = document.getElementById('new-el-title').value.trim();
  const desc  = document.getElementById('new-el-desc').value.trim();

  if (!title) return showToast('Please enter an election title.', 'error');

  const rows       = document.querySelectorAll('#cand-inputs .cand-row');
  const colors     = ['#00d4ff','#8b5cf6','#10b981','#f59e0b','#ef4444','#a78bfa'];
  const candidates = [];

  rows.forEach((row, i) => {
    const name  = row.querySelector('.cand-name-input').value.trim();
    const party = row.querySelector('.cand-party-input').value.trim();
    if (name) {
      candidates.push({
        id: 'c' + Date.now() + i,
        name, party,
        color: colors[i % colors.length],
        votes: 0
      });
    }
  });

  if (candidates.length < 2)
    return showToast('Please add at least 2 candidates.', 'error');

  const newEl = {
    id: 'e' + Date.now(),
    title,
    desc: desc || 'Cast your vote for this election.',
    status: 'active',
    candidates,
    voted: []
  };
  APP.elections.unshift(newEl);
  addLog('ELECTION_CREATED', APP.currentUser.email, title);

  // Reset form
  document.getElementById('new-el-title').value = '';
  document.getElementById('new-el-desc').value  = '';
  initCandidateInputs();

  showToast(`Election "${title}" created successfully! 🚀`, 'success');
  loadAdminDashboard();

  // Switch to elections tab
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelector('[data-tab="elections"]').classList.add('active');
  document.getElementById('tab-elections').classList.add('active');
}
