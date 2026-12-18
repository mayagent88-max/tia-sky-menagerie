// fx.js — visual juice: the starfield sky, floating combat numbers,
// spark bursts, screen shake and the victory confetti.

const layer = () => document.getElementById('fx-layer');

export function floaterAt(el, text, cls = '') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = `floater ${cls}`;
  d.textContent = text;
  d.style.left = `${r.left + r.width / 2}px`;
  d.style.top = `${r.top + r.height / 2}px`;
  layer().appendChild(d);
  setTimeout(() => d.remove(), 1100);
}

export function sparksAt(el, color = '#ffd54a', count = 16) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const ang = Math.random() * Math.PI * 2;
    const dist = 40 + Math.random() * 90;
    s.style.left = `${r.left + r.width / 2}px`;
    s.style.top = `${r.top + r.height / 2}px`;
    s.style.background = color;
    s.style.boxShadow = `0 0 10px ${color}`;
    s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    s.style.setProperty('--dy', `${Math.sin(ang) * dist - 30}px`);
    layer().appendChild(s);
    setTimeout(() => s.remove(), 850);
  }
}

export function shakeScreen() {
  document.body.classList.remove('shake-screen');
  void document.body.offsetWidth;
  document.body.classList.add('shake-screen');
  setTimeout(() => document.body.classList.remove('shake-screen'), 450);
}

export function turnFlash(text) {
  const el = document.getElementById('turn-flash');
  el.textContent = text;
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  setTimeout(() => el.classList.add('hidden'), 1300);
}

// Animated sky: twinkling stars, slow aurora ribbons, occasional shooting star.
export function startSky() {
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  let w, h, stars = [], meteors = [];
  const resize = () => {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    stars = Array.from({ length: Math.min(260, w / 5) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 0.5 + Math.random() * 1.6, p: Math.random() * Math.PI * 2,
      s: 0.4 + Math.random() * 1.4,
    }));
  };
  resize();
  addEventListener('resize', resize);
  let t = 0;
  (function frame() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);
    // aurora ribbons
    for (let band = 0; band < 3; band++) {
      const hue = [265, 190, 320][band];
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y = h * (0.10 + band * 0.07) +
          Math.sin(x * 0.004 + t * (1 + band * 0.4) + band * 2) * 34;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `hsla(${hue},85%,68%,${0.10 - band * 0.025})`;
      ctx.lineWidth = 46 - band * 10;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    for (const s of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (Math.random() < 0.006 && meteors.length < 2) {
      meteors.push({ x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, v: 9 + Math.random() * 6 });
    }
    meteors = meteors.filter((m) => m.x > -80 && m.y < h);
    for (const m of meteors) {
      const grad = ctx.createLinearGradient(m.x, m.y, m.x + 90, m.y - 46);
      grad.addColorStop(0, 'rgba(255,246,216,.95)');
      grad.addColorStop(1, 'rgba(255,246,216,0)');
      ctx.strokeStyle = grad; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + 90, m.y - 46); ctx.stroke();
      m.x -= m.v; m.y += m.v * 0.51;
    }
    requestAnimationFrame(frame);
  })();
}

export function confetti() {
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  canvas.width = innerWidth; canvas.height = innerHeight;
  const colors = ['#ffd54a', '#ff7a3c', '#b388ff', '#2fd4c4', '#fff6d8'];
  const parts = Array.from({ length: 220 }, () => ({
    x: Math.random() * canvas.width, y: -30 - Math.random() * canvas.height * 0.5,
    w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
    vy: 2 + Math.random() * 3.4, vx: -1.4 + Math.random() * 2.8,
    rot: Math.random() * Math.PI, vr: -0.12 + Math.random() * 0.24,
    color: colors[(Math.random() * colors.length) | 0],
  }));
  const start = performance.now();
  (function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of parts) {
      p.x += p.vx + Math.sin(now / 500 + p.rot) * 0.8;
      p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (now - start < 5200) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })(start);
}
