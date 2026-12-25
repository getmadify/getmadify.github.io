{
  const root = document.documentElement;
  const load = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  // Language: a saved choice wins, then the browser's language.
  const button = document.querySelector('.lang');
  const show = lang => { root.lang = lang; button.textContent = lang === 'en' ? 'ID' : 'EN'; };
  show(load('lang') || (navigator.language.startsWith('id') ? 'id' : 'en'));
  button.addEventListener('click', () => { show(root.lang === 'en' ? 'id' : 'en'); save('lang', root.lang); });

  // The same twelve themes as the app. A choice recolors every page of the site.
  const themes = [
    ['Fire', 'Api', '#e02a55', '#ffa63a', '#7a55b0'], ['Purple', 'Ungu', '#7b3cff', '#ff6ac8', '#7b3cff'], ['Ocean', 'Laut', '#2468ff', '#2ee6d0', '#2468d0'],
    ['Forest', 'Hutan', '#12996a', '#b6e34a', '#1a9a62'], ['Gold', 'Emas', '#b4631a', '#ffdc80', '#b88020'], ['Rose', 'Mawar', '#ff2f74', '#ffa9a0', '#e03a78'],
    ['Ice', 'Es', '#1c8fd6', '#9be8ff', '#4aa8d8'], ['Neon', 'Neon', '#ff2bd6', '#22e0ff', '#9a2be8'], ['Sunset', 'Senja', '#f0562a', '#9a4dff', '#c84a60'],
    ['Matcha', 'Matcha', '#5a8f3c', '#d9e8a0', '#7a9a4a'], ['Coffee', 'Kopi', '#7a4a2c', '#e0b083', '#9a5f38'], ['Graphite', 'Grafit', '#5a6472', '#b9c2cf', '#78828f']
  ];
  const box = document.querySelector('.themes');
  const pick = n => {
    root.style.setProperty('--a', themes[n][2]);
    root.style.setProperty('--b', themes[n][3]);
    root.style.setProperty('--tint', themes[n][4]);
    if (box) [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  };
  if (box) themes.forEach(([en, id, x, y, tint], n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.setProperty('--x', x);
    b.style.setProperty('--y', y);
    b.style.setProperty('--tint', tint);
    b.innerHTML = `<span class="mini"><i></i><i></i><i></i><i></i></span><b><t-en>${en}</t-en><t-id>${id}</t-id></b>`;
    b.addEventListener('click', () => { pick(n); save('theme', n); });
    box.append(b);
  });
  const saved = Number(load('theme'));
  pick(themes[saved] ? saved : 0);

  const heat = document.getElementById('heat');
  if (heat) {
    const hero = document.querySelector('.hero');
    const set = () => hero.style.setProperty('--heat', heat.value / 100);
    heat.addEventListener('input', set);
    set();
  }

  const douse = document.querySelector('.meter button');
  if (douse) douse.addEventListener('click', () => {
    douse.setAttribute('aria-pressed', douse.closest('.meter').classList.toggle('doused'));
  });
}
