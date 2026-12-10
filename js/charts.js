/* Hero + 7 grafik interaktif (SVG, digambar ulang saat ukuran berubah) */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const f = (x, d = 2) => isFinite(x) ? (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',') : '–';
const lg = Math.log10, D = Math.PI / 180, GW = 9.81;
const num = id => parseFloat(String($(id).value).replace(',', '.')) || 0;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ink = () => getComputedStyle(document.body).color;
const mute = () => css('--mute') || '#7a5a44';
const line = () => getComputedStyle(document.querySelector('.card') || document.body).borderColor || '#ddd';
const sc = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
function fig(el, draw){
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.appendChild(svg);
  const run = () => {const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = draw(W, H);};
  const ro = new ResizeObserver(run); ro.observe(el);
  return run;
}
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" fill="${o.c || ink()}" text-anchor="${o.a || 'start'}" font-weight="${o.w || 600}"${o.extra || ''}>${s}</text>`;
const L = (x1, y1, x2, y2, c, w = 1, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const P = (pts, c, w = 2.5, dash = '', fill = 'none') => `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}" stroke="${c}" stroke-width="${w}" fill="${fill}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round"/>`;
function ticks(a, b, n){const st = Math.pow(10, Math.floor(lg((b - a) / n))), m = [1, 2, 2.5, 5, 10].find(m => (b - a) / (st * m) <= n) * st; const r = []; for (let v = Math.ceil(a / m) * m; v <= b + 1e-9; v += m) r.push(+v.toFixed(10)); return r;}
function axes(x, y, X0, X1, Y0, Y1, W, H, o = {}){
  let s = '';
  const gc = 'rgba(128,100,80,.18)';
  const nx = W < 520 ? 4 : 7, ny = 5;
  ticks(Math.min(X0, X1), Math.max(X0, X1), nx).forEach(v => {s += L(x(v), y(Y0), x(v), y(Y1), gc) + T(x(v), y(o.xTop ? Y1 : Y0) + (o.xTop ? -6 : 15), o.fx ? o.fx(v) : f(v, v % 1 ? 2 : 0), {a:'middle', fs:11, c:mute()});});
  ticks(Math.min(Y0, Y1), Math.max(Y0, Y1), ny).forEach(v => {s += L(x(X0), y(v), x(X1), y(v), gc) + T(x(X0) - 6, y(v) + 4, o.fy ? o.fy(v) : f(v, v % 1 ? 2 : 0), {a:'end', fs:11, c:mute()});});
  s += L(x(X0), y(Y0), x(X1), y(Y0), mute(), 1.2) + L(x(X0), y(Y0), x(X0), y(Y1), mute(), 1.2);
  if (o.xl) s += T((x(X0) + x(X1)) / 2, o.xTop ? y(Y1) - 22 : y(Y0) + 32, o.xl, {a:'middle', fs:12, w:800});
  if (o.yl) s += T(14, (y(Y0) + y(Y1)) / 2, o.yl, {a:'middle', fs:12, w:800, extra:` transform="rotate(-90 14 ${(y(Y0) + y(Y1)) / 2})"`});
  return s;
}
const outs = (id, arr) => {$(id).innerHTML = arr.map(([k, v, u]) => `<div><small>${k}</small><b>${v}</b>${u ? `<small>${u}</small>` : ''}</div>`).join('');};

/* ================= HERO ================= */
{
  const el = $('#herofig');
  if (el){
    const st = document.createElement('style');
    st.textContent = '@keyframes wt{0%,100%{transform:translateY(0)}50%{transform:translateY(-46px)}}.wtg{animation:wt 7s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.wtg{animation:none}}';
    document.head.appendChild(st);
    fig(el, (W, H) => {
      const g0 = H * .34, layers = [['Pasir', '#f6c453', .2], ['Lanau', '#e88a3a', .2], ['Lempung', '#b5543a', .34], ['Batuan', '#5a3a2a', .26]];
      let s = `<defs><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#0002"/><circle cx="7" cy="7" r="1" fill="#fff3"/></pattern><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1f8fe0" stop-opacity=".55"/><stop offset="1" stop-color="#0b4f99" stop-opacity=".35"/></linearGradient></defs>`;
      s += `<circle cx="${W * .86}" cy="${H * .1}" r="${Math.min(W, H) * .07}" fill="#ffd23f"/>`;
      let y = g0;
      const top = H - g0;
      layers.forEach(([n, c, p], i) => {const h = top * p; s += `<rect x="0" y="${y}" width="${W}" height="${h + 1}" fill="${c}"/><rect x="0" y="${y}" width="${W}" height="${h + 1}" fill="url(#dots)"/>`;
        s += `<rect x="${W - 92}" y="${y + h / 2 - 12}" width="84" height="24" rx="12" fill="#fff" opacity=".88"/>` + T(W - 50, y + h / 2 + 5, n, {a:'middle', fs:13, w:800, c:'#3a2410'}); y += h;});
      s += `<rect x="0" y="${g0 - 8}" width="${W}" height="10" fill="#3aa35b"/>`;
      const mat = g0 + top * .3;
      s += `<g class="wtg"><rect x="0" y="${mat}" width="${W - 100}" height="${H - mat}" fill="url(#wg)"/>`;
      let wave = `M0 ${mat}`; for (let x = 0; x <= W - 100; x += 20) wave += ` Q${x + 5} ${mat - 4} ${x + 10} ${mat} T${x + 20} ${mat}`;
      s += `<path d="${wave}" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M${W * .06} ${mat - 16}l9 13l9 -13z" fill="#fff"/>` + T(W * .06 + 24, mat - 4, 'MAT', {fs:14, w:800, c:'#fff'}) + '</g>';
      // building + piles
      const bx = W * .3, bw = Math.min(W * .26, 170), bh = g0 * .72;
      s += `<rect x="${bx}" y="${g0 - bh}" width="${bw}" height="${bh}" rx="6" fill="#fff" stroke="#2b1a10" stroke-width="2.5"/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += `<rect x="${bx + 12 + c * (bw - 24) / 4}" y="${g0 - bh + 12 + r * (bh - 20) / 4}" width="${(bw - 24) / 4 - 8}" height="${(bh - 20) / 4 - 8}" rx="3" fill="#8fd6ff" stroke="#2b1a10" stroke-width="1.5"/>`;
      const pileB = g0 + top * .68;
      [0.12, 0.5, 0.88].forEach(p => {s += `<rect x="${bx + bw * p - 5}" y="${g0}" width="10" height="${pileB - g0}" fill="#9aa4ad" stroke="#2b1a10" stroke-width="1.5"/>`;});
      // point A + arrows
      const ax = W * .7, ay = g0 + top * .6;
      s += `<circle cx="${ax}" cy="${ay}" r="9" fill="#ff4d7d" stroke="#fff" stroke-width="3"/>` + T(ax - 16, ay + 5, "A: σ' = σ − u", {a:'end', fs:14, w:800, c:'#fff'});
      s += `<path d="M${ax} ${ay - 46}v28" stroke="#fff" stroke-width="3" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#fff"/></marker></defs>`;
      // sondir rig
      const sx = W * .1;
      s += `<path d="M${sx - 14} ${g0}l14 -50l14 50" stroke="#2b1a10" stroke-width="3" fill="none"/><rect x="${sx - 2}" y="${g0}" width="4" height="${top * .42}" fill="#2b1a10"/><path d="M${sx - 6} ${g0 + top * .42}l6 12l6 -12z" fill="#2b1a10"/>` + T(sx + 12, g0 + top * .42 + 8, 'sondir', {fs:12, w:800, c:'#fff'});
      return s;
    });
  }
}

/* ================= 1. Profil tegangan ================= */
const ST = {layers:[['Pasir atas', 3, 17, 19, '#f6c453'], ['Pasir bawah', 2, 17.5, 19, '#e8b04a'], ['Lempung', 6, 18, 18.5, '#b5543a']], mat:3, cap:0, za:11};
const SP = {'1A':[3, 0], '1B':[0, 0], '1C':[5, 0], '1D':[3, 1]};
function stressCalc(z){
  const {layers, mat, cap} = ST; const capTop = Math.max(0, mat - cap);
  let top = 0, sig = 0;
  for (const [, h, g, gs] of layers){
    const bot = top + h, zz = Math.min(z, bot);
    if (zz > top){const dry = Math.max(0, Math.min(zz, capTop) - top), wet = (zz - top) - dry; sig += dry * g + wet * gs;}
    top = bot; if (z <= bot) break;
  }
  const u = z >= mat ? GW * (z - mat) : z >= capTop && cap > 0 ? -GW * (mat - z) : 0;
  return [sig, u, sig - u];
}
const stressDraw = fig($('#fig-stress'), (W, H) => {
  const tot = ST.layers.reduce((a, l) => a + l[1], 0), padT = 36, padB = 20, colW = Math.max(90, W * .26);
  const y = sc(0, tot, padT, H - padB);
  let s = '';
  let z0 = 0;
  ST.layers.forEach(([n, h, g, gs, c]) => {s += `<rect x="10" y="${y(z0)}" width="${colW - 20}" height="${y(z0 + h) - y(z0)}" fill="${c}" stroke="#0003"/>` + T(colW / 2, (y(z0) + y(z0 + h)) / 2 + 4, n, {a:'middle', fs:12, w:800, c:'#2b1a10'}); z0 += h;});
  if (ST.cap > 0) s += `<rect x="10" y="${y(Math.max(0, ST.mat - ST.cap))}" width="${colW - 20}" height="${y(ST.mat) - y(Math.max(0, ST.mat - ST.cap))}" fill="#1f8fe0" opacity=".22"/>`;
  s += `<rect x="10" y="${y(ST.mat)}" width="${colW - 20}" height="${y(tot) - y(ST.mat)}" fill="#1f8fe0" opacity=".28"/>`;
  s += L(4, y(ST.mat), colW - 4, y(ST.mat), '#0b6fbf', 2.5) + `<path d="M${colW - 30} ${y(ST.mat) - 13}l7 10l7 -10z" fill="#0b6fbf"/>` + T(14, y(ST.mat) - 4, 'MAT', {fs:11, w:800, c:'#0b6fbf'});
  s += `<circle cx="${colW / 2}" cy="${y(ST.za)}" r="6" fill="#ff4d7d" stroke="#fff" stroke-width="2"/>` + T(colW / 2 + 10, y(ST.za) - 6, 'A', {fs:13, w:800});
  // chart
  const bps = new Set([0, tot, ST.mat, Math.max(0, ST.mat - ST.cap), ST.za]); let acc = 0; ST.layers.forEach(l => {acc += l[1]; bps.add(acc);});
  const zs = [...bps].filter(z => z >= 0 && z <= tot).sort((a, b) => a - b);
  const pts = zs.map(z => [z, ...stressCalc(z)]);
  const xmax = Math.max(...pts.map(p => p[1])) * 1.08 || 10, xmin = Math.min(0, ...pts.map(p => p[2])) * 1.1;
  const x = sc(xmin, xmax, colW + 40, W - 16);
  s += axes(x, y, xmin, xmax, tot, 0, W - colW, H, {xTop:true, xl:'tegangan (kPa)', fy:v => f(v, 0) + ' m'});
  const seg = (k, c, lab, dash) => P(pts.map(p => [x(p[k]), y(p[0])]), c, 3, dash) + T(x(pts[pts.length - 1][k]) + (k === 1 ? -4 : 4), H - padB - 6, lab, {a:k === 1 ? 'end' : 'start', fs:12, w:800, c});
  s += seg(1, '#5a3a2a', 'σ', '') + seg(2, '#1f8fe0', 'u', '6 4') + seg(3, '#ff4d7d', "σ'", '');
  s += L(x(xmin), y(ST.za), x(xmax), y(ST.za), '#ff4d7d', 1, '3 3');
  return s;
});
function stressUI(){
  $('#s-layers tbody').innerHTML = ST.layers.map((l, i) => `<tr><td>${l[0]}</td><td><input type="number" step="0.5" data-li="${i}" data-k="1" value="${l[1]}"></td><td><input type="number" step="0.5" data-li="${i}" data-k="2" value="${l[2]}"></td><td><input type="number" step="0.5" data-li="${i}" data-k="3" value="${l[3]}"></td></tr>`).join('');
  syncStress();
}
function syncStress(){
  const tot = ST.layers.reduce((a, l) => a + l[1], 0);
  $('#s-mat').max = tot; $('#s-mat').value = ST.mat; $('#s-cap').value = ST.cap; $('#s-za').value = ST.za;
  $('#s-matv').textContent = f(ST.mat, 1); $('#s-capv').textContent = f(ST.cap, 1);
  ST.za = Math.min(ST.za, tot);
  const [sg, u, se] = stressCalc(ST.za);
  outs('#out-stress', [['σ di A', f(sg), 'kPa'], ['u di A', f(u), 'kPa'], ["σ' di A", f(se), 'kPa'], ['Kedalaman A', f(ST.za, 1), 'm']]);
  stressDraw();
}
$('#s-layers').addEventListener('input', e => {const t = e.target; if (!t.dataset.li) return; ST.layers[+t.dataset.li][+t.dataset.k] = parseFloat(t.value) || 0; syncStress();});
$('#s-mat').oninput = e => {ST.mat = +e.target.value; syncStress();};
$('#s-cap').oninput = e => {ST.cap = +e.target.value; syncStress();};
$('#s-za').oninput = e => {ST.za = parseFloat(e.target.value) || 0; syncStress();};
$$('[data-sp]').forEach(b => b.onclick = () => {const [m, c] = SP[b.dataset.sp]; ST.layers = [['Pasir atas', 3, 17, 19, '#f6c453'], ['Pasir bawah', 2, 17.5, 19, '#e8b04a'], ['Lempung', 6, 18, 18.5, '#b5543a']]; ST.mat = m; ST.cap = c; ST.za = 11; $$('[data-sp]').forEach(x => x.classList.toggle('ghost', x !== b)); stressUI();});
stressUI();

/* ================= 2. Mohr ================= */
const MP = {cd:[[50, 135, 0], [100, 235, 0], [150, 335, 0]], cu:[[100, 106, 40], [200, 204, 85], [300, 301, 130]], uu:[[70, 96, 0], [140, 96, 0], [210, 96, 0]]};
let MS = MP.cd.map(r => [...r]);
function fitPQ(ps){ // ps = [[p,q]] -> {phi,c}
  const n = ps.length, mx = ps.reduce((a, p) => a + p[0], 0) / n, my = ps.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0, sxx = 0; ps.forEach(([p, q]) => {sxy += (p - mx) * (q - my); sxx += (p - mx) ** 2;});
  const ta = sxx ? sxy / sxx : 0, a = my - ta * mx;
  if (ta >= 1 || ta < 0) return {phi:NaN, c:NaN, ta, a};
  const phi = Math.asin(ta) / D; return {phi, c:a / Math.cos(phi * D), ta, a};
}
const mohrDraw = fig($('#fig-mohr'), (W, H) => {
  const eff = $('#m-eff').checked, tot = MS.map(([s3, d]) => [s3, s3 + d]), ef = MS.map(([s3, d, u]) => [s3 - u, s3 + d - u]);
  const all = eff ? tot.concat(ef) : tot;
  const xmin = Math.min(0, ...all.map(c => c[0])), xmax = Math.max(...all.map(c => c[1])) * 1.06;
  const ymax = Math.max(...all.map(c => (c[1] - c[0]) / 2)) * 1.35;
  const padL = 46, padB = 38, padT = 12, k = Math.min((W - padL - 14) / (xmax - xmin), (H - padB - padT) / ymax);
  const x = v => padL + (v - xmin) * k, y = v => H - padB - v * k;
  const Y1 = (H - padB - padT) / k;
  let s = axes(x, y, xmin, xmin + (W - padL - 14) / k, 0, Y1, W, H, {xl:'σ (kPa)', yl:'τ (kPa)'});
  const circ = (cs, col, dash) => cs.map(([a, b]) => {const C = (a + b) / 2, R = (b - a) / 2; return `<path d="M${x(a)} ${y(0)} A${R * k} ${R * k} 0 0 1 ${x(b)} ${y(0)}" fill="${col}22" stroke="${col}" stroke-width="2.5"${dash ? ` stroke-dasharray="${dash}"` : ''}/><circle cx="${x(C)}" cy="${y(0)}" r="3" fill="${col}"/>`;}).join('');
  const env = (cs, col, dash) => {const r = fitPQ(cs.map(([a, b]) => [(a + b) / 2, (b - a) / 2])); if (!isFinite(r.phi)) return ''; const tp = Math.tan(r.phi * D), xe = xmin + (W - padL - 14) / k;
    const x0 = Math.max(xmin, tp > 0 ? -r.c / tp : xmin);
    let o = P([[x(x0), y(r.c + x0 * tp)], [x(xe), y(r.c + xe * tp)]], col, 2, dash);
    cs.forEach(([a, b]) => {const C = (a + b) / 2, R = (b - a) / 2, sf = C - R * Math.sin(r.phi * D), tf = R * Math.cos(r.phi * D); o += `<path d="M${x(sf)} ${y(tf) - 8}l2.4 5.6 6 .4 -4.6 4 1.4 6 -5.2 -3.2 -5.2 3.2 1.4 -6 -4.6 -4 6 -.4z" fill="${col}"/>`;});
    return o;};
  s += `<clipPath id="mc"><rect x="${padL}" y="${padT}" width="${W - padL - 14}" height="${H - padB - padT}"/></clipPath><g clip-path="url(#mc)">`;
  s += circ(tot, '#d81b60') + env(tot, '#d81b60');
  if (eff) s += circ(ef, '#1f8fe0', '6 4') + env(ef, '#1f8fe0', '6 4');
  s += '</g>';
  s += T(W - 12, 18, eff ? 'merah = total · biru = efektif' : 'merah = total', {a:'end', fs:12, w:800});
  return s;
});
function mohrUI(){
  $('#m-tab tbody').innerHTML = MS.map((r, i) => `<tr><td>${i + 1}</td>${r.map((v, k) => `<td><input type="number" data-r="${i}" data-k="${k}" value="${v}"></td>`).join('')}</tr>`).join('');
  mohrSync();
}
function mohrSync(){
  const tot = MS.map(([s3, d]) => [s3, s3 + d]), rt = fitPQ(tot.map(([a, b]) => [(a + b) / 2, (b - a) / 2]));
  const ef = MS.map(([s3, d, u]) => [s3 - u, s3 + d - u]), re = fitPQ(ef.map(([a, b]) => [(a + b) / 2, (b - a) / 2]));
  const o = MS.map(([s3, d], i) => [`Sampel ${i + 1}: σ1`, f(s3 + d, 1), `C ${f(s3 + d / 2, 1)} · R ${f(d / 2, 1)}`]);
  o.push(['φ total', f(rt.phi, 1) + '°', 'sin φ = tan α'], ['c total', f(rt.c, 2), 'kPa'], ['Bidang runtuh', f(45 + rt.phi / 2, 1) + '°', '45° + φ/2']);
  if ($('#m-eff').checked) o.push(["φ' efektif", f(re.phi, 1) + '°', ''], ["c' efektif", f(re.c, 2), 'kPa']);
  outs('#out-mohr', o); mohrDraw();
}
$('#m-tab').addEventListener('input', e => {const t = e.target; if (t.dataset.r == null) return; MS[+t.dataset.r][+t.dataset.k] = parseFloat(t.value) || 0; mohrSync();});
$('#m-eff').onchange = mohrSync;
$$('[data-mp]').forEach(b => b.onclick = () => {MS = MP[b.dataset.mp].map(r => [...r]); $('#m-eff').checked = b.dataset.mp === 'cu'; $$('[data-mp]').forEach(x => x.classList.toggle('ghost', x !== b)); mohrUI();});
mohrUI();

/* ================= 3. Proktor ================= */
let PR = {V:943, Gs:2.65, rows:[[1720, 8], [1850, 10], [1960, 12], [1990, 14], [1950, 16]]};
function polyfit(xs, ys, deg){
  const n = deg + 1, A = Array.from({length:n}, () => Array(n + 1).fill(0));
  xs.forEach((x, k) => {for (let i = 0; i < n; i++){for (let j = 0; j < n; j++) A[i][j] += x ** (i + j); A[i][n] += ys[k] * x ** i;}});
  for (let i = 0; i < n; i++){let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]];
    for (let r = 0; r < n; r++) if (r !== i){const q = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= q * A[i][c];}}
  const co = A.map((r, i) => r[n] / r[i]); return x => co.reduce((a, c, i) => a + c * x ** i, 0);
}
let procRes = null;
const procDraw = fig($('#fig-proc'), (W, H) => {
  const pts = PR.rows.filter(r => r[0] > 0).map(([Wt, w]) => [w, Wt / PR.V / (1 + w / 100)]);
  if (pts.length < 3) return T(20, 30, 'Isi minimal 3 baris data');
  const wmin = Math.min(...pts.map(p => p[0])) - 2, wmax = Math.max(...pts.map(p => p[0])) + 3;
  const zav = (w, S = 1) => PR.Gs / (1 + w / 100 * PR.Gs / S);
  const ymin = Math.min(...pts.map(p => p[1])) - .06, ymax = Math.max(zav(wmin) > 2.4 ? 0 : 0, Math.max(...pts.map(p => p[1])) + .12);
  const x = sc(wmin, wmax, 56, W - 16), y = sc(ymin, ymax, H - 44, 14);
  let s = axes(x, y, wmin, wmax, ymin, ymax, W, H, {xl:'kadar air w (%)', yl:'ρd (g/cm³)', fy:v => f(v, 2)});
  s += `<clipPath id="pc"><rect x="56" y="14" width="${W - 72}" height="${H - 58}"/></clipPath><g clip-path="url(#pc)">`;
  [[1, '#1f8fe0', 'ZAV S=100%'], [.9, '#7cc0ff', 'S=90%'], [.8, '#b6dcff', 'S=80%']].forEach(([S, c, lab]) => {const ps = []; for (let w = wmin; w <= wmax; w += .25) ps.push([x(w), y(zav(w, S))]); s += P(ps, c, 2, '6 4');
    const wl = wmax - 1.5; s += T(x(wl), y(zav(wl, S)) - 6, lab, {a:'end', fs:11, w:800, c});});
  const fit = polyfit(pts.map(p => p[0]), pts.map(p => p[1]), pts.length >= 5 ? 3 : 2);
  const a = Math.min(...pts.map(p => p[0])), b = Math.max(...pts.map(p => p[0]));
  const cv = []; let best = [a, fit(a)]; for (let w = a; w <= b + 1e-9; w += (b - a) / 200){const v = fit(w); cv.push([x(w), y(v)]); if (v > best[1]) best = [w, v];}
  procRes = best;
  s += P(cv, '#e0a000', 3.5) + '</g>';
  pts.forEach(p => {s += `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="5.5" fill="#fff" stroke="#c8552b" stroke-width="3"/>`;});
  s += L(x(best[0]), y(best[1]), x(best[0]), y(ymin), '#c8552b', 1.5, '4 3') + L(x(wmin), y(best[1]), x(best[0]), y(best[1]), '#c8552b', 1.5, '4 3');
  s += `<circle cx="${x(best[0])}" cy="${y(best[1])}" r="7" fill="#ff4d7d"/>` + T(x(best[0]) + 10, y(best[1]) - 10, `puncak (${f(best[0], 1)}% ; ${f(best[1], 3)})`, {fs:12, w:800});
  return s;
});
function procUI(){
  $('#p-v').value = PR.V; $('#p-gs').value = PR.Gs;
  $('#p-tab tbody').innerHTML = PR.rows.map((r, i) => `<tr><td>${i + 1}</td><td><input type="number" data-r="${i}" data-k="0" value="${r[0]}"></td><td><input type="number" step="0.1" data-r="${i}" data-k="1" value="${r[1]}"></td><td class="n" id="pd${i}"></td></tr>`).join('');
  procSync();
}
function procSync(){
  PR.rows.forEach((r, i) => {const c = document.getElementById('pd' + i); if (c) c.textContent = f(r[0] / PR.V / (1 + r[1] / 100), 3);});
  procDraw();
  if (procRes){const [w, rd] = procRes, e = PR.Gs / rd - 1; outs('#out-proc', [['w optimum', f(w, 1) + '%', 'dari kurva halus'], ['ρd maks', f(rd, 3), 'g/cm³'], ['γd maks', f(rd * GW, 2), 'kN/m³'], ['e di puncak', f(e, 3), ''], ['S di puncak', f(w / 100 * PR.Gs / e * 100, 1) + '%', 'S = wGs/e']]);}
}
$('#p-tab').addEventListener('input', e => {const t = e.target; if (t.dataset.r == null) return; PR.rows[+t.dataset.r][+t.dataset.k] = parseFloat(t.value) || 0; procSync();});
$('#p-v').oninput = () => {PR.V = num('#p-v') || 1; procSync();};
$('#p-gs').oninput = () => {PR.Gs = num('#p-gs') || 2.65; procSync();};
$$('[data-pp]').forEach(b => b.onclick = () => {const k = b.dataset.pp;
  if (k === 'p3') PR = {V:943, Gs:2.65, rows:[[1720, 8], [1850, 10], [1960, 12], [1990, 14], [1950, 16]]};
  if (k === 'add'){const l = PR.rows[PR.rows.length - 1] || [1800, 10]; PR.rows.push([l[0] - 40, l[1] + 2]);}
  if (k === 'del' && PR.rows.length > 3) PR.rows.pop();
  procUI();});
procUI();

/* ================= 4. Konsolidasi ================= */
const CP = {k1:{h:6, e0:.95, cc:.35, cr:.06, p0:80, dp:60, pc:80, cv:1.23, dr:2}, k2:{h:6, e0:.95, cc:.35, cr:.06, p0:80, dp:60, pc:110, cv:1.23, dr:2}, d147:{h:8, e0:1.02, cc:.27, cr:.05, p0:110, dp:75, pc:110, cv:6.24, dr:2}};
const Uavg = Tv => {if (Tv <= 0) return 0; let u = 1; for (let m = 0; m < 60; m++){const M = Math.PI * (2 * m + 1) / 2; u -= 2 / (M * M) * Math.exp(-M * M * Tv);} return Math.max(0, Math.min(1, u));};
const cons = () => {const h = num('#c-h'), e0 = num('#c-e0'), cc = num('#c-cc'), cr = num('#c-cr'), p0 = num('#c-p0') || 1, dp = num('#c-dp'), pc = Math.max(num('#c-pc'), p0), cv = num('#c-cv') || .01, dr = +$('#c-dr').value;
  const p1 = p0 + dp, k = h / (1 + e0);
  const Sf = p1 <= pc ? cr * k * lg(p1 / p0) : cr * k * lg(pc / p0) + cc * k * lg(p1 / pc);
  const Hd = dr === 2 ? h / 2 : h; return {h, e0, cc, cr, p0, dp, pc, cv, dr, p1, Sf, Hd};};
const eAt = (c, p) => p <= c.pc ? c.e0 - c.cr * lg(p / c.p0) : c.e0 - c.cr * lg(c.pc / c.p0) - c.cc * lg(p / c.pc);
const elogDraw = fig($('#fig-elog'), (W, H) => {
  const c = cons(), pa = c.p0 / 4, pb = c.p1 * 4, ea = eAt(c, pa), eb = eAt(c, pb);
  const x = v => sc(lg(pa), lg(pb), 50, W - 12)(lg(v)), y = sc(eb - .02, ea + .02, H - 40, 12);
  let s = axes(v => sc(lg(pa), lg(pb), 50, W - 12)(v), y, lg(pa), lg(pb), eb - .02, ea + .02, W, H, {xl:"p' (kPa, skala log)", yl:'e', fx:v => f(10 ** v, 0), fy:v => f(v, 2)});
  const ps = []; for (let i = 0; i <= 120; i++){const p = pa * (pb / pa) ** (i / 120); ps.push([x(p), y(eAt(c, p))]);}
  s += P(ps, '#8e3a1f', 3);
  const seg = []; for (let i = 0; i <= 40; i++){const p = c.p0 * (c.p1 / c.p0) ** (i / 40); seg.push([x(p), y(eAt(c, p))]);}
  s += P(seg, '#ff4d7d', 6);
  [[c.p0, "p'0"], [c.pc, "p'c"], [c.p1, "p'1"]].forEach(([p, n], i) => {if (i === 1 && c.pc <= c.p0) return; s += L(x(p), y(eAt(c, p)), x(p), H - 40, '#0005', 1, '3 3') + `<circle cx="${x(p)}" cy="${y(eAt(c, p))}" r="5" fill="#fff" stroke="#8e3a1f" stroke-width="2.5"/>` + T(x(p) + 6, y(eAt(c, p)) - 8, n, {fs:12, w:800});});
  return s;
});
const stDraw = fig($('#fig-st'), (W, H) => {
  const c = cons(), t90 = .848 * c.Hd ** 2 / c.cv, tA = t90 / 300, tB = t90 * 8, tNow = 10 ** +$('#c-t').value * t90;
  const x = v => sc(lg(tA), lg(tB), 52, W - 12)(lg(v)), y = sc(0, Math.max(c.Sf, 1e-4) * 1000 * 1.1, 14, H - 40);
  let s = axes(v => sc(lg(tA), lg(tB), 52, W - 12)(v), y, lg(tA), lg(tB), Math.max(c.Sf, 1e-4) * 1100, 0, W, H, {xl:'waktu (tahun, log)', yl:'penurunan (mm)', fx:v => {const t = 10 ** v; return t < 1 ? f(t, 2) : f(t, t < 10 ? 1 : 0);}, fy:v => f(v, 0)});
  const ps = []; for (let i = 0; i <= 160; i++){const t = tA * (tB / tA) ** (i / 160); ps.push([x(t), y(Uavg(c.cv * t / c.Hd ** 2) * c.Sf * 1000)]);}
  s += P(ps, '#6d4c41', 3.5);
  const Un = Uavg(c.cv * tNow / c.Hd ** 2);
  s += L(x(tNow), 14, x(tNow), H - 40, '#ff4d7d', 1.5, '4 3') + `<circle cx="${x(tNow)}" cy="${y(Un * c.Sf * 1000)}" r="7" fill="#ff4d7d"/>` + T(Math.min(x(tNow) + 10, W - 120), y(Un * c.Sf * 1000) + 22, `U = ${f(Un * 100, 1)}%`, {fs:13, w:800});
  return s;
});
function consSync(){
  const c = cons(), t90 = .848 * c.Hd ** 2 / c.cv, tNow = 10 ** +$('#c-t').value * t90, Tv = c.cv * tNow / c.Hd ** 2, U = Uavg(Tv);
  $('#c-tv').textContent = tNow < 1 ? f(tNow, 3) : f(tNow, 2);
  outs('#out-cons', [['OCR', f(c.pc / c.p0, 2), c.pc > c.p0 ? 'OC' : 'NC'], ["p'1", f(c.p1, 1), 'kPa'], ['S akhir', f(c.Sf * 1000, 1), 'mm'], ['Hdr', f(c.Hd, 2), 'm'], ['t50', f(.197 * c.Hd ** 2 / c.cv, 2), 'tahun'], ['t90', f(t90, 2), 'tahun'], ['Tv saat t', f(Tv, 3), ''], ['S(t)', f(U * c.Sf * 1000, 1), 'mm']]);
  elogDraw(); stDraw();
}
function consSet(p){$('#c-h').value = p.h; $('#c-e0').value = p.e0; $('#c-cc').value = p.cc; $('#c-cr').value = p.cr; $('#c-p0').value = p.p0; $('#c-dp').value = p.dp; $('#c-pc').value = p.pc; $('#c-cv').value = p.cv; $('#c-dr').value = p.dr; $('#c-t').value = 0; consSync();}
['#c-h', '#c-e0', '#c-cc', '#c-cr', '#c-p0', '#c-dp', '#c-pc', '#c-cv', '#c-dr', '#c-t'].forEach(id => $(id).addEventListener('input', consSync));
$$('[data-cp]').forEach(b => b.onclick = () => {consSet(CP[b.dataset.cp]); $$('[data-cp]').forEach(x => x.classList.toggle('ghost', x !== b));});
consSet(CP.k1);

/* ================= 5. Fase tanah ================= */
const phaseDraw = fig($('#fig-phase'), (W, H) => {
  const Gs = num('#f-gs'), e = num('#f-e'), w = num('#f-w') / 100, Sr = Math.min(1, w * Gs / e), Vw = Sr * e, Va = e - Vw;
  const bx = W * .36, bw = Math.min(W * .28, 200), y = sc(0, 1 + e, H - 20, 20);
  let s = '';
  const blk = (v0, v1, c, lab, vl, wl) => {if (v1 - v0 < 1e-6) return ''; const ya = y(v1), yb = y(v0);
    return `<rect x="${bx}" y="${ya}" width="${bw}" height="${yb - ya}" fill="${c}" stroke="#2b1a10" stroke-width="2"/>` + T(bx + bw / 2, (ya + yb) / 2 + 5, lab, {a:'middle', fs:14, w:800, c:c === '#ffffff' ? '#2b1a10' : '#fff'}) +
      L(bx - 8, ya, bx - 8, yb, mute(), 1.5) + T(bx - 14, (ya + yb) / 2 + 4, vl, {a:'end', fs:12}) + L(bx + bw + 8, ya, bx + bw + 8, yb, mute(), 1.5) + T(bx + bw + 14, (ya + yb) / 2 + 4, wl, {fs:12});};
  s += blk(0, 1, '#8e5a3b', 'Butir', 'Vs = 1', `Ws = Gs·γw = ${f(Gs * GW)}`);
  s += blk(1, 1 + Vw, '#1f8fe0', 'Air', `Vw = S·e = ${f(Vw, 3)}`, `Ww = w·Ws = ${f(w * Gs * GW)}`);
  s += blk(1 + Vw, 1 + e, '#ffffff', 'Udara', `Va = ${f(Va, 3)}`, 'Wa ≈ 0');
  s += T(bx - 14, 14, 'Volume', {a:'end', fs:12, w:800, c:mute()}) + T(bx + bw + 14, 14, 'Berat (kN)', {fs:12, w:800, c:mute()});
  if (w * Gs / e > 1.001) s += T(W / 2, H - 4, 'S > 100%: kombinasi ini mustahil!', {a:'middle', fs:13, w:800, c:'#ff4d7d'});
  return s;
});
function phaseSync(){
  const Gs = num('#f-gs'), e = num('#f-e'), w = num('#f-w') / 100;
  $('#f-gsv').textContent = f(Gs); $('#f-ev').textContent = f(e); $('#f-wv').textContent = f(w * 100, 1);
  const n = e / (1 + e), Sr = w * Gs / e, gd = Gs * GW / (1 + e), gsat = (Gs + e) * GW / (1 + e);
  outs('#out-phase', [['n', f(n, 3), 'e/(1+e)'], ['S', f(Sr * 100, 1) + '%', 'w·Gs/e'], ['γd', f(gd), 'kN/m³'], ['γ lembap', f(gd * (1 + w)), 'kN/m³'], ['γsat', f(gsat), 'kN/m³'], ["γ'", f(gsat - GW), 'kN/m³'], ['w jenuh', f(e / Gs * 100, 1) + '%', 'e/Gs']]);
  phaseDraw();
}
['#f-gs', '#f-e', '#f-w'].forEach(id => $(id).addEventListener('input', phaseSync));
$$('[data-fp]').forEach(b => b.onclick = () => {const k = b.dataset.fp; if (k === '11'){$('#f-gs').value = 2.7; $('#f-e').value = .65; $('#f-w').value = 14;} if (k === 'sat') $('#f-w').value = (num('#f-e') / num('#f-gs') * 100).toFixed(1); if (k === 'dry') $('#f-w').value = 0; phaseSync();});
$('#f-gs').value = 2.7; $('#f-e').value = .65; $('#f-w').value = 14; phaseSync();

/* ================= 6. Lereng & piping ================= */
const FSm = (m, o) => {const cb = Math.cos(o.b * D), sb = Math.sin(o.b * D), We = o.g * (1 - m) * o.h + (o.gs - GW) * m * o.h, Wt = o.g * (1 - m) * o.h + o.gs * m * o.h; return (o.c + We * cb * cb * Math.tan(o.phi * D)) / (Wt * sb * cb);};
const sl = () => ({b:num('#l-b'), m:num('#l-m'), h:num('#l-h') || 1, c:num('#l-c'), phi:num('#l-phi'), g:num('#l-g'), gs:num('#l-gs')});
const slopeDraw = fig($('#fig-slope'), (W, H) => {
  const o = sl(), half = W < 560 ? 0 : W * .4;
  let s = '';
  if (half){ // sketsa lereng
    const bx = 14, by = H - 30, len = half - 30, rise = Math.min(len * Math.tan(o.b * D), H - 80), run = rise / Math.tan(o.b * D);
    const x0 = bx + (len - run) / 2, depth = Math.min(40, 10 + o.h * 5);
    s += `<path d="M${bx} ${by} L${x0} ${by} L${x0 + run} ${by - rise} L${bx + len} ${by - rise} L${bx + len} ${by + 20} L${bx} ${by + 20}z" fill="#e88a3a"/>`;
    const nx = Math.sin(o.b * D) * depth, ny = Math.cos(o.b * D) * depth;
    s += P([[x0 + nx, by + ny * 0 + depth * .2], [x0 + run + nx, by - rise + ny]], '#2b1a10', 2, '6 4');
    const wd = depth * (1 - o.m);
    if (o.m > 0) s += `<path d="M${x0 + nx} ${by + depth * .2} L${x0 + run + nx} ${by - rise + ny} L${x0 + run + nx * (wd / depth)} ${by - rise + ny * (wd / depth)} L${x0 + nx * (wd / depth)} ${by + depth * .2 * (wd / depth)}z" fill="#1f8fe0" opacity=".55"/>`;
    s += T(x0 + run / 2 - 30, by - rise / 2 - 18, `β = ${f(o.b, 1)}°`, {fs:13, w:800}) + T(bx + 4, by + 16, 'bidang gelincir - - -', {fs:11, c:'#fff', w:800});
  }
  const x = sc(0, 1, half + 50, W - 14), fsv = []; for (let i = 0; i <= 50; i++) fsv.push(FSm(i / 50, o));
  const ymax = Math.max(2, ...fsv) * 1.1, y = sc(0, ymax, H - 40, 14);
  s += axes(x, y, 0, 1, 0, ymax, W - half, H, {xl:'m (tinggi muka air / H)', yl:'FS', fy:v => f(v, 1)});
  s += `<rect x="${x(0)}" y="${y(1)}" width="${x(1) - x(0)}" height="${y(0) - y(1)}" fill="#ff4d7d" opacity=".1"/>` + L(x(0), y(1), x(1), y(1), '#ff4d7d', 2) + T(x(1) - 4, y(1) - 6, 'FS = 1 longsor', {a:'end', fs:11, w:800, c:'#ff4d7d'}) + L(x(0), y(1.3), x(1), y(1.3), '#e0a000', 1.5, '5 4') + T(x(1) - 4, y(1.3) - 5, '1,3', {a:'end', fs:11, w:800, c:'#b88400'});
  s += P(fsv.map((v, i) => [x(i / 50), y(v)]), '#00897b', 3.5);
  const cur = FSm(o.m, o);
  s += `<circle cx="${x(o.m)}" cy="${y(cur)}" r="8" fill="#00897b" stroke="#fff" stroke-width="3"/>` + T(Math.min(x(o.m) + 12, W - 90), y(cur) - 10, `FS ${f(cur)}`, {fs:13, w:800});
  return s;
});
function slopeSync(){
  const o = sl(); $('#l-bv').textContent = f(o.b, 1); $('#l-mv').textContent = f(o.m, 2);
  const Gs = num('#pp-gs'), e = num('#pp-e'), dh = num('#pp-dh'), L2 = num('#pp-l') || 1, icr = (Gs - 1) / (1 + e), i = dh / L2, fs = icr / i, F = FSm(o.m, o);
  outs('#out-slope', [['FS lereng', f(F), F < 1 ? 'LONGSOR' : F < 1.3 ? 'kritis' : 'aman'], ['FS kering (m=0)', f(FSm(0, o)), ''], ['FS jenuh (m=1)', f(FSm(1, o)), ''], ['icr', f(icr, 3), '(Gs−1)/(1+e)'], ['i keluar', f(i, 3), 'Δh/L'], ['FS piping', f(fs), fs >= 3 ? 'aman (≥ 3)' : 'kurang dari 3'], ['L perlu FS=3', f(3 * dh / icr, 2), 'm']]);
  slopeDraw();
}
['#l-b', '#l-m', '#l-h', '#l-c', '#l-phi', '#l-g', '#l-gs', '#pp-gs', '#pp-e', '#pp-dh', '#pp-l'].forEach(id => $(id).addEventListener('input', slopeSync));
const lset = (v) => Object.entries(v).forEach(([k, x]) => $(k).value = x);
$$('[data-lp]').forEach(b => b.onclick = () => {if (b.dataset.lp === '3b') lset({'#l-b':25, '#l-m':1, '#l-h':4, '#l-c':8, '#l-phi':32, '#l-g':17.5, '#l-gs':19}); else lset({'#pp-gs':2.65, '#pp-e':.65, '#pp-dh':1.5, '#pp-l':2}); slopeSync();});
lset({'#l-b':25, '#l-m':.3, '#l-h':4, '#l-c':8, '#l-phi':32, '#l-g':17.5, '#l-gs':19, '#pp-gs':2.65, '#pp-e':.65, '#pp-dh':1.5, '#pp-l':2}); slopeSync();

/* ================= 7. Bagan plastisitas ================= */
function uscsFine(LL, PI){
  const A = .73 * (LL - 20), H = LL >= 50;
  if (PI >= 4 && PI <= 7 && PI >= A && !H) return ['CL-ML', 'lempung kelanauan'];
  if (PI > 7 && PI >= A) return H ? ['CH', 'lempung plastisitas tinggi (fat clay)'] : ['CL', 'lempung plastisitas rendah (lean clay)'];
  return H ? ['MH', 'lanau elastis'] : ['ML', 'lanau'];
}
const plastDraw = fig($('#fig-plast'), (W, H) => {
  const LL = num('#t-ll'), PI = LL - num('#t-pl');
  const x = sc(0, 100, 46, W - 12), y = sc(0, 60, H - 40, 12);
  let s = axes(x, y, 0, 100, 0, 60, W, H, {xl:'batas cair LL (%)', yl:'indeks plastisitas PI (%)'});
  s += `<path d="M${x(25.5)} ${y(4)} L${x(29.6)} ${y(7)} L${x(15.8)} ${y(7)} L${x(12)} ${y(4)}z" fill="#d81b60" opacity=".25"/>`;
  s += P([[x(20), y(0)], [x(100), y(58.4)]], '#2b1a10', 2.5) + T(x(92), y(.73 * 72) + 18, 'garis A', {a:'end', fs:12, w:800});
  s += P([[x(15.8), y(7)], [x(74.7), y(60)]], '#0b6fbf', 2, '6 4') + T(x(70), y(.9 * 62) - 6, 'garis U', {a:'end', fs:12, w:800, c:'#0b6fbf'});
  s += L(x(50), y(0), x(50), y(60), mute(), 1.5, '4 3');
  [['CL', 35, 22], ['CH', 70, 45], ['ML', 38, 5], ['MH', 78, 20]].forEach(([n, a, b]) => {s += T(x(a), y(b), n, {a:'middle', fs:18, w:800, c:'#c8552b'});});
  if (LL > 0) s += `<circle cx="${x(LL)}" cy="${y(Math.max(0, PI))}" r="8" fill="#ff4d7d" stroke="#fff" stroke-width="3"/>`;
  return s;
});
function plastSync(){
  const LL = num('#t-ll'), PL = num('#t-pl'), PI = LL - PL, [sym, name] = uscsFine(LL, PI);
  const d10 = num('#t-d10'), d30 = num('#t-d30'), d60 = num('#t-d60'), Cu = d60 / d10, Cc = d30 * d30 / (d10 * d60), kind = $('#t-kind').value, cuMin = kind === 'S' ? 6 : 4, good = Cu >= cuMin && Cc >= 1 && Cc <= 3;
  outs('#out-plast', [['PI', f(PI, 1), 'LL − PL'], ['Garis A', f(.73 * (LL - 20), 1), 'PI di garis A'], ['Simbol (butir halus)', sym, name], ['Cu', f(Cu, 2), 'D60/D10'], ['Cc', f(Cc, 2), 'D30²/(D10·D60)'], ['Gradasi', good ? kind + 'W' : kind + 'P', good ? 'bergradasi baik' : 'bergradasi buruk']]);
  plastDraw();
}
['#t-ll', '#t-pl', '#t-d10', '#t-d30', '#t-d60', '#t-kind'].forEach(id => $(id).addEventListener('input', plastSync));
$$('[data-tp]').forEach(b => b.onclick = () => {const v = {p6:[40.8, 22.5], f:[35, 21], c:[56, 31]}[b.dataset.tp]; $('#t-ll').value = v[0]; $('#t-pl').value = v[1]; plastSync();});
$('#t-ll').value = 40.8; $('#t-pl').value = 22.5; $('#t-d10').value = .15; $('#t-d30').value = .4; $('#t-d60').value = 1.2; plastSync();

/* redraw when a hidden view becomes visible (sizes were 0) */
document.addEventListener('viewshow', e => {if (e.detail === 'grafik') setTimeout(() => {syncStress(); mohrSync(); procSync(); consSync(); phaseSync(); slopeSync(); plastSync();}, 20);});
}
