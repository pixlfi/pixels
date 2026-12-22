import { drawPixels, normalizeHandle } from './pixels.js';

const I18N = {
  fi: {
    title: 'Username to Pixels - Pixl.fi', desc: 'Tee nimimerkistäsi oma pikselikuva tai banneri. Sama nimimerkki antaa aina saman kuvion. Ilmainen, ei kirjautumista.',
    intro: 'Kirjoita nimimerkkisi ja saat oman pikselikuvion. Sama nimimerkki antaa aina saman kuvion.',
    handle: 'Nimimerkki', placeholder: '@nimi@pixl.fi', preset: 'Esivalinta', width: 'Leveys (px)', height: 'Korkeus (px)',
    tile: 'Pikselin koko (px)', radius: 'Kulmien pyöristys', download: 'Lataa PNG', copy: 'Kopioi linkki', share: 'Jaa / tallenna', copied: 'Kopioitu!', copyFailed: 'Kopiointi ei onnistunut',
    custom: 'Mukautettu', cells: 'ruutua', cut: 'Reunat katkeavat – valitse sopiva pikselikoko.', alt: 'Pikselikuva nimimerkille',
  },
  en: {
    title: 'Username to Pixels - Pixl.fi', desc: 'Turn your username into a pixel avatar or banner. The same username always gives the same pattern. Free, no login.',
    intro: 'Type your handle and get your own pixel pattern. The same handle always gives the same pattern.',
    handle: 'Handle', placeholder: '@name@pixl.fi', preset: 'Preset', width: 'Width (px)', height: 'Height (px)',
    tile: 'Pixel size (px)', radius: 'Corner rounding', download: 'Download PNG', copy: 'Copy link', share: 'Share / save', copied: 'Copied!', copyFailed: 'Copy failed',
    custom: 'Custom', cells: 'cells', cut: 'Edges get cut – pick a fitting pixel size.', alt: 'Pixel image for handle',
  },
};

const PRESETS = [
  { fi: 'Avatar', en: 'Avatar', w: 400, h: 400, tile: 25 },
  { fi: 'Neliö (Pixelfed / Instagram)', en: 'Square (Pixelfed / Instagram)', w: 1080, h: 1080, tile: 45 },
  { fi: 'Banneri 3:1 (X / Twitter)', en: 'Banner 3:1 (X / Twitter)', w: 1500, h: 500, tile: 50 },
  { fi: 'Banneri 4:1', en: 'Banner 4:1', w: 1600, h: 400, tile: 50 },
  { fi: 'LinkedIn-banneri', en: 'LinkedIn banner', w: 1584, h: 396, tile: 66 },
  { fi: 'Jako / Open Graph', en: 'Share / Open Graph', w: 1200, h: 630, tile: 30 },
  { fi: 'Full HD', en: 'Full HD', w: 1920, h: 1080, tile: 60 },
  { fi: '4K', en: '4K', w: 3840, h: 2160, tile: 120 },
  { fi: 'YouTube-banneri', en: 'YouTube banner', w: 2560, h: 1440, tile: 80 },
];

const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const clamp = (v, min, max, d) => Math.min(max, Math.max(min, Math.round(+v) || d));

let lang = (navigator.language || '').startsWith('fi') ? 'fi' : 'en';
try { const s = localStorage.getItem('lang'); if (s in I18N) lang = s; } catch {}

const t = (k) => I18N[lang][k];

function buildPresets() {
  const sel = $('preset');
  sel.textContent = '';
  PRESETS.forEach((p, i) => {
    const o = document.createElement('option');
    o.value = i;
    o.textContent = `${p[lang]} – ${p.w}×${p.h}`;
    sel.appendChild(o);
  });
  const c = document.createElement('option');
  c.value = 'custom';
  c.textContent = t('custom');
  sel.appendChild(c);
  syncPreset();
}

function syncPreset() {
  const i = PRESETS.findIndex((p) => p.w == $('w').value && p.h == $('h').value);
  $('preset').value = i >= 0 ? i : 'custom';
}

// Pixel sizes that divide both width and height evenly
function fittingTiles(w, h) {
  const short = Math.min(w, h), out = [];
  for (let n = Math.ceil(short / 80); n <= short / 4; n++)
    if (w % n === 0 && h % n === 0) out.push(n);
  return out;
}

function buildChips(w, h) {
  const box = $('chips');
  box.textContent = '';
  fittingTiles(w, h).forEach((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.dataset.tile = n;
    b.addEventListener('click', () => { $('tile').value = n; update(); });
    box.appendChild(b);
  });
}

function applyLang() {
  document.documentElement.lang = lang;
  $('handle').placeholder = t('placeholder');
  document.querySelector('meta[name=description]').content = t('desc');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  buildPresets();
  update();
}

function state() {
  return {
    handle: $('handle').value,
    w: clamp($('w').value, 16, 8000, 1080),
    h: clamp($('h').value, 16, 8000, 1080),
    tile: clamp($('tile').value, 2, 1000, 45),
    r: clamp($('r').value, 0, 50, 0),
  };
}

let queued = false;
function update() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; render(); });
}

const box = $('chips');
function render() {
  const s = state();
  canvas.width = s.w;
  canvas.height = s.h;
  const empty = !normalizeHandle(s.handle);
  $('download').disabled = empty;
  $('share').disabled = empty;
  document.body.classList.toggle('empty', empty);
  if (empty) ctx.clearRect(0, 0, s.w, s.h); else drawPixels(ctx, s.handle, s.w, s.h, s.tile, s.r);
  canvas.setAttribute('aria-label', `${t('alt')} ${normalizeHandle(s.handle)}`);
  const key = `${s.w}x${s.h}`;
  if (box.dataset.key !== key) { buildChips(s.w, s.h); box.dataset.key = key; }
  const fits = s.w % s.tile === 0 && s.h % s.tile === 0;
  $('info').textContent = `${Math.ceil(s.w / s.tile)} × ${Math.ceil(s.h / s.tile)} ${t('cells')}${fits ? '' : ' · ' + t('cut')}`;
  document.querySelectorAll('#chips button').forEach((b) => {
    const on = +b.dataset.tile === s.tile;
    b.setAttribute('aria-pressed', on);
    // keep the selected size visible in the horizontal row without scrolling the page vertically
    if (on) box.scrollLeft = b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2;
  });
  $('rOut').textContent = `${s.r} %`;
  const q = new URLSearchParams({ u: normalizeHandle(s.handle), w: s.w, h: s.h, p: s.tile, r: s.r });
  try { history.replaceState(null, '', empty ? location.pathname : `?${q}`); } catch {}
}

$('handle').addEventListener('input', update);
$('tile').addEventListener('input', update);
$('r').addEventListener('input', update);
['w', 'h'].forEach((id) => $(id).addEventListener('input', () => { syncPreset(); update(); }));
$('preset').addEventListener('change', () => {
  const p = PRESETS[$('preset').value];
  if (p) { $('w').value = p.w; $('h').value = p.h; $('tile').value = p.tile; }
  update();
});
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  applyLang();
}));

function withPng(done) {
  render();
  const s = state();
  const name = normalizeHandle(s.handle).replace(/[^a-z0-9@._-]+/g, '_') || 'pixl';
  canvas.toBlob((blob) => done(blob, `pixl-${name}-${s.w}x${s.h}-p${s.tile}${s.r ? '-r' + s.r : ''}.png`), 'image/png');
}

// Show the share button only on touch devices that can share files
if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [new File([], 'a.png', { type: 'image/png' })] })) {
  $('share').hidden = false;
}
$('share').addEventListener('click', () => withPng(async (blob, filename) => {
  try { await navigator.share({ files: [new File([blob], filename, { type: 'image/png' })] }); } catch {}
}));

$('download').addEventListener('click', () => {
  withPng((blob, filename) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
});

// navigator.clipboard only works over https, so plain http uses a fallback
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  ta.remove();
  return ok;
}

$('copy').addEventListener('click', async () => {
  const btn = $('copy');
  btn.textContent = (await copyText(location.href)) ? t('copied') : t('copyFailed');
  setTimeout(() => { btn.textContent = t('copy'); }, 1500);
});

// Custom +/- buttons in place of the native number spinners
document.querySelectorAll('input[type=number]').forEach((inp) => {
  const wrap = document.createElement('div');
  wrap.className = 'num';
  inp.replaceWith(wrap);
  wrap.appendChild(inp);
  const step = +inp.dataset.step || 1;
  [['−', -1], ['+', 1]].forEach(([label, dir]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.tabIndex = -1;
    b.setAttribute('aria-label', label === '+' ? 'Increase' : 'Decrease');
    b.addEventListener('click', () => {
      const v = clamp(inp.value, +inp.min, +inp.max, +inp.min) + dir * step;
      inp.value = Math.min(+inp.max, Math.max(+inp.min, v));
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    wrap.appendChild(b);
  });
});

// Initial values from the URL (?u=&w=&h=&p=&r=)
const q = new URLSearchParams(location.search);
// the link stores the handle without the leading @; restore it as @name@server in the field
const u = q.get('u');
if (u) $('handle').value = /^[^@]+@[^@]+$/.test(u) ? `@${u}` : u;
if (q.get('w')) $('w').value = q.get('w');
if (q.get('h')) $('h').value = q.get('h');
if (q.get('p')) $('tile').value = q.get('p');
if (q.get('r')) $('r').value = q.get('r');

applyLang();
