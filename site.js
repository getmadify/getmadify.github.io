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
        mini.style.setProperty('--ta', x);
        mini.style.setProperty('--tb', y);
      });
      box.append(b);
    });
  }

  // Embers rising behind the headline; they stop when out of view.
  const canvas = document.getElementById('embers');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = canvas.getContext('2d');
  let w, h, running = false;
  const size = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
  size();
  addEventListener('resize', size);
  const sparks = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 1.8, v: .0006 + Math.random() * .0014, p: Math.random() * 6 }));
  const draw = t => {
    if (!running) return;
    g.clearRect(0, 0, w, h);
    for (const s of sparks) {
      s.y -= s.v;
      if (s.y < 0) { s.y = 1; s.x = Math.random(); }
      g.globalAlpha = Math.min(1, s.y * 1.4) * .75;
      g.fillStyle = s.r > 1.7 ? '#ffa63a' : '#ff6a4a';
      g.beginPath();
      g.arc((s.x + Math.sin(t / 1600 + s.p) * .012) * w, s.y * h, s.r, 0, 7);
      g.fill();
    }
    requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => {
    const was = running;
    running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(draw);
  }).observe(canvas);
})();
