// The look: as on the device, or the visitor's own choice, which stays in this browser.
const root = document.documentElement, look = document.getElementById('look');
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
