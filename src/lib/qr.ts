// Pembuat kode QR sederhana tanpa dependensi: mode byte (UTF-8), koreksi galat tingkat M, versi 1 sampai 6 (maks 106 byte).
// Cukup untuk alamat situs. Hasilnya matriks gelap/terang dan SVG.

// Per versi (tingkat M): [kodeKoreksiPerBlok, jumlahBlok, dataPerBlok]. Versi 1 sampai 6 semua blok berukuran sama.
const EC: Record<number, [number, number, number]> = { 1: [10, 1, 16], 2: [16, 1, 28], 3: [26, 1, 44], 4: [18, 2, 32], 5: [24, 2, 43], 6: [16, 4, 27] };
const ALIGN: Record<number, number[]> = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };

// ---- aritmetika Galois (GF(256), polinomial 0x11D) ----
const EXP = new Array<number>(512);
const LOG = new Array<number>(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();
const mul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function rsGenerator(deg: number): number[] {
  let g = [1];
  for (let i = 0; i < deg; i++) {
    const next = new Array<number>(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j];
      next[j + 1] ^= mul(g[j], EXP[i]);
    }
    g = next;
  }
  return g;
}

function rsRemainder(data: number[], deg: number): number[] {
  const gen = rsGenerator(deg);
  const rem = new Array<number>(deg).fill(0);
  for (const b of data) {
    const f = b ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let i = 0; i < deg; i++) rem[i] ^= mul(gen[i + 1], f);
  }
  return rem;
}

function utf8(s: string): number[] {
  return Array.from(new TextEncoder().encode(s));
}

function chooseVersion(len: number): number {
  for (let v = 1; v <= 6; v++) {
    const [, blocks, per] = EC[v];
    // 4 bit mode + 8 bit panjang + data, dibulatkan ke byte
    if (Math.ceil((4 + 8 + len * 8) / 8) <= blocks * per) return v;
  }
  throw new Error('Teks terlalu panjang untuk kode QR (maks 106 byte).');
}

function buildCodewords(bytes: number[], v: number): number[] {
  const [ecLen, blocks, per] = EC[v];
  const total = blocks * per;
  const bits: number[] = [];
  const put = (val: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(0b0100, 4);
  put(bytes.length, 8);
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, total * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xec; data.length < total; pad ^= 0xec ^ 0x11) data.push(pad);

  const dataBlocks: number[][] = [];
  for (let i = 0; i < blocks; i++) dataBlocks.push(data.slice(i * per, (i + 1) * per));
  const ecBlocks = dataBlocks.map((b) => rsRemainder(b, ecLen));
  const out: number[] = [];
  for (let i = 0; i < per; i++) for (const b of dataBlocks) out.push(b[i]);
  for (let i = 0; i < ecLen; i++) for (const b of ecBlocks) out.push(b[i]);
  return out;
}

type Grid = { size: number; dark: boolean[][]; fn: boolean[][] };

function newGrid(v: number): Grid {
  const size = 17 + 4 * v;
  const mk = () => Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  return { size, dark: mk(), fn: mk() };
}

function setFn(g: Grid, x: number, y: number, dark: boolean) {
  if (x < 0 || y < 0 || x >= g.size || y >= g.size) return;
  g.dark[y][x] = dark;
  g.fn[y][x] = true;
}

function drawFunctionPatterns(g: Grid, v: number) {
  const n = g.size;
  for (let i = 0; i < n; i++) { setFn(g, 6, i, i % 2 === 0); setFn(g, i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy));
      setFn(g, cx + dx, cy + dy, d !== 2 && d !== 4);
    }
  }
  const a = ALIGN[v];
  for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === a.length - 1) || (i === a.length - 1 && j === 0)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setFn(g, a[i] + dx, a[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  drawFormat(g, 0); // pencadangan area format supaya ditandai sebagai fungsi
  setFn(g, 8, n - 8, true); // modul gelap tetap
}

function drawFormat(g: Grid, mask: number) {
  const n = g.size;
  const data = (0b00 << 3) | mask; // tingkat M = 00
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i: number) => ((bits >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i++) setFn(g, 8, i, bit(i));
  setFn(g, 8, 7, bit(6));
  setFn(g, 8, 8, bit(7));
  setFn(g, 7, 8, bit(8));
  for (let i = 9; i < 15; i++) setFn(g, 14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) setFn(g, n - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) setFn(g, 8, n - 15 + i, bit(i));
  setFn(g, 8, n - 8, true);
}

function placeData(g: Grid, cw: number[]) {
  const n = g.size;
  let i = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? n - 1 - vert : vert;
        if (!g.fn[y][x] && i < cw.length * 8) {
          g.dark[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
          i++;
        }
      }
    }
  }
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function applyMask(g: Grid, m: number) {
  for (let y = 0; y < g.size; y++) for (let x = 0; x < g.size; x++) if (!g.fn[y][x] && MASKS[m](x, y)) g.dark[y][x] = !g.dark[y][x];
}

function penalty(g: Grid): number {
  const n = g.size;
  let p = 0;
  const lines: boolean[][] = [];
  for (let i = 0; i < n; i++) {
    lines.push(g.dark[i]);
    lines.push(g.dark.map((r) => r[i]));
  }
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= n; i++) {
      if (i < n && line[i] === line[i - 1]) run++;
      else { if (run >= 5) p += 3 + (run - 5); run = 1; }
    }
    // pola 1:1:3:1:1 dengan ruang kosong
    const s = line.map((b) => (b ? '1' : '0')).join('');
    for (const pat of ['10111010000', '00001011101']) { let k = s.indexOf(pat); while (k !== -1) { p += 40; k = s.indexOf(pat, k + 1); } }
  }
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const c = g.dark[y][x];
    if (c === g.dark[y][x + 1] && c === g.dark[y + 1][x] && c === g.dark[y + 1][x + 1]) p += 3;
  }
  let dark = 0;
  for (const r of g.dark) for (const c of r) if (c) dark++;
  p += Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
  return p;
}

// Matriks QR (true = modul gelap) tanpa zona tenang.
export function qrMatrix(text: string): boolean[][] {
  const bytes = utf8(text);
  const v = chooseVersion(bytes.length);
  const cw = buildCodewords(bytes, v);
  let best: Grid | null = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const g = newGrid(v);
    drawFunctionPatterns(g, v);
    placeData(g, cw);
    applyMask(g, m);
    drawFormat(g, m);
    const s = penalty(g);
    if (s < bestScore) { bestScore = s; best = g; }
  }
  return (best as Grid).dark;
}

// SVG dengan zona tenang 4 modul. Satu path agar ringan.
export function qrSvg(text: string, px = 512): string {
  const m = qrMatrix(text);
  const n = m.length;
  const q = 4;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += `M${x + q},${y + q}h1v1h-1z`;
  const size = n + q * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="Kode QR"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
