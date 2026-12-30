// The score bar on the page keeps score by the app's rules: best of 3, sets to 25, the third to 15, win by 2.
const names = ['Lakeside 14U', 'Harbor Volley'], colors = ['#2D9CDB', '#E63946'];
const $ = (id) => document.getElementById(id);
const teams = [...document.querySelectorAll('.team')];
const start = () => ({ done: [[25, 21]], points: [23, 22], serve: 0 });
let game = start();

const won = (n) => game.done.filter((s) => s[n] > s[1 - n]).length;
const target = () => (game.done.length === 2 ? 15 : 25);
const wins = (n, p) => p[n] >= target() && p[n] - p[1 - n] >= 2;
const after = (n) => game.points.map((p, i) => p + (i === n));

function draw(hit) {
  const callout = [0, 1].filter((n) => wins(n, after(n)));
  const call = callout.some((n) => won(n) === 1) ? 'Match point' : callout.length ? 'Set point' : '';
  teams.forEach((t, n) => {
    const box = t.querySelector('[data-points]');
    box.textContent = game.points[n];
    t.querySelector('[data-sets]').textContent = won(n);
    t.classList.toggle('on', game.serve === n);
    t.setAttribute('aria-label', `Point for ${names[n]}. ${game.points[n]} points, ${won(n)} sets`);
    if (hit === n) { box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); }
  });
  $('set').textContent = `Set ${game.done.length + 1}`;
  $('call').textContent = call;
  return call;
}

function showTable() {
  const over = [0, 1].findIndex((n) => won(n) === 2);
  $('tabletitle').textContent = over >= 0 ? `${names[over]} wins` : `After set ${game.done.length}`;
  $('th3').hidden = game.done.length < 3;
  $('rows').replaceChildren(...names.map((name, n) => {
    const row = document.createElement('tr');
    row.style.setProperty('--team', colors[n]);
    const cell = (tag, text, won) => { const c = document.createElement(tag); c.textContent = text; if (won) c.className = 'won'; return c; };
    const head = cell('th', name); head.scope = 'row';
    row.append(head, ...game.done.map((s) => cell('td', s[n], s[n] > s[1 - n])), cell('td', won(n)));
    return row;
  }));
  $('next').textContent = over >= 0 ? 'Play again' : 'Start set 3';
  $('next').onclick = () => {
    if (over >= 0) game = start();
    $('table').hidden = true; $('bar').hidden = false; $('bar').style.display = '';
    draw(); teams[0].focus({ preventScroll: true });
  };
  $('bar').style.display = 'none';
  $('table').hidden = false;
  $('next').focus({ preventScroll: true });
  $('say').textContent = $('tabletitle').textContent;
}

teams.forEach((t, n) => t.addEventListener('click', () => {
  game.points = after(n);
  game.serve = n;
  if (wins(n, game.points)) {
    game.done.push(game.points);
    game.points = [0, 0];
    return showTable();
  }
  const call = draw(n);
  $('say').textContent = `${names[0]} ${game.points[0]}, ${names[1]} ${game.points[1]}${call ? `, ${call}` : ''}`;
}));
draw();

// The look: as on the device, or the visitor's own choice, which stays in this browser.
const root = document.documentElement, look = $('look');
const read = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
const bars = [...document.querySelectorAll('meta[name=theme-color]')].map((m) => [m, m.content]);
function setLook(v) {
  if (v === 'system') delete root.dataset.theme; else root.dataset.theme = v;
  bars.forEach(([m, own]) => { m.content = v === 'light' ? bars[0][1] : v === 'dark' ? bars[1][1] : own; });
}
const saved = read();
const now = saved === 'light' || saved === 'dark' ? saved : 'system';
look.querySelector(`[value=${now}]`).checked = true;
setLook(now);
look.hidden = false;
look.addEventListener('change', (e) => {
  setLook(e.target.value);
  try { if (e.target.value === 'system') localStorage.removeItem('theme'); else localStorage.setItem('theme', e.target.value); } catch { /* only for this visit */ }
});
