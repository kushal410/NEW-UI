document.getElementById('year').textContent = new Date().getFullYear();

// use profile.jpg for the avatars when it exists, otherwise keep the KN initials
const photo = new Image();
photo.onload = () => document.body.classList.add('has-photo');
photo.src = 'profile.jpg';

// copy buttons
document.querySelectorAll('[data-copy]').forEach(btn => {
  const label = btn.textContent;
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); } catch (e) { return; }
    btn.textContent = 'copied';
    btn.setAttribute('data-copied', '');
    setTimeout(() => { btn.textContent = label; btn.removeAttribute('data-copied'); }, 1600);
  });
});

// sticky mobile bar after scrolling past the hero
const sticky = document.getElementById('sticky');
const onScroll = () => {
  const show = window.scrollY > 520;
  sticky.toggleAttribute('data-show', show);
  sticky.setAttribute('aria-hidden', String(!show));
  sticky.querySelectorAll('a').forEach(a => a.tabIndex = show ? 0 : -1);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// dot grid with an orange spotlight that follows the pointer (idles on a slow drift)
(() => {
  const c = document.getElementById('bg');
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const strength = finePointer ? 1 : .5;
  const GAP = 26, RADIUS = 210, GLOW = 420;
  let w = 0, h = 0, raf = 0;

  const resize = () => {
    if (w === innerWidth && h >= innerHeight) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth;
    h = Math.max(innerHeight, screen.height);
    c.width = w * dpr; c.height = h * dpr;
    c.style.width = w + 'px'; c.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const target = { x: w * .7, y: h * .35 };
  const pos = { ...target };
  let lastMove = 0;

  const frame = (t) => {
    if (t - lastMove > (finePointer ? 4000 : 2500)) {
      const s = t / 1000;
      target.x = w * (.5 + .32 * Math.sin(.23 * s));
      target.y = h * (.42 + .22 * Math.sin(.31 * s + 1.3));
    }
    pos.x += (target.x - pos.x) * .08;
    pos.y += (target.y - pos.y) * .08;

    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, GLOW);
    g.addColorStop(0, `rgba(224, 122, 31, ${.1 * strength})`);
    g.addColorStop(1, 'rgba(224, 122, 31, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(pos.x - GLOW, pos.y - GLOW, GLOW * 2, GLOW * 2);

    // grid parallax: shifts slightly against the pointer
    const ox = -(GAP * (pos.x / w - .5)) % GAP;
    const oy = -(GAP * (pos.y / h - .5)) % GAP;
    for (let y = oy - GAP; y < h + GAP; y += GAP) {
      for (let x = ox - GAP; x < w + GAP; x += GAP) {
        const dx = x - pos.x, dy = y - pos.y;
        const d = Math.hypot(dx, dy);
        const k = d < RADIUS ? (1 - d / RADIUS) ** 2 : 0;
        // dots near the spotlight push outward like a lens
        const px = x + (d ? dx / d * 9 * k : 0);
        const py = y + (d ? dy / d * 9 * k : 0);
        if (k > .01) {
          const size = 1.6 + 1.4 * k;
          ctx.fillStyle = `rgba(240, 140, 50, ${(.1 + .75 * k) * strength})`;
          ctx.fillRect(px - 1, py - 1, size, size);
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${.07 * strength})`;
          ctx.fillRect(px - .6, py - .6, 1.2, 1.2);
        }
      }
    }
    if (!reduce) raf = requestAnimationFrame(frame);
  };

  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => {
    target.x = e.clientX; target.y = e.clientY; lastMove = performance.now();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
  });
  raf = requestAnimationFrame(frame);
})();
