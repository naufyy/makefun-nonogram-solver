import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const U = 0;
const F = 1;
const E = 2;
function rP(text) {
const lines = text.trim().split('\n');
const [width, height] = lines[0].split(' ').map(Number);
const clue = (l) => (l.trim() === '0' ? [] : l.trim().split(/\s+/).map(Number));
return {
width,
height,
rows: lines.slice(1, 1 + height).map(clue),
cols: lines.slice(1 + height, 1 + height + width).map(clue),
};
}
function sL(line, clue, out) {
const L = line.length;
const k = clue.length;
const preF = new Int32Array(L + 1);
const preE = new Int32Array(L + 1);
for (let i = 0; i < L; i++) {
preF[i + 1] = preF[i] + (line[i] === F ? 1 : 0);
preE[i + 1] = preE[i] + (line[i] === E ? 1 : 0);
}
const noF = (a, b) => preF[b] - preF[a] === 0;
const noE = (a, b) => preE[b] - preE[a] === 0;
const W = L + 1;
const fwd = new Uint8Array((k + 1) * W);
for (let i = 0; i <= L; i++) fwd[i] = noF(0, i) ? 1 : 0;
for (let j = 1; j <= k; j++) {
const len = clue[j - 1];
const base = j * W;
const prev = (j - 1) * W;
for (let i = 1; i <= L; i++) {
let ok = fwd[base + i - 1] === 1 && line[i - 1] !== F;
if (!ok) {
const s = i - len;
if (s >= 0 && noE(s, i)) {
if (j === 1) ok = fwd[s] === 1;
else ok = s >= 1 && line[s - 1] !== F && fwd[prev + s - 1] === 1;
}
}
fwd[base + i] = ok ? 1 : 0;
}
}
if (fwd[k * W + L] !== 1) return false;
const W2 = L + 2;
const bwd = new Uint8Array((k + 1) * W2);
for (let i = 0; i <= L; i++) bwd[k * W2 + i] = noF(i, L) ? 1 : 0;
for (let j = k - 1; j >= 0; j--) {
const len = clue[j];
const base = j * W2;
const next = (j + 1) * W2;
for (let i = L - 1; i >= 0; i--) {
let ok = line[i] !== F && bwd[base + i + 1] === 1;
if (!ok) {
const e = i + len;
if (e <= L && noE(i, e)) {
if (j === k - 1) ok = bwd[k * W2 + e] === 1;
else ok = e < L && line[e] !== F && bwd[next + e + 1] === 1;
}
}
bwd[base + i] = ok ? 1 : 0;
}
}
let cH = 0;
const fM = new Int32Array(L + 1);
for (let j = 0; j < k; j++) {
const len = clue[j];
for (let s = 0; s + len <= L; s++) {
if (!noE(s, s + len)) continue;
const left = j === 0 ? fwd[s] === 1 : s >= 1 && line[s - 1] !== F && fwd[j * W + s - 1] === 1;
if (!left) continue;
const e = s + len;
const right = j === k - 1 ? bwd[k * W2 + e] === 1 : e < L && line[e] !== F && bwd[(j + 1) * W2 + e + 1] === 1;
if (!right) continue;
fM[s]++;
fM[e]--;
}
}
let run = 0;
for (let c = 0; c < L; c++) {
run += fM[c];
const cF = run > 0;
let cE = false;
if (line[c] !== F) {
for (let j = 0; j <= k; j++) {
if (fwd[j * W + c] === 1 && bwd[j * W2 + c + 1] === 1) { cE = true; break; }
}
}
if (line[c] === U) {
if (!cF && !cE) return false;
if (cF && !cE) { out[c] = F; cH++; }
else if (!cF && cE) { out[c] = E; cH++; }
} else if (line[c] === F) {
if (!cF) return false;
} else {
if (!cE) return false;
}
}
return cH;
}
function pG(p, grid, work, budget, dirtyR, dirtyC) {
const H = p.height, W = p.width;
const dR = dirtyR ?? new Uint8Array(H).fill(1);
const dC = dirtyC ?? new Uint8Array(W).fill(1);
const rowBuf = new Int8Array(W);
const rowOut = new Int8Array(W);
const colBuf = new Int8Array(H);
const colOut = new Int8Array(H);
for (let more = true; more; ) {
more = false;
for (let y = 0; y < H; y++) {
if (!dR[y]) continue;
dR[y] = 0;
let uK = 0;
for (let x = 0; x < W; x++) { rowBuf[x] = grid[y * W + x]; if (rowBuf[x] === U) uK++; }
if (uK === 0) continue;
if (++work.count > budget) return 'stuck';
rowOut.set(rowBuf);
const r = sL(rowBuf, p.rows[y], rowOut);
if (r === false) return 'X';
for (let x = 0; x < W; x++) {
if (rowOut[x] !== rowBuf[x]) { grid[y * W + x] = rowOut[x]; dC[x] = 1; more = true; }
}
}
for (let x = 0; x < W; x++) {
if (!dC[x]) continue;
dC[x] = 0;
let uK = 0;
for (let y = 0; y < H; y++) { colBuf[y] = grid[y * W + x]; if (colBuf[y] === U) uK++; }
if (uK === 0) continue;
if (++work.count > budget) return 'stuck';
colOut.set(colBuf);
const r = sL(colBuf, p.cols[x], colOut);
if (r === false) return 'X';
for (let y = 0; y < H; y++) {
if (colOut[y] !== colBuf[y]) { grid[y * W + x] = colOut[y]; dR[y] = 1; more = true; }
}
}
}
for (let i = 0; i < grid.length; i++) if (grid[i] === U) return 'stuck';
return verify(p, grid) ? 'solved' : 'X';
}
function verify(p, grid) {
const W = p.width, H = p.height;
const clueOf = (cells) => {
const out = [];
let run = 0;
for (const c of cells) {
if (c === F) run++;
else if (run > 0) { out.push(run); run = 0; }
}
if (run > 0) out.push(run);
return out;
};
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
for (let y = 0; y < H; y++) if (!same(clueOf(grid.subarray(y * W, (y + 1) * W)), p.rows[y])) return false;
for (let x = 0; x < W; x++) {
const col = [];
for (let y = 0; y < H; y++) col.push(grid[y * W + x]);
if (!same(clueOf(col), p.cols[x])) return false;
}
return true;
}
function trial(p, grid, cell, value, work, budget) {
const g = grid.slice();
g[cell] = value;
const W = p.width, H = p.height;
const dR = new Uint8Array(H);
const dC = new Uint8Array(W);
dR[(cell / W) | 0] = 1;
dC[cell % W] = 1;
return { grid: g, status: pG(p, g, work, budget, dR, dC) };
}
function probe(p, grid, work, budget) {
let r = pG(p, grid, work, budget);
if (r !== 'stuck' || work.count > budget) return r;
for (let moved = true; moved; ) {
moved = false;
for (let cell = 0; cell < grid.length; cell++) {
if (grid[cell] !== U) continue;
const a = trial(p, grid, cell, F, work, budget);
if (a.status === 'solved') { grid.set(a.grid); return 'solved'; }
const b = trial(p, grid, cell, E, work, budget);
if (work.count > budget) return 'stuck';
if (b.status === 'solved' && a.status === 'X') { grid.set(b.grid); return 'solved'; }
if (a.status === 'X' && b.status === 'X') return 'X';
let cH = false;
if (a.status === 'X') { grid.set(b.grid); cH = true; }
else if (b.status === 'X') { grid.set(a.grid); cH = true; }
else {
for (let i = 0; i < grid.length; i++) {
if (grid[i] === U && a.grid[i] !== U && a.grid[i] === b.grid[i]) {
grid[i] = a.grid[i];
cH = true;
}
}
if (cH) {
r = pG(p, grid, work, budget);
if (r !== 'stuck') return r;
}
}
if (cH) moved = true;
}
}
return 'stuck';
}
function bH(p, grid) {
const W = p.width, H = p.height;
let best = -1, bC = Infinity;
for (let y = 0; y < H; y++) {
let n = 0, first = -1;
for (let x = 0; x < W; x++) if (grid[y * W + x] === U) { n++; if (first < 0) first = y * W + x; }
if (n > 0 && n < bC) { bC = n; best = first; }
}
for (let x = 0; x < W; x++) {
let n = 0, first = -1;
for (let y = 0; y < H; y++) if (grid[y * W + x] === U) { n++; if (first < 0) first = y * W + x; }
if (n > 0 && n < bC) { bC = n; best = first; }
}
return best;
}
function search(p, grid, work, budget) {
const st = probe(p, grid, work, budget);
if (st === 'solved') return true;
if (st === 'X' || work.count > budget) return false;
const cell = bH(p, grid);
if (cell < 0) return verify(p, grid);
for (const v of [F, E]) {
const g = grid.slice();
g[cell] = v;
if (search(p, g, work, budget)) { grid.set(g); return true; }
if (work.count > budget) return false;
}
return false;
}
function gT(p, grid) {
const out = [];
for (let y = 0; y < p.height; y++) {
let row = '';
for (let x = 0; x < p.width; x++) row += grid[y * p.width + x] === F ? '#' : '.';
out.push(row);
}
return out.join('\n') + '\n';
}
function bF(p) {
const side = Math.max(p.width, p.height);
if (side <= 30) return 20000;
if (side <= 50) return 100000;
return 40000;
}
function sP(p) {
const grid = new Int8Array(p.width * p.height);
const work = { count: 0 };
const ok = search(p, grid, work, bF(p));
return { grid, solved: ok, work: work.count };
}
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
const puzzle = rP(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
const { grid } = sP(puzzle);
mkdirSync(join(O, id), { recursive: true });
writeFileSync(join(O, id, 'solution.txt'), gT(puzzle, grid));
}
