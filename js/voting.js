// ═══════════════════════════════════════
//  voting.js — Voter Dashboard & Ballot
// ═══════════════════════════════════════

/* ── Voter Dashboard ── */
function loadVoterDashboard() {
  if (!APP.currentUser) return showPage('login');

  const user   = APP.currentUser;
  const active = APP.elections.filter(e => e.status === 'active');
  const closed = APP.elections.filter(e => e.status === 'closed');
  const cast   = APP.elections.filter(e => e.voted.includes(user.id)).length;

  // Greeting
  document.getElementById('voter-name-display').textContent = user.name.split(' ')[0];
  document.getElementById('voter-date-display').textContent =
    new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  // KPIs
  document.getElementById('kpi-active').textContent = active.length;
  document.getElementById('kpi-cast').textContent   = cast;
  document.getElementById('kpi-closed').textContent  = closed.length;

  // Grids
  const liveGrid   = document.getElementById('live-elections-grid');
  const closedGrid = document.getElementById('closed-elections-grid');

  liveGrid.innerHTML = active.length
    ? active.map(e => buildElectionCard(e, user)).join('')
    : '<p class="empty-note">No active elections at this time.</p>';

  closedGrid.innerHTML = closed.length
    ? closed.map(e => buildElectionCard(e, user)).join('')
    : '<p class="empty-note">No closed elections yet.</p>';
}

function buildElectionCard(el, user) {
  const hasVoted   = el.voted.includes(user.id);
  const totalVotes = el.candidates.reduce((s, c) => s + c.votes, 0);

  const statusBadge = el.status === 'active'
    ? `<span class="badge-status bs-live">LIVE</span>`
    : `<span class="badge-status bs-closed">CLOSED</span>`;

  const votedBadge = hasVoted
    ? `<span class="badge-status bs-voted" style="margin-left:.4rem">VOTED ✓</span>`
    : '';

  let actionBtn;
  if (el.status === 'active' && !hasVoted) {
    actionBtn = `<button class="btn btn-success" style="font-size:.78rem;padding:.38rem .9rem" onclick="openVotingBooth('${el.id}')">Vote Now →</button>`;
  } else {
    actionBtn = `<button class="btn btn-ghost" style="font-size:.78rem;padding:.38rem .9rem" onclick="openResults('${el.id}')">📊 Results</button>`;
  }

  return `
    <div class="e-card">
      <div class="ec-top">
        <div class="ec-title">${el.title} ${votedBadge}</div>
        ${statusBadge}
      </div>
      <p class="ec-desc">${el.desc}</p>
      <div class="ec-foot">
        <span>👥 ${totalVotes} votes &nbsp;·&nbsp; ${el.candidates.length} candidates</span>
        ${actionBtn}
      </div>
    </div>`;
}

/* ── Voting Booth ── */
function openVotingBooth(eid) {
  const el = APP.elections.find(e => e.id === eid);
  if (!el) return;
  if (!APP.currentUser) return showPage('login');
  if (el.status !== 'active') return showToast('This election is closed.', 'error');
  if (el.voted.includes(APP.currentUser.id))
    return showToast('You have already voted in this election.', 'error');

  APP.currentElectionId   = eid;
  APP.selectedCandidateId = null;

  document.getElementById('voting-title').textContent = el.title;
  document.getElementById('voting-desc').textContent  = el.desc;
  document.getElementById('vote-progress').style.width = '40%';

  const list   = document.getElementById('candidate-list');
  const colors = ['#00d4ff','#8b5cf6','#10b981','#f59e0b','#ef4444','#a78bfa'];

  list.innerHTML = el.candidates.map((c, i) => {
    const initials = c.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
    const col      = c.color || colors[i % colors.length];
    return `
      <div class="cand-card" id="card-${c.id}" onclick="pickCandidate('${c.id}')">
        <div class="cand-avatar" style="background:${col}22;color:${col}">${initials}</div>
        <div class="cand-info">
          <div class="cand-name">${c.name}</div>
          <div class="cand-party">${c.party || 'Independent'}</div>
        </div>
        <div class="cand-radio" id="radio-${c.id}"></div>
      </div>`;
  }).join('');

  showPage('voting');
}

function pickCandidate(cid) {
  APP.selectedCandidateId = cid;
  document.querySelectorAll('.cand-card').forEach(el => el.classList.remove('picked'));
  document.getElementById('card-' + cid).classList.add('picked');
  document.getElementById('vote-progress').style.width = '75%';
}

function castVote() {
  if (!APP.selectedCandidateId)
    return showToast('Please select a candidate before casting your ballot.', 'error');

  const el   = APP.elections.find(e => e.id === APP.currentElectionId);
  const cand = el.candidates.find(c => c.id === APP.selectedCandidateId);

  // Record vote
  cand.votes++;
  el.voted.push(APP.currentUser.id);
  APP.lastConfirmedElectionId = el.id;

  addLog('VOTE_CAST', APP.currentUser.email, `Voted in: ${el.title}`);

  // Show confirmation
  document.getElementById('vote-progress').style.width = '100%';
  document.getElementById('confirm-hash').textContent  = genHash();
  showToast('Your ballot has been cast successfully! 🗳️', 'success');
  showPage('confirmation');
}

function viewResultsFromConfirm() {
  openResults(APP.lastConfirmedElectionId);
}
