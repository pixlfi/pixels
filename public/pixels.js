// Deterministic pixel image: a cell's color depends only on the handle and the cell's
// position (origin at the top left), not on the image size. Same handle +
// same pixel size = same pattern, however large or whatever shape the image is.

export const COLORS = ['#68e266', '#f2a43c', '#df3f4e', '#57bff3', '#c141a8'];

// Handle normalization: @Name@Mastodon.example, name@mastodon.example and
// https://mastodon.example/@name produce the same key.
export function normalizeHandle(input) {
  let s = String(input || '').trim().toLowerCase();
  const url = s.match(/^https?:\/\/([^\/\s]+)\/@([^\/\s?#]+)/);
  if (url) s = `${url[2]}@${url[1]}`;
  s = s.replace(/^@+/, '').replace(/\s+/g, '');
  return s;
}

// FNV-1a, 32-bit
function seedOf(str) {
  let h = 0x811c9dc5;
  for (const ch of str) {
    const c = ch.codePointAt(0);
    h ^= c & 0xff; h = Math.imul(h, 0x01000193);
    h ^= c >>> 8; h = Math.imul(h, 0x01000193);
    h ^= c >>> 16; h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Murmur3-style mix: seed + cell coordinates -> 32-bit number
function cellHash(seed, x, y) {
  let h = seed ^ Math.imul(x | 0, 0x85ebca6b) ^ Math.imul(y | 0, 0xc2b2ae35);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export function colorAt(seed, x, y) {
  return COLORS[cellHash(seed, x, y) % COLORS.length];
}

// The grid starts at the top left: cell (0,0) is always the top left of the image.
// radiusPct = corner rounding as a percentage of the shorter side (50 = circle/pill).
export function drawPixels(ctx, handle, W, H, tile, radiusPct = 0) {
  const seed = seedOf(normalizeHandle(handle));
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (radiusPct > 0) {
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, (Math.min(W, H) * radiusPct) / 100);
    ctx.clip();
  }
  for (let y = 0; y * tile < H; y++)
    for (let x = 0; x * tile < W; x++) {
      ctx.fillStyle = colorAt(seed, x, y);
      ctx.fillRect(x * tile, y * tile, tile, tile);
    }
  ctx.restore();
}
