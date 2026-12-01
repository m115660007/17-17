/**
 * AKANE 17:17 (茜色17:17) — Shared Poster Micro-Motion & Viewport Fit
 * 1. Fits the 1200x1800 2:3 poster cleanly into any browser viewport.
 * 2. Drives subtle mouse parallax (--mx, --my).
 * 3. Renders drifting golden dust motes (and optional rising paper-plane embers).
 */
(function () {
  const POSTER_W = 1200;
  const POSTER_H = 1800;

  if (new URLSearchParams(window.location.search).has('export')) {
    document.documentElement.classList.add('poster-export');
    return;
  }

  function fitPoster() {
    const pad = 0.94;
    const scaleX = (window.innerWidth * pad) / POSTER_W;
    const scaleY = (window.innerHeight * pad) / POSTER_H;
    const scale = Math.min(scaleX, scaleY, 1);
    document.documentElement.style.setProperty('--scale', scale.toFixed(4));
  }

  fitPoster();
  window.addEventListener('resize', fitPoster);

  // Subtle Mouse Parallax
  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });

  // Floating Golden Dust Canvas
  const canvas = document.querySelector('.dust-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const density = Number(canvas?.dataset.density || 55);
  const driftMode = canvas?.dataset.mode || 'rise'; // 'rise' | 'swirl' | 'scatter'

  if (canvas) {
    canvas.width = POSTER_W;
    canvas.height = POSTER_H;
  }

  const motes = Array.from({ length: density }, () => createMote(true));

  function createMote(randomY) {
    const size = 1.4 + Math.random() * 3.8;
    return {
      x: Math.random() * POSTER_W,
      y: randomY ? Math.random() * POSTER_H : POSTER_H + 20,
      r: size,
      alpha: 0.2 + Math.random() * 0.65,
      speedY: -(0.35 + Math.random() * 0.85),
      speedX: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.35 ? '255, 227, 179' : '244, 162, 89',
    };
  }

  let tick = 0;
  function animate() {
    tick += 0.016;
    curX += (targetX - curX) * 0.07;
    curY += (targetY - curY) * 0.07;

    document.documentElement.style.setProperty('--mx', curX.toFixed(4));
    document.documentElement.style.setProperty('--my', curY.toFixed(4));

    if (ctx) {
      ctx.clearRect(0, 0, POSTER_W, POSTER_H);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.speedY;
        if (driftMode === 'swirl') {
          m.x += m.speedX + Math.sin(tick * 1.4 + m.phase) * 0.55;
        } else if (driftMode === 'scatter') {
          m.x += m.speedX * 1.3 + Math.cos(tick + m.phase) * 0.35;
        } else {
          m.x += Math.sin(tick + m.phase) * 0.25;
        }

        if (m.y < -20 || m.x < -30 || m.x > POSTER_W + 30) {
          motes[i] = createMote(false);
          continue;
        }

        const pulse = 0.65 + 0.35 * Math.sin(tick * 2.2 + m.phase);
        const px = m.x + curX * m.r * 3.5;
        const py = m.y + curY * m.r * 3.5;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, m.r * 3.2);
        grad.addColorStop(0, `rgba(${m.hue}, ${m.alpha * pulse})`);
        grad.addColorStop(0.45, `rgba(217, 75, 56, ${m.alpha * 0.35 * pulse})`);
        grad.addColorStop(1, 'rgba(217, 75, 56, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, m.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
})();
