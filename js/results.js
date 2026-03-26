// ═══════════════════════════════════════════════
//  results.js — Results page, Pie & Bar charts
// ═══════════════════════════════════════════════

function openResults(eid) {
  const el = APP.elections.find(e => e.id === eid);
  if (!el) return;
  APP.currentElectionId = eid;
  renderResultsPage(el);
  showPage('results');
}

function goBackFromResults() {
  if (APP.currentUser && APP.currentUser.role === 'admin') showPage('admin');
  else showPage('voter-dashboard');
}

function renderResultsPage(el) {
  const total  = el.candidates.reduce((s,c) => s + c.votes, 0);
  const sorted = [...el.candidates].sort((a,b) => b.votes - a.votes);
  const winner = sorted[0];
  const winPct = total > 0 ? Math.round((winner.votes / total) * 100) : 0;

  document.getElementById('results-title').textContent = el.title;
  document.getElementById('results-meta').textContent  =
    `${total} total votes  ·  ${el.candidates.length} candidates  ·  Status: ${el.status.toUpperCase()}`;
  document.getElementById('winner-name').textContent = winner.name;
  document.getElementById('winner-pct').textContent  =
    `${winner.votes} votes (${winPct}%)${winner.party ? ' · ' + winner.party : ''}`;

  // ── Result Bars ──────────────────────────────
  const medals = ['🥇','🥈','🥉'];
  document.getElementById('result-bars-list').innerHTML = sorted.map((c, i) => {
    const pct = total > 0 ? Math.round((c.votes / total) * 100) : 0;
    return `
      <div class="result-bar-item">
        <div class="rb-top">
          <div class="rb-name">
            <span>${medals[i] || ''}</span>
            ${c.name}
            ${c.party ? `<span class="rb-party">(${c.party})</span>` : ''}
          </div>
          <div class="rb-stats">
            <span class="rb-votes">${c.votes} votes</span>
            <span class="rb-pct">${pct}%</span>
          </div>
        </div>
        <div class="rb-track">
          <div class="rb-fill" id="rbf-${c.id}" style="background:${c.color || '#00d4ff'}"></div>
        </div>
      </div>`;
  }).join('');

  // Animate bars after DOM paints
  setTimeout(() => {
    sorted.forEach(c => {
      const pct = total > 0 ? Math.round((c.votes / total) * 100) : 0;
      const el2 = document.getElementById('rbf-' + c.id);
      if (el2) el2.style.width = pct + '%';
    });
  }, 80);

  // Draw charts after slight delay
  setTimeout(() => {
    drawPieChart(sorted, total);
    drawBarChart(sorted, total);
  }, 200);
}

/* ── PIE CHART ──────────────────────────────── */
function drawPieChart(sorted, total) {
  const canvas = document.getElementById('pieChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const W   = canvas.offsetWidth  || 300;
  const H   = canvas.offsetHeight || 260;
  canvas.width  = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  if (total === 0) {
    ctx.fillStyle = '#5a7090';
    ctx.font = '14px DM Sans';
    ctx.textAlign = 'center';
    ctx.fillText('No votes yet', W / 2, H / 2);
    return;
  }

  const cx = W / 2;
  const cy = H / 2 - 18;
  const r  = Math.min(cx, cy) - 16;
  const fallback = ['#00d4ff','#8b5cf6','#10b981','#f59e0b','#ef4444'];

  let angle = -Math.PI / 2;
  sorted.forEach((c, i) => {
    const slice = (c.votes / total) * 2 * Math.PI;
    const col   = c.color || fallback[i % fallback.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = '#090d18';
    ctx.lineWidth   = 2.5;
    ctx.stroke();
    angle += slice;
  });

  // Legend row(s)
  const legY = cy + r + 22;
  ctx.font = '11px DM Sans';
  let lx = 8;
  sorted.forEach((c, i) => {
    const col   = c.color || fallback[i % fallback.length];
    const pct   = Math.round((c.votes / total) * 100);
    const label = `${c.name.split(' ')[0]} ${pct}%`;
    const tw    = ctx.measureText(label).width + 18;
    if (lx + tw > W) lx = 8;

    const rowY = legY + Math.floor(i / 3) * 16;
    ctx.fillStyle = col;
    ctx.fillRect(lx, rowY, 10, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(label, lx + 14, rowY + 9);
    lx += tw;
  });
}

/* ── BAR CHART ──────────────────────────────── */
function drawBarChart(sorted, total) {
  const canvas = document.getElementById('barChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const W   = canvas.offsetWidth  || 300;
  const H   = canvas.offsetHeight || 260;
  canvas.width  = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  if (total === 0) {
    ctx.fillStyle = '#5a7090';
    ctx.font = '14px DM Sans';
    ctx.textAlign = 'center';
    ctx.fillText('No votes yet', W / 2, H / 2);
    return;
  }

  const padL = 28, padR = 12, padT = 20, padB = 48;
  const cW   = W - padL - padR;
  const cH   = H - padT - padB;
  const maxV = Math.max(...sorted.map(c => c.votes));
  const n    = sorted.length;
  const gap  = cW / n;
  const barW = gap * 0.52;
  const fallback = ['#00d4ff','#8b5cf6','#10b981','#f59e0b','#ef4444'];

  // Grid lines
  for (let g = 0; g <= 4; g++) {
    const y = padT + cH - (g / 4) * cH;
    ctx.strokeStyle = '#1e2d42';
    ctx.lineWidth   = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillStyle  = '#5a7090';
    ctx.font       = '10px DM Sans';
    ctx.textAlign  = 'right';
    ctx.fillText(Math.round((g / 4) * maxV), padL - 4, y + 3);
  }

  sorted.forEach((c, i) => {
    const col  = c.color || fallback[i % fallback.length];
    const bh   = maxV > 0 ? (c.votes / maxV) * cH : 0;
    const bx   = padL + i * gap + (gap - barW) / 2;
    const by   = padT + cH - bh;

    // Gradient bar
    const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
    grad.addColorStop(0, col);
    grad.addColorStop(1, col + '44');
    ctx.fillStyle = grad;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(bx, by, barW, bh, [4, 4, 0, 0]);
    } else {
      ctx.rect(bx, by, barW, bh);
    }
    ctx.fill();

    // Value on top
    ctx.fillStyle  = col;
    ctx.font       = 'bold 11px Syne, sans-serif';
    ctx.textAlign  = 'center';
    ctx.fillText(c.votes, bx + barW / 2, by - 6);

    // Name below
    const short = c.name.split(' ')[0];
    ctx.fillStyle = '#94a3b8';
    ctx.font      = '10px DM Sans';
    ctx.fillText(short, bx + barW / 2, H - padB + 16);
  });
}

/* ── Export Report ───────────────────────────── */
function exportReport() {
  const el     = APP.elections.find(e => e.id === APP.currentElectionId);
  const total  = el.candidates.reduce((s,c) => s + c.votes, 0);
  const sorted = [...el.candidates].sort((a,b) => b.votes - a.votes);
  const winner = sorted[0];
  const winPct = total > 0 ? Math.round((winner.votes / total) * 100) : 0;

  const lines = [
    '╔══════════════════════════════════════════╗',
    '║     ELECTROVOTE — OFFICIAL RESULT REPORT   ║',
    '╚══════════════════════════════════════════╝',
    '',
    `Election  : ${el.title}`,
    `Status    : ${el.status.toUpperCase()}`,
    `Total Votes: ${total}`,
    `Winner    : ${winner.name} — ${winPct}%`,
    '',
    '──────────────────────────────────────────',
    'CANDIDATE BREAKDOWN',
    '──────────────────────────────────────────',
    ...sorted.map((c, i) => {
      const pct = total > 0 ? Math.round((c.votes / total) * 100) : 0;
      const bar = '█'.repeat(Math.round(pct / 5)) + '░'.repeat(20 - Math.round(pct / 5));
      return `${i+1}. ${c.name.padEnd(22)} ${bar} ${c.votes} votes (${pct}%)`;
    }),
    '',
    '──────────────────────────────────────────',
    `Generated  : ${new Date().toLocaleString('en-IN')}`,
    `System     : ElectroVote Secure Voting Platform`,
    `Audit Hash : ${genHash()}`,
    '──────────────────────────────────────────'
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `ElectroVote_Result_${el.id}_${Date.now()}.txt`;
  a.click();
  showToast('Report downloaded successfully!', 'success');
}
