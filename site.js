(() => {
  // Language: a saved choice wins, then the browser's language.
  const root = document.documentElement, button = document.querySelector('.lang');
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch {}
  const show = lang => { root.lang = lang; button.textContent = lang === 'en' ? 'ID' : 'EN'; };
  show(saved || (navigator.language.startsWith('id') ? 'id' : 'en'));
  button.addEventListener('click', () => {
    show(root.lang === 'en' ? 'id' : 'en');
    try { localStorage.setItem('lang', root.lang); } catch {}
  });

  // Theme picker, with the same colors as the app.
  const box = document.querySelector('.swatches');
  if (box) {
    const themes = [
      ['Fire', 'Api', '#e02a55', '#ffa63a'], ['Violet', 'Ungu', '#7b3cff', '#ff6ac8'], ['Ocean', 'Laut', '#2468ff', '#2ee6d0'],
      ['Forest', 'Hutan', '#12996a', '#b6e34a'], ['Gold', 'Emas', '#b4631a', '#ffdc80'], ['Rose', 'Mawar', '#ff2f74', '#ffa9a0'],
      ['Ice', 'Es', '#1c8fd6', '#9be8ff'], ['Neon', 'Neon', '#ff2bd6', '#22e0ff'], ['Sunset', 'Senja', '#f0562a', '#9a4dff'],
      ['Matcha', 'Matcha', '#5a8f3c', '#d9e8a0'], ['Coffee', 'Kopi', '#7a4a2c', '#e0b083'], ['Graphite', 'Grafit', '#5a6472', '#b9c2cf']
    ];
    const mini = document.querySelector('.mini');
    themes.forEach(([en, id, x, y], n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--x', x);
      b.style.setProperty('--y', y);
      b.innerHTML = `<i></i><t-en>${en}</t-en><t-id>${id}</t-id>`;
      b.setAttribute('aria-pressed', n === 0);
      b.addEventListener('click', () => {
        box.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
        root.style.setProperty('--a', x);
        root.style.setProperty('--b', y);
        // Buttons carry white text, so their colors are darkened to stay readable.
        root.style.setProperty('--btn-a', `color-mix(in srgb, ${x} 78%, #000)`);
        root.style.setProperty('--btn-b', `color-mix(in srgb, ${x} 62%, #000)`);
        mini.style.setProperty('--ta', x);
        mini.style.setProperty('--tb', y);
      });
      box.append(b);
    });
  }

  const douse = document.querySelector('.meter button');
  if (douse) douse.addEventListener('click', () => {
    const on = douse.closest('.meter').classList.toggle('doused');
    douse.setAttribute('aria-pressed', on);
  });

  // The living crater: lava length and glow follow the slider, the sky follows the visitor's clock.
  const canvas = document.getElementById('crater');
  if (!canvas) return;
  const g = canvas.getContext('2d'), slider = document.getElementById('heat');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const hour = new Date().getHours();
  const sky = hour >= 5 && hour < 9 ? ['#1b1538', '#6a2c5c', '#e07a58'] : hour >= 9 && hour < 16 ? ['#10203f', '#2b4468', '#a8667a']
    : hour >= 16 && hour < 20 ? ['#170f2b', '#5a1f4c', '#e0603a'] : ['#0b0916', '#22143a', '#7a2742'];
  const stars = Array.from({ length: 110 }, () => [rnd(), rnd() * .55, .4 + rnd() * .9]);
  const ridge = Array.from({ length: 41 }, () => rnd() - .5);
  const streams = [-.34, -.12, .05, .2, .42].map((dir, n) => ({ dir, long: [.55, .95, .7, 1, .5][n], bend: Array.from({ length: 15 }, () => rnd() - .5) }));
  const sparks = Array.from({ length: 60 }, () => ({ t: rnd(), x: rnd() - .5, v: .0016 + rnd() * .003, r: .8 + rnd() * 1.6, p: rnd() * 6 }));
  let w, h, px, py, base, back, heat = slider.value / 100, running = false;

  const build = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * d; canvas.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    const wide = w > 760;
    px = w * (wide ? .74 : .62); py = h * (wide ? .3 : .72); base = h * 1.02;
    back = document.createElement('canvas');
    back.width = canvas.width; back.height = canvas.height;
    const b = back.getContext('2d');
    b.setTransform(d, 0, 0, d, 0, 0);
    const s = b.createLinearGradient(0, 0, 0, h * .86);
    s.addColorStop(0, sky[0]); s.addColorStop(.6, sky[1]); s.addColorStop(1, sky[2]);
    b.fillStyle = s; b.fillRect(0, 0, w, h);
    b.fillStyle = '#fff';
    for (const [x, y, r] of stars) { b.globalAlpha = r * .45; b.beginPath(); b.arc(x * w, y * h, r, 0, 7); b.fill(); }
    b.globalAlpha = 1;
    // far hills
    b.fillStyle = '#3a1a3c'; b.beginPath(); b.moveTo(0, h);
    for (let i = 0; i <= 40; i++) b.lineTo(w * i / 40, h * .82 + Math.sin(i * .5) * h * .025 + ridge[i] * 7);
    b.lineTo(w, h); b.fill();
    // the mountain
    const m = b.createLinearGradient(0, py, 0, h);
    m.addColorStop(0, '#2a1630'); m.addColorStop(1, '#120d1a');
    b.fillStyle = m; b.beginPath();
    const half = Math.max(w * .4, 330), lip = 34;
    for (let i = 0; i <= 20; i++) { const t = 1 - i / 20; b.lineTo(px - lip - half * Math.pow(t, 1.45), py + (base - py) * Math.pow(t, .92) + ridge[i] * 12 * t); }
    b.lineTo(px - 12, py + 9); b.lineTo(px + 10, py + 7);
    for (let i = 0; i <= 20; i++) { const t = i / 20; b.lineTo(px + lip + half * Math.pow(t, 1.45), py - 3 + (base - py) * Math.pow(t, .92) + ridge[20 + i] * 12 * t); }
    b.fill();
    const f = b.createLinearGradient(0, h - 150, 0, h);
    f.addColorStop(0, '#120d1a00'); f.addColorStop(1, '#120d1a');
    b.fillStyle = f; b.fillRect(0, h - 150, w, 150);
  };

  const flow = (s, t) => {
    const n = s.bend.length, len = s.long * (.16 + heat * .8) * (base - py) * .8, end = n * Math.min(1, .3 + heat);
    const at = i => { const k = i / n; return [px + s.dir * (40 + k * len * .62) + s.bend[i] * 34 * k, py + 7 + k * len]; };
    g.beginPath(); g.moveTo(px + s.dir * 40, py + 7);
    // Curves through midpoints keep the lava round instead of jagged.
    for (let i = 1; i < end - 1 && i < n - 1; i += 2) {
      const [x, y] = at(i), [nx, ny] = at(i + 1);
      const [ox, oy] = i + 2 < n ? at(i + 2) : [nx, ny];
      g.quadraticCurveTo(x, y, (x + ox) / 2, (y + oy) / 2);
    }
    const pulse = .85 + Math.sin(t / 700 + s.dir * 9) * .15;
    for (const [width, color, alpha] of [[20, '#ff3a1e', .1], [10, '#ff5a22', .25], [4.5, '#ff8a2e', .85], [1.7, '#ffe9a8', .95]]) {
      g.lineWidth = width * (.55 + heat * .75); g.strokeStyle = color; g.globalAlpha = alpha * pulse; g.stroke();
    }
    g.globalAlpha = 1;
  };

  const paint = t => {
    g.drawImage(back, 0, 0, w, h);
    const r = (90 + heat * 250) * (1 + Math.sin(t / 900) * .03), glow = g.createRadialGradient(px, py, 0, px, py, r);
    glow.addColorStop(0, `rgba(255,170,80,${.35 + heat * .5})`); glow.addColorStop(.35, `rgba(255,80,40,${.12 + heat * .25})`); glow.addColorStop(1, 'rgba(255,60,40,0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = glow; g.fillRect(px - r, py - r, r * 2, r * 2);
    g.globalCompositeOperation = 'source-over';
    g.lineJoin = g.lineCap = 'round';
    streams.forEach(s => flow(s, t));
    const count = Math.round(8 + heat * 52);
    for (let i = 0; i < count; i++) {
      const s = sparks[i];
      s.t += s.v * (.6 + heat);
      if (s.t > 1) s.t = 0;
      g.globalAlpha = (1 - s.t) * .9;
      g.fillStyle = s.r > 1.5 ? '#ffc46a' : '#ff7a42';
      g.beginPath();
      g.arc(px + s.x * (24 + s.t * w * .34) + Math.sin(t / 900 + s.p) * 9, py - s.t * h * (.28 + heat * .3), s.r, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  };

  let last = 0;
  const loop = t => {
    if (!running) return;
    if (t - last > 30) { paint(t); last = t; }
    requestAnimationFrame(loop);
  };
  build(); paint(0);
  let wait;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (canvas.offsetWidth !== w || canvas.offsetHeight !== h) { build(); paint(last); } }, 120); });
  slider.addEventListener('input', () => { heat = slider.value / 100; if (still) paint(0); });
  if (!still) new IntersectionObserver(([e]) => {
    const was = running;
    running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(loop);
  }).observe(canvas);
})();
