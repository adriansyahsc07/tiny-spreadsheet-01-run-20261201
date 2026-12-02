import * as fs from 'node:fs';
const {MAKEFUN_INPUT_DIR: IN = '/input',MAKEFUN_OUTPUT_DIR: OUT = '/output'} = process.env;
const [DV,VA,RF,NM,NA,NU,CI] = '#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ');
const E = (e) => ({e}),iE = (v) => v !== null && typeof v === 'object';
let G;
const tn = (v) => {
if (v === null) return 0;if (typeof v === 'number') return v;if (typeof v === 'boolean') return v ? 1 : 0;if (typeof v !== 'string') return v;
const m = /^([+-]?)(\d+(?:\.\d+)?)(%?)$/.exec(v.trim());
return m ? (m[1] === '-' ? -1 : 1) * +m[2] / (m[3] ? 100 : 1) : E(VA); };
const tt = (v) => v === null ? '' : typeof v === 'string' ? v : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(Number(v.toPrecision(15)));
const tb = (v) => iE(v) || typeof v === 'boolean' ? v : typeof v === 'number' ? v !== 0 : v === null ? false : v === 'TRUE' ? true : v === 'FALSE' ? false : E(VA);
const ti = (v) => { v = tn(v); return iE(v) ? v : Math.trunc(v); };
const ad = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? '' : false;
const cs = (a,b) => {
if (a === null) a = ad(b);
if (b === null) b = ad(a);
const x = typeof a,y = typeof b;
if (x !== y) return (x === 'number' ? 0 : x === 'string' ? 1 : 2) - (y === 'number' ? 0 : y === 'string' ? 1 : 2);
if (x === 'string') { const u = a.toLowerCase(),w = b.toLowerCase(); return u < w ? -1 : u > w ? 1 : 0; }
return a - b; };
const cp = (o,l,r) => { const q = cs(l,r); return {'=': q === 0,'<>': q !== 0,'<': q < 0,'>': q > 0,'<=': q <= 0,'>=': q >= 0}[o]; };
const lk = (v,rc,ty,fc) => {
let f = -1,j = -1;
for (let r = rc[1]; r <= rc[3]; r++) for (let c = rc[0]; c <= (fc ? rc[0] : rc[2]); c++) {
j++;
const w = G(c,r);
if (w === null || iE(w) || typeof w !== typeof v) continue;
const q = cs(w,v);
if (ty === 0) { if (q === 0) return j; } else if (q > 0) return f; else f = j; }
return f; };
const co = (body) => body === 'TRUE' ? true : body === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(body) ? +body : body[0] === "'" ? body.slice(1) : body;
const parse = (s) => {
let i = 0;
const pc = (x) => { for (;;) { if (s[i] !== '%') return x; i++; const y = x; x = () => { const v = y(); if (iE(v)) return v; const n = tn(v); return iE(n) ? n : n / 100; }; } };
const prim = () => {
const ch = s[i];
if (ch === '+' || ch === '-') { i++; const x = prim(); return () => { const v = x(); if (iE(v) || ch === '+') return v; const n = tn(v); return iE(n) ? n : -n; }; }
if (ch === '(') { i++; const x = cmp(); i++; return x; }
if (ch === '"') { const m = /^"((?:[^"]|"")*)"/.exec(s.slice(i)); i += m[0].length; const v = m[1].replaceAll('""','"'); return () => v; }
if (ch >= '0' && ch <= '9') { const m = /^\d+(\.\d+)?/.exec(s.slice(i)); i += m[0].length; const v = +m[0]; return pc(() => v); }
const rm = /^\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?/.exec(s.slice(i));
if (rm) { i += rm[0].length; const a = [rm[1].charCodeAt(0) - 64,+rm[2]];
if (rm[3]) { const b = [rm[3].charCodeAt(0) - 64,+rm[4]]; const f = () => E(VA); f.g = [a[0],a[1],b[0],b[1]]; CL.push(f.g); return f; }
const f = () => G(a[0],a[1]); f.g = [a[0],a[1],a[0],a[1]]; return pc(f); }
const wm = /^[A-Za-z_][\w.]*/.exec(s.slice(i)); i += wm[0].length; const u = wm[0].toUpperCase();
if (s[i] === '(') { i++; const args = []; if (s[i] !== ')') { for (;;) { args.push(cmp()); if (s[i] !== ',') break; i++; } } i++; return () => evFn(u,args); }
return u === 'TRUE' ? () => true : u === 'FALSE' ? () => false : () => E(NM); };
const bin = (x,o,y) => () => {
const l = x();
if (iE(l)) return l;
const r = y();
if (iE(r)) return r;
if (o === '&') return tt(l) + tt(r);
if ('=<>'.includes(o[0])) return cp(o,l,r);
const a = tn(l);if (iE(a)) return a;const b = tn(r);if (iE(b)) return b;
if (o === '/' && b === 0) return E(DV);
if (o === '^' && a === 0 && b === 0) return E(NU);
if (o === '^' && a < 0 && b % 1) return E(NU);
return o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : o === '/' ? a / b : Math.pow(a,b); };
const lvl = (next,ops) => () => { let x = next(); for (;;) { const o = ops.find((q) => s.startsWith(q,i)); if (!o) return x; i += o.length; x = bin(x,o,next()); } };
const cmp = lvl(lvl(lvl(lvl(lvl(prim,['^']),['*','/']),['+','-']),['&']),['<>','<=','>=','=','<','>']);
return cmp(); };
const each = (a,cf,vf) => {
for (const g of a) {
const rc = g.g;
if (rc) { for (let r = rc[1]; r <= rc[3]; r++) for (let c = rc[0]; c <= rc[2]; c++) { const o = cf(G(c,r)); if (iE(o)) return o; } }
else { const o = vf(g()); if (iE(o)) return o; } }
return null; };
const evFn = (n,a) => {
const L = a.length;
if ('SUM AVERAGE MIN MAX COUNT'.includes(n)) {
let sum = 0,cnt = 0,lo = 1 / 0,hi = -1 / 0;
const eat = (v) => { sum += v; cnt++; if (v < lo) lo = v; if (v > hi) hi = v; };
const o = each(a,(v) => n === 'COUNT' ? (typeof v === 'number' ? cnt++ : null) : iE(v) ? v : typeof v === 'number' ? eat(v) : null,(v) => { if (n === 'COUNT') return !iE(v) && (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && !iE(tn(v)))) ? (cnt++,null) : null; if (iE(v)) return v; v = tn(v); return iE(v) ? v : eat(v); });
if (o) return o;if (n === 'COUNT') return cnt;if (n === 'SUM') return sum;if (n === 'AVERAGE') return cnt ? sum / cnt : E(DV);
return cnt ? (n === 'MIN' ? lo : hi) : 0; }
if (n === 'IF') { const b = tb(a[0]()); return iE(b) ? b : b ? a[1]() : L === 3 ? a[2]() : false; }
if (n === 'CONCAT') { let out = ''; const f = (v) => iE(v) ? v : (out += tt(v),null); return each(a,f,f) || out; }
if ('LEFT RIGHT LEN'.includes(n)) {
let t = a[0]();
if (iE(t)) return t;
t = tt(t);
if (n === 'LEN') return t.length;
let cnt = 1;
if (L === 2) cnt = ti(a[1]());
return n === 'LEFT' ? t.slice(0,cnt) : cnt ? t.slice(-cnt) : ''; }
if (n === 'VLOOKUP') {
const v = a[0](),rc = a[1].g;
if (!rc) return E(VA);
const col = ti(a[2]());const ap = L === 4 ? tb(a[3]()) : true;
if (col > rc[2] - rc[0] + 1) return E(RF);
const pos = lk(v,rc,ap ? 1 : 0,1);return pos < 0 ? E(NA) : G(rc[0] + col - 1,rc[1] + pos); }
if (n === 'INDEX') {
const rc = a[0].g;
if (!rc) return E(VA);
const x = ti(a[1]());if (iE(x)) return x;const y = L === 3 ? ti(a[2]()) : 1;if (iE(y)) return y;
return x < 1 || y < 1 ? E(VA) : x > rc[3] - rc[1] + 1 || y > rc[2] - rc[0] + 1 ? E(RF) : G(rc[0] + y - 1,rc[1] + x - 1); }
if (n === 'MATCH') {
const v = a[0](),rc = a[1].g;
if (!rc) return E(VA);
const t = L === 3 ? ti(a[2]()) : 1;const pos = lk(v,rc,t,0);return pos < 0 ? E(NA) : pos + 1; }
if (n === 'DATE') {
const p = a.map((g) => ti(g()));const s = Date.UTC(p[0],p[1] - 1,p[2]) / 86400000 + 25569;return s < 61 || s > 2958465 ? E(NU) : s; }
if ('YEAR MONTH DAY'.includes(n)) {
const w = a[0](),v = iE(w) ? w : tn(w);
const d = new Date((v - 25569) * 86400000);
return n === 'YEAR' ? d.getUTCFullYear() : n === 'MONTH' ? d.getUTCMonth() + 1 : d.getUTCDate(); }
return E(NM); };
const fv = (v) => v === null ? '0' : typeof v === 'number' ? String(v) : typeof v === 'string' ? JSON.stringify(v) : typeof v === 'object' ? v.e : v ? 'TRUE' : 'FALSE';
let CL;const ew = (text) => {
const cells = new Map(),forms = [];
for (const line of text.trimEnd().split('\n')) {
const [ref,body] = line.split('\t'),c = ref.charCodeAt(0) - 64,r = +ref.slice(1);
if (body[0] === '=') { CL = []; const th = parse(body.slice(1)); cells.set(r * 32 + c,CL.some((q) => c >= q[0] && c <= q[2] && r >= q[1] && r <= q[3]) ? {v: E(CI)} : {th}); forms.push([ref,c,r]); }
else cells.set(r * 32 + c,{v: co(body)}); }
const stack = [];
G = (c,r) => {
const cell = cells.get(r * 32 + c);
if (!cell || 'v' in cell || !cell.th) return cell ? cell.v : null;
if (cell.busy) { for (const x of stack) x.v = E(CI); return E(CI); }
cell.busy = 1; stack.push(cell);
const v = cell.th();
stack.pop(); cell.busy = 0;cell.v ??= v;return cell.v; };
return forms.map(([ref,c,r]) => `${ref}\t${fv(G(c,r))}\n`).join(''); };
for (const id of fs.readdirSync(IN)) { fs.mkdirSync(`${OUT}/${id}`,{recursive: true}); fs.writeFileSync(`${OUT}/${id}/values.txt`,ew(fs.readFileSync(`${IN}/${id}/workbook.txt`,'utf8'))); }
