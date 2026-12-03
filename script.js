const TARGET = 0.75; // 75% mandatory rule

// Elements
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const subjectNameInput = document.getElementById('subjectName');
const attendedInput = document.getElementById('attendedInput');
const totalInput = document.getElementById('totalInput');
const errorAlert = document.getElementById('errorAlert');
const errorText = document.getElementById('errorText');

const liquidFill = document.getElementById('liquidFill');
const percentDisplay = document.getElementById('percentDisplay');
const ratioDisplay = document.getElementById('ratioDisplay');
const statusBadge = document.getElementById('statusBadge');

const verdictHeadline = document.getElementById('verdictHeadline');
const verdictSubtext = document.getElementById('verdictSubtext');
const bunkCounter = document.getElementById('bunkCounter');
const recoverCounter = document.getElementById('recoverCounter');
const dotMatrix = document.getElementById('dotMatrix');

const saveSubjectBtn = document.getElementById('saveSubjectBtn');
const clearBtn = document.getElementById('clearBtn');
const subjectGrid = document.getElementById('subjectGrid');
const overallPercent = document.getElementById('overallPercent');

let displayedPct = 0;
let animFrame = null;

// Initial saved subjects (with starter subjects so the board looks rich immediately)
let subjects = JSON.parse(localStorage.getItem('bunkBuddyStudioV2')) || [
  { id: 101, name: 'Data Structures & Algorithms', attended: 27, total: 32 },
  { id: 102, name: 'Database Management Systems', attended: 16, total: 24 },
  { id: 103, name: 'Computer Organization', attended: 18, total: 22 }
];

// =========================================
// THEME SWITCHER (LIGHT STUDIO / DARK CARBON)
// =========================================
const savedTheme = localStorage.getItem('bunkBuddyTheme') || 'light';
htmlEl.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const next = htmlEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  htmlEl.setAttribute('data-theme', next);
  localStorage.setItem('bunkBuddyTheme', next);
});

// =========================================
// CORE ATTENDANCE MATH ENGINE
// =========================================
function analyze(attended, total) {
  const pct = (attended / total) * 100;

  if (pct >= 75) {
    const safeBunks = Math.floor((attended - TARGET * total) / TARGET + 1e-9);
    return {
      pct,
      isSafe: true,
      safeBunks: Math.max(0, safeBunks),
      mustAttend: 0
    };
  } else {
    const mustAttend = Math.ceil((TARGET * total - attended) / (1 - TARGET) - 1e-9);
    return {
      pct,
      isSafe: false,
      safeBunks: 0,
      mustAttend: Math.max(1, mustAttend)
    };
  }
}

// Smoothly roll percentage counter
function animatePercent(targetPct) {
  cancelAnimationFrame(animFrame);
  const start = displayedPct;
  const diff = targetPct - start;
  const duration = 450;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    displayedPct = start + diff * eased;
    percentDisplay.textContent = `${displayedPct.toFixed(1)}%`;

    if (progress < 1) {
      animFrame = requestAnimationFrame(tick);
    } else {
      displayedPct = targetPct;
      percentDisplay.textContent = `${targetPct.toFixed(1)}%`;
    }
  }
  animFrame = requestAnimationFrame(tick);
}

// Set Liquid Colors Dynamically
function setLiquidPalette(state) {
  const root = document.documentElement;
  if (state === 'safe') {
    root.style.setProperty('--liquid-front', '#10b981');
    root.style.setProperty('--liquid-back', 'rgba(16, 185, 129, 0.42)');
  } else if (state === 'warn') {
    root.style.setProperty('--liquid-front', '#f59e0b');
    root.style.setProperty('--liquid-back', 'rgba(245, 158, 11, 0.42)');
  } else if (state === 'danger') {
    root.style.setProperty('--liquid-front', '#f43f5e');
    root.style.setProperty('--liquid-back', 'rgba(244, 63, 94, 0.42)');
  } else {
    root.style.setProperty('--liquid-front', '#6366f1');
    root.style.setProperty('--liquid-back', 'rgba(99, 102, 241, 0.4)');
  }
}

// Render Visual Dot-Matrix Timeline
function renderDotMatrix(info) {
  if (info.isSafe) {
    if (info.safeBunks === 0) {
      dotMatrix.innerHTML = `<span class="lecture-dot attend">0 BUNKS LEFT • ATTEND NEXT</span>`;
      return;
    }
    const count = Math.min(info.safeBunks, 10);
    let html = '';
    for (let i = 1; i <= count; i++) {
      html += `<span class="lecture-dot bunk" style="animation-delay:${i * 0.04}s">BUNK #${i}</span>`;
    }
    if (info.safeBunks > 10) {
      html += `<span class="lecture-dot bunk">+${info.safeBunks - 10} MORE</span>`;
    }
    dotMatrix.innerHTML = html;
  } else {
    const count = Math.min(info.mustAttend, 10);
    let html = '';
    for (let i = 1; i <= count; i++) {
      html += `<span class="lecture-dot attend" style="animation-delay:${i * 0.04}s">ATTEND #${i}</span>`;
    }
    if (info.mustAttend > 10) {
      html += `<span class="lecture-dot attend">+${info.mustAttend - 10} MORE</span>`;
    }
    dotMatrix.innerHTML = html;
  }
}

// =========================================
// LIVE CALCULATOR UPDATE
// =========================================
function updateCalculator() {
  const aRaw = attendedInput.value.trim();
  const tRaw = totalInput.value.trim();

  if (aRaw === '' || tRaw === '') {
    hideError();
    resetVisuals();
    return null;
  }

  const attended = Number(aRaw);
  const total = Number(tRaw);

  // Strict Validation
  if (!Number.isInteger(attended) || !Number.isInteger(total) || attended < 0 || total < 0) {
    showError('Enter whole numbers only (0 or greater).');
    resetVisuals();
    return null;
  }

  if (total === 0) {
    showError('Total classes held must be at least 1.');
    resetVisuals();
    return null;
  }

  if (attended > total) {
    showError('Invalid input: Attended classes cannot be greater than total classes held.');
    resetVisuals();
    return null;
  }

  hideError();
  const info = analyze(attended, total);

  // Liquid Wave Vessel Update
  animatePercent(info.pct);
  ratioDisplay.textContent = `${attended} / ${total} classes`;
  liquidFill.style.height = `${Math.max(4, Math.min(100, info.pct))}%`;

  statusBadge.className = 'status-badge';
  if (info.isSafe) {
    statusBadge.classList.add('safe');
    statusBadge.textContent = 'SAFE ZONE • ABOVE 75%';
    setLiquidPalette('safe');

    bunkCounter.textContent = info.safeBunks;
    recoverCounter.textContent = '0';

    if (info.safeBunks > 0) {
      verdictHeadline.textContent = `You can safely bunk ${info.safeBunks} ${info.safeBunks === 1 ? 'lecture' : 'lectures'}.`;
      verdictSubtext.textContent = `Even if you skip the next ${info.safeBunks} class(es) in a row, your attendance stays at or above 75%.`;
    } else {
      verdictHeadline.textContent = 'Safe, but zero bunks left.';
      verdictSubtext.textContent = 'You are right on the margin—missing the very next lecture drops you under 75%.';
    }
  } else {
    const isClose = info.pct >= 65;
    statusBadge.classList.add(isClose ? 'warn' : 'danger');
    statusBadge.textContent = isClose ? 'WARNING • BELOW 75%' : 'CRITICAL • DETENTION RISK';
    setLiquidPalette(isClose ? 'warn' : 'danger');

    bunkCounter.textContent = '0';
    recoverCounter.textContent = info.mustAttend;

    verdictHeadline.textContent = `Attend the next ${info.mustAttend} ${info.mustAttend === 1 ? 'lecture' : 'lectures'} straight.`;
    verdictSubtext.textContent = `No skipping allowed—attending ${info.mustAttend} consecutive classes brings you back to 75.0%.`;
  }

  renderDotMatrix(info);
  return { attended, total, info };
}

function showError(msg) {
  errorText.textContent = msg;
  errorAlert.classList.remove('hidden');
  errorAlert.style.animation = 'none';
  errorAlert.offsetHeight; // retrigger shake
  errorAlert.style.animation = null;
}

function hideError() {
  errorAlert.classList.add('hidden');
}

function resetVisuals() {
  animatePercent(0);
  ratioDisplay.textContent = '0 / 0 classes';
  liquidFill.style.height = '0%';
  setLiquidPalette('neutral');
  statusBadge.className = 'status-badge';
  statusBadge.textContent = 'AWAITING INPUT';
  verdictHeadline.textContent = 'Enter your attendance numbers to calculate.';
  verdictSubtext.textContent = "We'll instantly calculate your exact bunk cushion or consecutive recovery streak.";
  bunkCounter.textContent = '—';
  recoverCounter.textContent = '—';
  dotMatrix.innerHTML = `<span class="dot-placeholder">No active projection yet — try a Demo Preset above.</span>`;
}

// =========================================
// MULTI-SUBJECT BOARD (LEVEL UP FEATURE)
// =========================================
function renderBoard() {
  localStorage.setItem('bunkBuddyStudioV2', JSON.stringify(subjects));

  if (subjects.length === 0) {
    subjectGrid.innerHTML = `<div class="empty-board">Your semester board is empty. Add your subjects from the console above to track them here.</div>`;
    overallPercent.textContent = '0.0%';
    overallPercent.style.color = 'var(--text-muted)';
    return;
  }

  let sumA = 0;
  let sumT = 0;

  subjectGrid.innerHTML = subjects.map(sub => {
    sumA += sub.attended;
    sumT += sub.total;
    const stats = analyze(sub.attended, sub.total);
    const statusLine = stats.isSafe
      ? (stats.safeBunks > 0 ? `Can bunk ${stats.safeBunks}` : `0 bunks left`)
      : `Attend next ${stats.mustAttend}`;

    return `
      <article class="sub-tile">
        <div class="sub-head">
          <h4>${sub.name}</h4>
          <span class="sub-pct ${stats.isSafe ? 'safe' : 'danger'}">${stats.pct.toFixed(1)}%</span>
        </div>

        <div class="sub-bar-track">
          <div class="sub-bar-fill ${stats.isSafe ? 'safe' : 'danger'}" style="width: ${Math.min(100, stats.pct)}%"></div>
        </div>

        <div class="sub-meta-row">
          <span>${sub.attended} / ${sub.total} lectures</span>
          <strong>${statusLine}</strong>
        </div>

        <div class="sub-actions">
          <button class="act-btn present" onclick="quickLog(${sub.id}, true)">+ Present</button>
          <button class="act-btn bunk" onclick="quickLog(${sub.id}, false)">+ Bunk</button>
          <button class="act-btn remove" title="Remove subject" onclick="removeSub(${sub.id})">✕</button>
        </div>
      </article>
    `;
  }).join('');

  const overall = sumT > 0 ? (sumA / sumT) * 100 : 0;
  overallPercent.textContent = `${overall.toFixed(1)}%`;
  overallPercent.style.color = overall >= 75 ? 'var(--state-safe)' : 'var(--state-danger)';
}

window.quickLog = function (id, isPresent) {
  subjects = subjects.map(s =>
    s.id === id
      ? { ...s, attended: isPresent ? s.attended + 1 : s.attended, total: s.total + 1 }
      : s
  );
  renderBoard();
};

window.removeSub = function (id) {
  subjects = subjects.filter(s => s.id !== id);
  renderBoard();
};

// =========================================
// LIGHTWEIGHT CANVAS CONFETTI BURST
// =========================================
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#38bdf8'];
  const particles = Array.from({ length: 65 }, () => ({
    x: canvas.width * 0.5,
    y: canvas.height * 0.45,
    vx: (Math.random() - 0.5) * 14,
    vy: (Math.random() - 0.85) * 14,
    size: Math.random() * 6 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    particles.forEach(p => {
      if (p.life <= 0) return;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.life -= 0.018;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
    });
    if (alive) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  frame();
}

// =========================================
// EVENT LISTENERS
// =========================================
attendedInput.addEventListener('input', updateCalculator);
totalInput.addEventListener('input', updateCalculator);

// Tactile +/- Steppers
document.querySelectorAll('.step-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    const step = Number(btn.dataset.step);
    const current = Number(input.value) || 0;
    const next = Math.max(0, current + step);
    input.value = next;
    // Auto-bump total if user increments attended past total
    if (btn.dataset.target === 'attendedInput' && step > 0 && Number(totalInput.value || 0) < next) {
      totalInput.value = next;
    }
    updateCalculator();
  });
});

// 1-Click Demo Presets
document.querySelectorAll('.preset-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    subjectNameInput.value = chip.dataset.n;
    attendedInput.value = chip.dataset.a;
    totalInput.value = chip.dataset.t;
    updateCalculator();
  });
});

// Save Subject
saveSubjectBtn.addEventListener('click', () => {
  const result = updateCalculator();
  if (!result) {
    showError('Enter valid attended and total classes before adding to the board.');
    return;
  }
  const name = subjectNameInput.value.trim() || `Subject ${subjects.length + 1}`;
  subjects.unshift({
    id: Date.now(),
    name,
    attended: result.attended,
    total: result.total
  });
  if (result.info.isSafe) launchConfetti();
  subjectNameInput.value = '';
  renderBoard();
});

// Reset
clearBtn.addEventListener('click', () => {
  subjectNameInput.value = '';
  attendedInput.value = '';
  totalInput.value = '';
  hideError();
  resetVisuals();
});

// Boot up with a live sample visual so page looks alive immediately
renderBoard();
attendedInput.value = 26;
totalInput.value = 30;
updateCalculator();