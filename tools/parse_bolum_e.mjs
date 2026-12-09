// EK-II Bölüm E tablo ayrıştırıcı.
// Yöntem: sayfayı 300 dpi gri render et -> tablo çizgilerini piksel taramasıyla bul ->
// çizgileri silip Tesseract TSV (kelime koordinatlı) çalıştır -> kelimeleri hücrelere yerleştir.
// Kullanım: node tools/parse_bolum_e.mjs [ilkSayfa] [sonSayfa]
// Çıktı: data/ek2/bolum_e_sayfalar/pNNN.json (ham hücreler) ve data/ek2/ek2_bolum_e.json (birleşik)
import * as mupdf from 'mupdf';
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PDF = path.join(root, 'data/raw/RG_20231013M1-1-1_ekler.pdf');
const TES = 'C:/Program Files/Tesseract-OCR/tesseract.exe';
const TESSDATA = path.join(root, 'tools/tessdata');
// OUT_DIR: çıktı klasörü (varsayılan Bölüm E). WL_COLS: hücre hücre okunacak sütunlar (varsayılan 0,1,3 – 6 sütunlu tablolarda).
const OUT_PAGES = path.join(root, process.env.OUT_DIR || 'data/ek2/bolum_e_sayfalar');
const WL_COLS = (process.env.WL_COLS || '0,1,3').split(',').map(Number);
const NEED_COLS = +(process.env.NEED_COLS || 6);
const TMP = path.join(root, 'data/ocr/tmp');
fs.mkdirSync(OUT_PAGES, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const FIRST = +(process.argv[2] || 55), LAST = +(process.argv[3] || 313);
const DPI = 300, S = DPI / 72;
const doc = mupdf.Document.openDocument(fs.readFileSync(PDF), 'application/pdf');

function linesFrom(runs, minLen) {
  // runs: array of longest dark run per index; returns centers of clustered indices
  const idx = [];
  runs.forEach((r, i) => { if (r >= minLen) idx.push(i); });
  const out = [];
  for (const i of idx) {
    const last = out[out.length - 1];
    if (last && i - last.end <= 3) last.end = i; else out.push({ start: i, end: i });
  }
  // BAND dilation widens each line by ~2*BAND; keep the true center
  return out;
}

function processPage(pno) {
  const page = doc.loadPage(pno - 1);
  const pix = page.toPixmap(mupdf.Matrix.scale(S, S), mupdf.ColorSpace.DeviceGray, false, true);
  const W = pix.getWidth(), H = pix.getHeight(), stride = pix.getStride();
  const px = pix.getPixels(); // Uint8ClampedArray, 1 byte/pixel
  const dark = (x, y) => px[y * stride + x] < 140;

  // longest vertical run per column, longest horizontal run per row
  const vRun = new Array(W).fill(0), hRun = new Array(H).fill(0);
  // Eğik tarama toleransı: bir pikselin ±BAND komşusu koyuysa koyu say; GAP pikselden kısa kesintileri yok say.
  const BAND = 3, GAP = 3;
  const darkH = (x, y) => { for (let d = -BAND; d <= BAND; d++) { const yy = y + d; if (yy >= 0 && yy < H && dark(x, yy)) return true; } return false; };
  const darkV = (x, y) => { for (let d = -BAND; d <= BAND; d++) { const xx = x + d; if (xx >= 0 && xx < W && dark(xx, y)) return true; } return false; };
  const longest = (n, isDark) => { let c = 0, m = 0, g = 0; for (let i = 0; i < n; i++) { if (isDark(i)) { c += g + 1; g = 0; if (c > m) m = c; } else if (c > 0 && g < GAP) g++; else { c = 0; g = 0; } } return m; };
  for (let x = 0; x < W; x++) vRun[x] = longest(H, y => darkV(x, y));
  for (let y = 0; y < H; y++) hRun[y] = longest(W, x => darkH(x, y));
  const vLines = linesFrom(vRun, H * 0.15);
  const hLines = linesFrom(hRun, W * 0.25);

  // whiten lines (with margin) so OCR does not read them as | or l
  const buf = Buffer.alloc(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) buf[y * W + x] = px[y * stride + x];
  for (const l of vLines) for (let x = Math.max(0, l.start - 5); x <= Math.min(W - 1, l.end + 5); x++) for (let y = 0; y < H; y++) buf[y * W + x] = 255;
  for (const l of hLines) for (let y = Math.max(0, l.start - 5); y <= Math.min(H - 1, l.end + 5); y++) for (let x = 0; x < W; x++) buf[y * W + x] = 255;
  const pgm = path.join(TMP, `e${pno}.pgm`);
  fs.writeFileSync(pgm, Buffer.concat([Buffer.from(`P5\n${W} ${H}\n255\n`), buf]));

  const r = spawnSync(TES, [pgm, 'stdout', '--tessdata-dir', TESSDATA, '-l', 'tur', '--psm', '6', '--dpi', String(DPI), '-c', 'tessedit_create_tsv=1'], { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.error || r.status) console.error('TES', r.error, r.stderr?.slice(0,300));
  if (!process.env.KEEP) fs.unlinkSync(pgm);
  const words = [];
  for (const line of r.stdout.split(/\r?\n/).slice(1)) {
    const c = line.split('\t');
    if (c.length < 12 || c[0] !== '5' || !c[11].trim()) continue;
    words.push({ x: +c[6], y: +c[7], w: +c[8], h: +c[9], conf: +c[10], t: c[11], blk: +c[2], par: +c[3], ln: +c[4] });
  }

  if (process.env.DBG) console.error('words', words.length, 'v', vLines.length, 'h', hLines.length, W, H);
  // Table geometry
  const xs = vLines.map(l => (l.start + l.end) / 2);
  const ys = hLines.map(l => (l.start + l.end) / 2);
  const tableTop = ys[0] ?? 0, tableBottom = ys[ys.length - 1] ?? H;
  // column boundaries: first column (kategori) often has no left border
  let colB = [...xs];
  if (colB.length && colB[0] > W * 0.12) colB.unshift(0);
  colB.push(W);
  colB = colB.filter((v, i, a) => i === 0 || v - a[i - 1] > 20);

  const nCols = colB.length - 1;
  const rows = [];
  for (let i = 0; i + 1 < ys.length; i++) rows.push({ top: ys[i], bottom: ys[i + 1], cells: Array.from({ length: nCols }, () => []) });
  const outside = { ust: [], alt: [] };
  for (const w of words) {
    const cx = w.x + w.w / 2, cy = w.y + w.h / 2;
    if (cy < tableTop) { outside.ust.push(w); continue; }
    if (cy > tableBottom) { outside.alt.push(w); continue; }
    const row = rows.find(r => cy >= r.top && cy < r.bottom);
    let col = -1;
    for (let k = 0; k < nCols; k++) if (cx >= colB[k] && cx < colB[k + 1]) { col = k; break; }
    if (row && col >= 0) row.cells[col].push(w);
  }
  const join = ws => {
    ws.sort((a, b) => (Math.abs(a.y - b.y) > a.h * 0.6 ? a.y - b.y : a.x - b.x));
    return ws.map(w => w.t).join(' ').replace(/\s+/g, ' ').trim();
  };
  const minConf = ws => ws.length ? Math.min(...ws.map(w => w.conf)) : null;
  const textLines = ws => {
    const L = {};
    for (const w of ws) { const k = `${w.blk}.${w.par}.${w.ln}`; (L[k] ||= []).push(w); }
    return Object.values(L).sort((a, b) => a[0].y - b[0].y).map(join);
  };
  // Kritik sütunlar hücre hücre, izinli karakter listesiyle yeniden okunur (6 sütunlu tablolarda).
  const WL = { 0: '0123456789.', 1: 'E0123456789abcdefgirvx()-, GupIVX', 3: '0123456789 ,.quantmsi', 4: '0123456789()*, ' };
  const ocrCell = (r, k) => {
    const x0 = Math.round(colB[k] + 7), x1 = Math.round(colB[k + 1] - 7), y0 = Math.round(r.top + 7), y1 = Math.round(r.bottom - 7);
    if (x1 - x0 < 10 || y1 - y0 < 10) return '';
    const cw = x1 - x0, ch = y1 - y0, pad = 20;
    const cb = Buffer.alloc((cw + 2 * pad) * (ch + 2 * pad), 255);
    for (let y = 0; y < ch; y++) buf.copy(cb, (y + pad) * (cw + 2 * pad) + pad, (y0 + y) * W + x0, (y0 + y) * W + x1);
    const f = path.join(TMP, `c${pno}.pgm`);
    fs.writeFileSync(f, Buffer.concat([Buffer.from(`P5\n${cw + 2 * pad} ${ch + 2 * pad}\n255\n`), cb]));
    const o = spawnSync(TES, [f, 'stdout', '--tessdata-dir', TESSDATA, '-l', 'tur', '--psm', '6', '--dpi', String(DPI), '-c', `tessedit_char_whitelist=${WL[k]}`], { encoding: 'utf8' });
    return (o.stdout || '').replace(/\s+/g, ' ').trim();
  };
  const satirlar = rows.map(r => {
    const ham = r.cells.map(ws => textLines(ws).join(' ').replace(/\s+/g, ' ').trim());
    const hucreler = [...ham];
    if (nCols === NEED_COLS) for (const k of WL_COLS) if (ham[k]) { const t = ocrCell(r, k); if (t) hucreler[k] = t; }
    // Dipnot sütunu için ikinci bağımsız okuma (karşılaştırma amaçlı, değeri değiştirmez)
    const dipnot_wl = nCols === 6 && ham[4] ? ocrCell(r, 4) : null;
    return { hucreler, hucreler_ham: ham, dipnot_wl, min_guven: r.cells.map(minConf) };
  }).filter(r => r.hucreler_ham.some(Boolean));
  return {
    sayfa: pno,
    sutun_sayisi: nCols,
    satirlar,
    tablo_ustu: textLines(outside.ust),
    tablo_alti: textLines(outside.alt)
  };
}

for (let p = FIRST; p <= LAST; p++) {
  const f = path.join(OUT_PAGES, `p${String(p).padStart(3, '0')}.json`);
  if (fs.existsSync(f)) continue;
  const res = processPage(p);
  fs.writeFileSync(f, JSON.stringify(res, null, 1), 'utf8');
  console.log(p, 'sutun', res.sutun_sayisi, 'satir', res.satirlar.length);
}
