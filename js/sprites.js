/* Pixel sprite generator — builds 40x40 Game Boy Color style sprites
   from each character's `look` settings in data.js. */

const SPR = 40;
const INK = '#181820';

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

function buildSprite(L) {
  const g = Array.from({ length: SPR }, () => Array(SPR).fill(null));
  const A = (x, y, c) => { if (x >= 0 && x < SPR && y >= 0 && y < SPR) g[y][x] = c; };       // absolute
  const AR = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) A(x + i, y + j, c); };
  const legLen = L.tall ? 10 : 7;
  const ox = L.sidekick ? 5 : (L.prop ? 10 : 14);
  const oy = 36 - (19 + legLen + 2);
  const P = (x, y, c) => A(x + ox, y + oy, c);
  const R = (x, y, w, h, c) => AR(x + ox, y + oy, w, h, c);

  const skin = L.skin, skinD = shade(L.skin, 0.8);
  const shirt = L.shirt, shirtD = shade(L.shirt, 0.75);
  const det = L.detail || '#f8f8f8';
  const s = L.slim ? 1 : 0;            // slim builds are 1px narrower each side
  const tx = 1 + s, tw = 10 - 2 * s;   // torso x / width
  const axL = -2 + 2 * s, aw = 3 - s;  // left arm x, arm width
  const axR = 11 - s;

  /* stool (drawn first, behind) */
  if (L.stool) { R(-1, 19, 14, 2, '#906030'); R(0, 21, 2, 8, '#604020'); R(10, 21, 2, 8, '#604020'); R(0, 25, 12, 1, '#604020'); }

  /* legs + shoes */
  const pants = L.pants;
  R(tx, 19, tw, 2, pants);
  const lw = 4 - s;
  for (const lx of [tx, tx + tw - lw]) {
    R(lx, 21, lw, legLen - 2, L.shorts ? skin : pants);
    if (L.shorts) R(lx, 21, lw, 2, pants);
  }
  R(tx - 1, 19 + legLen, lw + 1, 2, L.shoes);
  R(tx + tw - lw, 19 + legLen, lw + 1, 2, L.shoes);

  /* torso */
  R(4, 9, 4, 1, skinD);
  R(tx, 10, tw, 9, shirt);
  P(5, 10, skin); P(6, 10, skin);
  switch (L.shirtDetail) {
    case 'stripe': R(tx, 12, tw, 1, det); R(tx, 15, tw, 1, det); break;
    case 'apron': R(tx + 1, 12, tw - 2, 7, det); P(tx + 1, 10, det); P(tx + 1, 11, det); P(tx + tw - 2, 10, det); P(tx + tw - 2, 11, det); R(4, 14, 4, 2, shade(det, 0.75)); break;
    case 'jersey': R(tx, 10, 1, 9, det); R(tx + tw - 1, 10, 1, 9, det); R(4, 13, 1, 3, det); R(6, 13, 2, 1, det); R(7, 14, 1, 1, det); R(6, 15, 2, 1, det); P(6, 14, det); break;
    case 'singlet': R(tx, 14, tw, 1, det); P(tx, 10, skin); P(tx + tw - 1, 10, skin); break;
    case 'zip': R(5, 11, 1, 8, det); P(6, 11, det); break;
    case 'open': R(5, 10, 2, 5, skin); R(4, 10, 1, 9, det); R(7, 10, 1, 9, det); break;
    case 'flannel': for (let j = 10; j < 19; j++) for (let i = tx; i < tx + tw; i++) if ((i + j) % 3 === 0) P(i, j, det); break;
    case 'polo': P(4, 10, det); P(7, 10, det); R(5, 11, 2, 2, det); break;
    case 'tie': R(5, 11, 2, 6, det); P(5, 17, det); break;
  }
  if (L.chain) { P(4, 11, '#f8d030'); P(5, 12, '#f8d030'); P(6, 12, '#f8d030'); P(7, 11, '#f8d030'); }

  /* arms */
  const sleeveEnd = L.longSleeve ? 7 : (L.shirtDetail === 'singlet' || L.shirtDetail === 'jersey' ? 0 : 4);
  for (const ax of [axL, axR]) {
    R(ax, 10, aw, 8, skin);
    if (sleeveEnd) R(ax, 10, aw, sleeveEnd, shirtD);
  }
  if (L.shirtDetail === 'flannel') for (let j = 10; j < 17; j++) { if (j % 3 === 0) { R(axL, j, aw, 1, det); R(axR, j, aw, 1, det); } }

  /* head */
  R(1, 0, 10, 9, skin);
  P(1, 8, null); P(10, 8, null);
  P(0, 4, skin); P(0, 5, skin); P(11, 4, skin); P(11, 5, skin);
  R(3, 4, 1, 2, INK); R(8, 4, 1, 2, INK);
  const lip = '#a03838';
  switch (L.mouth) {
    case 'smirk': P(6, 7, lip); P(7, 7, lip); P(8, 6, lip); break;
    case 'grin': R(4, 7, 4, 1, '#f8f8f8'); P(3, 6, lip); P(8, 6, lip); break;
    case 'angry': R(5, 7, 2, 1, lip); P(2, 2, INK); P(3, 3, INK); P(4, 3, INK); P(9, 2, INK); P(8, 3, INK); P(7, 3, INK); break;
    default: P(5, 7, lip); P(6, 7, lip); P(4, 6, lip); P(7, 6, lip);
  }
  if (L.blush) { R(1, 6, 2, 1, '#f08080'); R(9, 6, 2, 1, '#f08080'); }
  if (L.earrings) { P(0, 6, '#f8d030'); P(11, 6, '#f8d030'); }

  /* hair */
  const hair = L.hair;
  const baseHair = () => { R(1, -1, 10, 3, hair); P(1, -1, null); P(10, -1, null); P(1, 2, hair); P(10, 2, hair); };
  if (L.hat !== 'hood') {
    switch (L.hairStyle) {
      case 'spiky': baseHair(); for (const x of [2, 4, 6, 8]) { P(x, -2, L.tips || hair); P(x + 1, -1, L.tips || hair); } break;
      case 'slick': R(1, -1, 10, 2, hair); R(2, -2, 8, 1, hair); P(1, 1, hair); P(2, 1, hair); P(10, 1, hair); R(4, -1, 5, 1, shade(hair === '#181818' ? '#505060' : hair, 1.3)); break;
      case 'bald': break;
      default: baseHair();
    }
  }

  /* glasses */
  switch (L.glasses) {
    case 'glasses': R(2, 3, 3, 1, INK); R(7, 3, 3, 1, INK); P(2, 4, '#b8e0f8'); P(4, 4, '#b8e0f8'); P(7, 4, '#b8e0f8'); P(9, 4, '#b8e0f8'); R(5, 4, 2, 1, INK); P(1, 4, INK); P(10, 4, INK); R(2, 6, 3, 1, INK); R(7, 6, 3, 1, INK); P(2, 5, '#b8e0f8'); P(4, 5, '#b8e0f8'); P(7, 5, '#b8e0f8'); P(9, 5, '#b8e0f8'); break;
    case 'shades': R(1, 4, 10, 1, INK); R(2, 4, 3, 2, INK); R(7, 4, 3, 2, INK); P(2, 4, '#8090a8'); P(7, 4, '#8090a8'); break;
    case 'visor': R(1, 4, 10, 2, '#20d8e8'); R(1, 3, 10, 1, INK); P(3, 4, '#f8f8f8'); P(4, 4, '#f8f8f8'); P(8, 5, '#108898'); P(9, 5, '#108898'); break;
  }

  /* hats */
  const hc = L.hatColor || '#c02020', hcD = shade(hc, 0.72);
  switch (L.hat) {
    case 'cap': R(1, -2, 10, 3, hc); P(1, -2, null); P(10, -2, null); R(0, 1, 12, 1, hcD); P(5, -1, '#f8f8f8'); P(6, -1, '#f8f8f8'); break;
    case 'beanie': R(1, -2, 10, 3, hc); P(1, -2, null); P(10, -2, null); R(1, 1, 10, 1, hcD); R(5, -3, 2, 1, '#f8f8f8'); break;
    case 'straw': R(2, -3, 8, 3, hc); R(2, -1, 8, 1, '#905828'); R(-3, 0, 18, 1, hc); R(-2, 1, 16, 1, hcD); break;
    case 'wizard': R(6, -8, 2, 1, hc); R(5, -7, 3, 1, hc); R(4, -6, 4, 1, hc); R(4, -5, 5, 1, hc); R(3, -4, 6, 1, hc); R(3, -3, 7, 1, hc); R(2, -2, 8, 1, hc); R(2, -1, 8, 1, hcD); R(-1, 0, 14, 1, hc); P(5, -4, '#f8f8f8'); P(6, -6, '#f8f8f8'); P(7, -3, '#182850'); P(4, -2, '#182850'); break;
    case 'headband': R(1, 1, 10, 1, hc); P(0, 1, hc); P(11, 1, hc); break;
    case 'hood': R(0, -2, 12, 3, hc); P(0, -2, null); P(11, -2, null); R(-1, 0, 1, 9, hc); R(0, 1, 1, 8, hc); R(11, 1, 1, 8, hc); R(12, 0, 1, 9, hc); R(2, 1, 8, 1, hair); R(1, 9, 3, 1, hcD); R(8, 9, 3, 1, hcD); break;
  }

  /* props (in the hand on the viewer's right) */
  const hx = axR + aw - 1;
  switch (L.prop) {
    case 'phone': R(hx, 13, 3, 5, INK); R(hx, 14, 3, 3, '#40c8f0'); P(hx + 1, 15, '#f8f8f8'); break;
    case 'flipphone': R(hx, 15, 3, 3, '#a8a8b8'); R(hx, 11, 3, 4, '#c8c8d8'); R(hx, 12, 3, 2, '#70d060'); P(hx + 2, 10, INK); P(hx + 2, 9, INK); P(hx + 1, 16, INK); break;
    case 'banana': P(hx, 12, '#806020'); P(hx, 13, '#f8d820'); P(hx + 1, 14, '#f8d820'); P(hx + 1, 15, '#f8d820'); P(hx + 2, 16, '#f8d820'); P(hx + 3, 16, '#f8d820'); P(hx + 4, 15, '#f8d820'); P(hx + 2, 15, '#f8d820'); P(hx + 3, 15, '#e0b010'); P(hx + 5, 14, '#806020'); break;
    case 'basketball': R(hx, 12, 5, 5, '#e87020'); R(hx + 1, 11, 3, 7, '#e87020'); R(hx + 2, 11, 1, 7, INK); R(hx, 14, 5, 1, INK); break;
    case 'soccer': AR(ox + 14, 31, 5, 5, '#f8f8f8'); AR(ox + 15, 30, 3, 7, '#f8f8f8'); A(ox + 16, 33, INK); A(ox + 15, 31, INK); A(ox + 18, 32, INK); A(ox + 15, 35, INK); A(ox + 17, 35, INK); A(ox + 14, 33, INK); break;
    case 'rake': R(hx + 1, -2, 1, 30, '#906030'); R(hx - 1, -4, 5, 1, '#a0a0a8'); for (const i of [-1, 1, 3]) P(hx + i, -3, '#a0a0a8'); break;
    case 'wand': R(hx + 1, 10, 1, 7, '#604020'); P(hx + 1, 8, '#f8e040'); P(hx, 9, '#f8e040'); P(hx + 1, 9, '#f8f8f8'); P(hx + 2, 9, '#f8e040'); P(hx + 1, 7, '#f8e040'); P(hx + 3, 7, '#f8e040'); P(hx - 1, 7, '#f8e040'); break;
    case 'bottle': R(hx, 12, 2, 5, '#e8b830'); R(hx, 14, 2, 2, '#f8f8f8'); P(hx, 10, '#e8b830'); P(hx, 11, '#e8b830'); P(hx, 9, '#f8f8f8'); break;
    case 'racket': R(hx + 1, 13, 1, 5, '#604020'); R(hx - 1, 6, 5, 7, '#d02030'); R(hx, 7, 3, 5, '#f8f8f8'); P(hx - 1, 6, null); P(hx + 3, 6, null); P(hx - 1, 12, null); P(hx + 3, 12, null); P(hx + 1, 8, '#b0b0b0'); P(hx + 1, 10, '#b0b0b0'); P(hx, 9, '#b0b0b0'); P(hx + 2, 9, '#b0b0b0'); break;
    case 'clipboard': R(hx - 1, 12, 5, 6, '#906030'); R(hx, 13, 3, 4, '#f8f8f8'); P(hx, 14, '#2040a0'); P(hx + 1, 14, '#2040a0'); P(hx, 16, '#f06818'); P(hx + 1, 16, '#f06818'); P(hx + 2, 16, '#f06818'); P(hx + 1, 11, '#a0a0a8'); break;
  }
  if (L.prop && L.prop !== 'soccer' && L.prop !== 'rake') { R(axR, 16, aw, 2, skin); }

  /* sidekicks (absolute coords, standing at the fighter's side) */
  if (L.sidekick === 'chestnut') {
    const b = '#a86030', bd = '#703818', be = '#e0b070';
    AR(28, 31, 8, 4, b); AR(29, 34, 6, 1, be);
    AR(24, 27, 6, 5, b); A(24, 26, bd); A(25, 26, bd); A(29, 26, bd); A(28, 26, bd);
    A(25, 29, INK); A(28, 29, INK); AR(26, 30, 2, 1, be); A(26, 31, INK); A(27, 31, be);
    AR(28, 35, 2, 2, bd); AR(33, 35, 2, 2, bd); A(36, 30, b); A(37, 29, b); A(37, 28, b);
    AR(25, 32, 4, 1, '#e02828');
  } else if (L.sidekick === 'doberman') {
    const b = '#28242c', t = '#b06830';
    AR(26, 25, 8, 10, b); AR(28, 26, 4, 3, t);
    AR(26, 18, 6, 6, b); A(26, 15, b); A(26, 16, b); A(26, 17, b); A(31, 15, b); A(31, 16, b); A(31, 17, b);
    A(27, 19, t); A(30, 19, t); A(27, 20, '#f8f8f8'); A(30, 20, '#f8f8f8');
    AR(27, 22, 4, 3, t); AR(28, 22, 2, 1, INK);
    AR(26, 24, 6, 1, L.detail || '#30c8c0'); A(29, 25, '#f8d030');
    AR(26, 34, 3, 3, b); AR(31, 34, 3, 3, b); AR(26, 36, 3, 1, t); AR(31, 36, 3, 1, t);
    AR(34, 31, 2, 4, b);
  }

  /* outline pass: any empty pixel touching a filled one becomes ink */
  const out = g.map(r => r.slice());
  for (let y = 0; y < SPR; y++) for (let x = 0; x < SPR; x++) {
    if (g[y][x]) continue;
    const n = (y > 0 && g[y - 1][x]) || (y < SPR - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < SPR - 1 && g[y][x + 1]);
    if (n) out[y][x] = INK;
  }

  /* auras — the "monster flair" (drawn after outline so they stay soft) */
  const O = (x, y, c) => { if (x >= 0 && x < SPR && y >= 0 && y < SPR && !out[y][x]) out[y][x] = c; };
  switch (L.aura) {
    case 'spark': for (const [x, y] of [[3, 8], [36, 12], [5, 24], [35, 27]]) { O(x, y, '#f8e040'); O(x - 1, y, '#f8f0a0'); O(x + 1, y, '#f8f0a0'); O(x, y - 1, '#f8f0a0'); O(x, y + 1, '#f8f0a0'); } break;
    case 'smoke': for (const [x, y] of [[3, 20], [5, 14], [33, 9], [35, 17], [31, 3], [6, 6]]) { for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, -1], [3, 1]]) O(x + i, y + j, (i + j) % 2 ? '#b0b0b8' : '#888890'); } break;
    case 'cloud': for (const [i, j] of [[1, 0], [2, 0], [3, 0], [5, 0], [6, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2]]) O(1 + i, 6 + j, j === 2 ? '#8898a8' : '#c0c8d0'); for (const [x, y] of [[2, 10], [5, 11], [8, 10], [3, 13], [6, 14]]) { O(x, y, '#3890d8'); O(x, y + 1, '#3890d8'); } break;
    case 'leaf': { const lx = ox + 5, ly = oy - 3; for (const [i, j, c] of [[0, 0, '#286020'], [0, -1, '#286020'], [-1, -2, '#48b038'], [-2, -3, '#48b038'], [-2, -2, '#48b038'], [-3, -3, '#70d050'], [1, -2, '#48b038'], [2, -3, '#48b038'], [2, -2, '#48b038'], [3, -3, '#70d050'], [3, -4, '#48b038'], [-3, -4, '#48b038']]) { const x = lx + i, y = ly + j; if (x >= 0 && y >= 0) out[y][x] = c; } for (const [x, y] of [[4, 34], [6, 35], [33, 35], [35, 34], [5, 36], [34, 36]]) { O(x, y, '#48b038'); O(x, y - 1, '#70d050'); } break; }
  }
  return out;
}

/* Draw a sprite grid to a canvas (crisp, scaled by CSS). */
function paintSprite(canvas, look, flip) {
  const grid = buildSprite(look);
  canvas.width = SPR; canvas.height = SPR;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, SPR, SPR);
  for (let y = 0; y < SPR; y++) for (let x = 0; x < SPR; x++) {
    const c = grid[y][x];
    if (c) { ctx.fillStyle = c; ctx.fillRect(flip ? SPR - 1 - x : x, y, 1, 1); }
  }
}

if (typeof module !== 'undefined') module.exports = { buildSprite, SPR };
