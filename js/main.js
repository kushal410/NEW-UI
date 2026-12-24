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

// drifting ember particles on the background canvas
(() => {
  const c = document.getElementById('bg');
  const ctx = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, dots;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
    const n = Math.round(innerWidth * innerHeight / 22000);
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: (Math.random() * 1.2 + .3) * dpr,
      vy: -(Math.random() * .15 + .03) * dpr,
      vx: (Math.random() - .5) * .08 * dpr,
      a: Math.random() * .5 + .1
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, -h * .1, 0, w / 2, -h * .1, h * .9);
    g.addColorStop(0, 'rgba(224,122,31,0.10)');
    g.addColorStop(1, 'rgba(224,122,31,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (const d of dots) {
      if (!reduce) { d.x += d.vx; d.y += d.vy; if (d.y < -5) { d.y = h + 5; d.x = Math.random() * w; } }
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(224,122,31,${d.a})`; ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  addEventListener('resize', () => { resize(); if (reduce) draw(); });
  resize(); draw();
})();
