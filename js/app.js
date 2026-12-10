/* Navigasi, materi, soal bertahap, hafalan, glosarium, aplikasi, kuis, generator soal */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k, d){try{const v = localStorage.getItem(k);return v ? JSON.parse(v) : d}catch(e){return d}}, set(k, v){try{localStorage.setItem(k, JSON.stringify(v))}catch(e){}}};
window.MKU = {esc};

/* ---------- router ---------- */
const VIEWS = ['beranda','materi','cheatsheet','hafalan','glosarium','grafik','aplikasi','latihan','soal-lama'];
function show(){
  const h = location.hash.slice(1);
  const v = VIEWS.includes(h) ? h : 'beranda';
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $$('#tabs a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
  if (!pendingGo) window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('viewshow', {detail: v}));
  if (pendingGo){const el = document.getElementById(pendingGo); pendingGo = null; if (el) setTimeout(() => el.scrollIntoView({block:'start'}), 30);}
}
let pendingGo = null;
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  const id = a.dataset.go, target = a.getAttribute('href');
  if (target && target !== location.hash){pendingGo = id; return;}
  e.preventDefault();
  const el = document.getElementById(id); if (el) el.scrollIntoView({block:'start'});
});
window.addEventListener('hashchange', show);

/* ---------- materi TOC ---------- */
const toc = $('#toc');
$$('#chapters .chap').forEach(c => {
  const h = c.querySelector('h3'), b = document.createElement('button');
  b.textContent = h.childNodes[h.childNodes.length - 1].textContent.trim();
  if (h.querySelector('small')) b.textContent = h.querySelector('small').textContent + ' · ' + [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  b.dataset.id = c.id;
  b.onclick = () => c.scrollIntoView({block:'start'});
  toc.appendChild(b);
});
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) $$('#toc button').forEach(b => b.classList.toggle('on', b.dataset.id === en.target.id));
}), {rootMargin:'-30% 0px -60% 0px'});
$$('#chapters .chap').forEach(c => io.observe(c));

/* ---------- step reveal (soal lama + generator) ---------- */
function stepper(root){
  const steps = $$('.step', root);
  const next = root.querySelector('.next'), all = root.querySelector('.all'), hide = root.querySelector('.hide');
  const upd = () => {const n = steps.filter(s => s.classList.contains('on')).length;
    if (next) next.textContent = n === 0 ? 'Lihat pembahasan' : n < steps.length ? `Langkah berikutnya (${n}/${steps.length})` : 'Selesai';
    if (next) next.disabled = n >= steps.length;};
  next && next.addEventListener('click', () => {const s = steps.find(s => !s.classList.contains('on')); if (s){s.classList.add('on'); upd();}});
  all && all.addEventListener('click', () => {steps.forEach(s => s.classList.add('on')); upd();});
  hide && hide.addEventListener('click', () => {steps.forEach(s => s.classList.remove('on')); upd(); root.scrollIntoView({block:'nearest'});});
  upd();
}
$$('#soalbody .prob').forEach(stepper);

/* ---------- flashcards ---------- */
let fcTopic = 'all', fcOrder = MK.cards.map((_, i) => i), hideKnown = false;
const known = new Set(store.get('mk-known', []));
const fcf = $('#fc-filter');
fcf.innerHTML = `<button class="btn sm" data-t="all">Semua</button>` + Object.entries(MK.topics).map(([k, v]) => `<button class="btn sm ghost" data-t="${k}">${v[0]}</button>`).join('');
fcf.onclick = e => {const b = e.target.closest('button'); if (!b) return; fcTopic = b.dataset.t; $$('button', fcf).forEach(x => x.classList.toggle('ghost', x !== b)); drawFC();};
function drawFC(){
  const list = fcOrder.filter(i => (fcTopic === 'all' || MK.cards[i][0] === fcTopic) && !(hideKnown && known.has(i)));
  $('#fc-grid').innerHTML = list.map(i => {const [t, a, b] = MK.cards[i], c = MK.topics[t];
    return `<button class="fc${known.has(i) ? ' got' : ''}" data-i="${i}" style="--c:${c[1]}" aria-label="Kartu: ${esc(a)}"><div class="in"><div class="fa"><small>${c[0]}</small>${esc(a)}</div><div class="fb"><div>${esc(b)}</div><span class="btn sm ghost tog" style="margin-top:10px;align-self:flex-start">${known.has(i) ? 'Batal hafal' : 'Tandai hafal'}</span></div></div></button>`;}).join('') || '<p>Semua kartu di topik ini sudah hafal. Mantap!</p>';
  $('#fc-count').textContent = `${known.size}/${MK.cards.length} hafal`;
}
$('#fc-grid').onclick = e => {
  const card = e.target.closest('.fc'); if (!card) return; const i = +card.dataset.i;
  if (e.target.closest('.tog')){known.has(i) ? known.delete(i) : known.add(i); store.set('mk-known', [...known]); drawFC(); return;}
  card.classList.toggle('flip');
};
$('#fc-shuffle').onclick = () => {fcOrder.sort(() => Math.random() - .5); drawFC();};
$('#fc-flipall').onclick = () => $$('#fc-grid .fc').forEach(c => c.classList.toggle('flip'));
$('#fc-hideknown').onclick = e => {hideKnown = !hideKnown; e.target.textContent = hideKnown ? 'Tampilkan semua' : 'Sembunyikan yang sudah hafal'; drawFC();};
drawFC();
$('#numtab').innerHTML = MK.nums.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('');

/* ---------- glosarium ---------- */
const G = [...MK.glos].sort((a, b) => a[0].localeCompare(b[0], 'id'));
let gLetter = '';
const letters = [...new Set(G.map(g => g[0][0].toUpperCase()))].filter(l => /[A-Z]/.test(l));
$('#gl-letters').innerHTML = `<button class="on" data-l="">Semua</button>` + letters.map(l => `<button data-l="${l}">${l}</button>`).join('');
$('#gl-letters').querySelector('button').style.width = 'auto';
$('#gl-letters').querySelector('button').style.padding = '0 10px';
$('#gl-letters').onclick = e => {const b = e.target.closest('button'); if (!b) return; gLetter = b.dataset.l; $$('#gl-letters button').forEach(x => x.classList.toggle('on', x === b)); drawGL();};
$('#gl-q').oninput = drawGL;
function drawGL(){
  const q = $('#gl-q').value.trim().toLowerCase();
  const list = G.filter(g => (!gLetter || g[0][0].toUpperCase() === gLetter) && (!q || (g[0] + ' ' + g[1]).toLowerCase().includes(q)));
  $('#gl-list').innerHTML = list.map(g => {const c = MK.topics[g[2]]; return `<div class="g" style="--c:${c[1]}"><b>${esc(g[0])}</b> <i>· ${c[0]}</i><p>${esc(g[1])}</p></div>`;}).join('') || '<p>Tidak ketemu. Coba kata lain.</p>';
  $('#gl-count').textContent = `${list.length} istilah`;
}
drawGL();

/* ---------- aplikasi ---------- */
function drawAP(f){
  $('#ap-grid').innerHTML = MK.apps.filter(a => f === 'all' || a[0] === f).map(a => `<div class="app" style="--c:${a[2]}"><div class="ah">${esc(a[1])}</div><div class="ab"><span class="tag">${a[0] === 'sipil' ? 'Teknik sipil' : 'Teknik lingkungan'}</span>${a[4].map(t => `<span class="tag">${esc(t)}</span>`).join('')}<ul>${a[3].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('');
}
$('#ap-filter').onclick = e => {const b = e.target.closest('button'); if (!b) return; $$('#ap-filter button').forEach(x => x.classList.toggle('ghost', x !== b)); drawAP(b.dataset.af);};
drawAP('all');

/* ---------- latihan: toggle ---------- */
$('#lt-quiz').onclick = () => {$('#quizbox').classList.remove('hidden'); $('#genbox').classList.add('hidden'); $('#lt-quiz').classList.remove('ghost'); $('#lt-gen').classList.add('ghost');};
$('#lt-gen').onclick = () => {$('#genbox').classList.remove('hidden'); $('#quizbox').classList.add('hidden'); $('#lt-gen').classList.remove('ghost'); $('#lt-quiz').classList.add('ghost');};

/* ---------- kuis ---------- */
const qt = $('#qz-topic');
qt.innerHTML = `<option value="all">Semua topik (${MK.quiz.length})</option>` + Object.entries(MK.topics).map(([k, v]) => `<option value="${k}">${v[0]} (${MK.quiz.filter(q => q[0] === k).length})</option>`).join('');
let qScore = 0, qDone = 0, qTotal = 0;
function drawQuiz(){
  const list = MK.quiz.map((q, i) => i).filter(i => qt.value === 'all' || MK.quiz[i][0] === qt.value).sort(() => Math.random() - .5);
  qScore = qDone = 0; qTotal = list.length;
  $('#qz-list').innerHTML = list.map((i, n) => {const q = MK.quiz[i];
    return `<div class="q" data-i="${i}"><b>${n + 1}. ${esc(q[1])}</b><div class="opts">${q[2].map((o, j) => `<button data-j="${j}">${String.fromCharCode(65 + j)}. ${esc(o)}</button>`).join('')}</div><div class="box tips why"><b class="bl">Penjelasan</b>${esc(q[4])}</div></div>`;}).join('');
  upScore();
}
function upScore(){$('#qz-score').textContent = `Skor ${qScore}/${qDone} · sisa ${qTotal - qDone}` + (qDone === qTotal && qTotal ? ` · ${Math.round(qScore / qTotal * 100)}%` : '');}
$('#qz-list').onclick = e => {
  const b = e.target.closest('.opts button'); if (!b) return; const box = b.closest('.q'); if (box.classList.contains('done')) return;
  const q = MK.quiz[+box.dataset.i], j = +b.dataset.j;
  box.classList.add('done'); qDone++;
  $$('.opts button', box)[q[3]].classList.add('right');
  if (j === q[3]) qScore++; else b.classList.add('wrong');
  upScore();
};
qt.onchange = drawQuiz; $('#qz-new').onclick = drawQuiz;
drawQuiz();

/* ---------- generator hitungan ---------- */
const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
const R = (a, b, s = 1) => Math.round((a + Math.random() * (b - a)) / s) * s;
const pick = a => a[Math.floor(Math.random() * a.length)];
const lg = Math.log10, D = Math.PI / 180;
const tvOf = U => U < 60 ? Math.PI / 4 * (U / 100) ** 2 : 1.781 - 0.933 * lg(100 - U);
const S = (title, body) => `<p><b>${title}</b></p>${body ? `<p>${body}</p>` : ''}`;
const GEN = [
 ['Fase tanah: e, w, Gs', () => {const e = R(.45, 1.1, .01), w = R(8, 30), Gs = R(2.6, 2.75, .01);
   const n = e / (1 + e), Sr = w / 100 * Gs / e, gd = Gs * 9.81 / (1 + e), g = gd * (1 + w / 100);
   return {q:`Tanah lembap: e = ${f(e)}, w = ${w}%, Gs = ${f(Gs)}. Hitung n, S, γd, dan γ.`, lab:'γd (kN/m³) =', a:gd,
   steps:[S('Langkah 1: porositas', `n = e/(1+e) = ${f(e)}/${f(1 + e)} = ${f(n, 3)}`), S('Langkah 2: derajat kejenuhan', `S = w·Gs/e = ${f(w / 100)} × ${f(Gs)}/${f(e)} = ${f(Sr * 100, 1)}%` + (Sr > 1 ? ' (lebih dari 100% → data mustahil, tapi hitungannya begini)' : '')), S('Langkah 3: γd', `γd = Gs·γw/(1+e) = ${f(Gs)} × 9,81/${f(1 + e)} = <mark>${f(gd)} kN/m³</mark>`), S('Langkah 4: γ lembap', `γ = γd(1+w) = ${f(gd)} × ${f(1 + w / 100)} = ${f(g)} kN/m³`)]};}],
 ['Kadar air dari 3 timbangan', () => {const M1 = R(15, 30, .1), Ms = R(30, 60, .1), w = R(10, 45, .1), M3 = M1 + Ms, M2 = M3 + Ms * w / 100;
   return {q:`Cawan kosong M1 = ${f(M1, 1)} g; cawan + tanah basah M2 = ${f(M2, 1)} g; cawan + tanah kering M3 = ${f(M3, 1)} g. Hitung kadar air.`, lab:'w (%) =', a:(M2 - M3) / (M3 - M1) * 100,
   steps:[S('Langkah 1: berat air', `Ww = M2 − M3 = ${f(M2, 1)} − ${f(M3, 1)} = ${f(M2 - M3)} g`), S('Langkah 2: berat tanah kering', `Ws = M3 − M1 = ${f(M3, 1)} − ${f(M1, 1)} = ${f(M3 - M1)} g`), S('Langkah 3: kadar air', `w = Ww/Ws × 100% = <mark>${f((M2 - M3) / (M3 - M1) * 100)}%</mark>. Ingat: dibagi berat KERING.`)]};}],
 ['Tegangan efektif di titik A (MAT)', () => {const h1 = R(1, 4, .5), g1 = R(16, 18, .5), h2 = R(1, 4, .5), g2 = R(18.5, 20, .5), h3 = R(3, 8, .5), g3 = R(17, 19.5, .5);
   const s1 = g1 * h1, s2 = s1 + g2 * h2, s3 = s2 + g3 * h3, u = 9.81 * (h2 + h3), se = s3 - u;
   return {q:`Profil: 0–${f(h1, 1)} m pasir lembap γ = ${f(g1, 1)} kN/m³; MAT di −${f(h1, 1)} m; lalu ${f(h2, 1)} m pasir jenuh γsat = ${f(g2, 1)}; lalu ${f(h3, 1)} m lempung jenuh γsat = ${f(g3, 1)}. Titik A di dasar lempung (z = ${f(h1 + h2 + h3, 1)} m). Hitung σ, u, σ' di A.`, lab:"σ'A (kPa) =", a:se,
   steps:[S('Langkah 1: gambar profil', 'Tandai MAT (▽) dan titik A. Di atas MAT pakai γ, di bawah pakai γsat.'), S('Langkah 2: tegangan total', `σ = ${f(g1, 1)}(${f(h1, 1)}) + ${f(g2, 1)}(${f(h2, 1)}) + ${f(g3, 1)}(${f(h3, 1)}) = ${f(s1)} + ${f(g2 * h2)} + ${f(g3 * h3)} = ${f(s3)} kPa`), S('Langkah 3: tekanan air pori', `hw = ${f(h2 + h3, 1)} m → u = 9,81 × ${f(h2 + h3, 1)} = ${f(u)} kPa`), S("Langkah 4: σ' = σ − u", `σ' = ${f(s3)} − ${f(u)} = <mark>${f(se)} kPa</mark>`), S('Cek cara γ\'', `${f(g1, 1)}(${f(h1, 1)}) + ${f(g2 - 9.81)}(${f(h2, 1)}) + ${f(g3 - 9.81)}(${f(h3, 1)}) = ${f(s1 + (g2 - 9.81) * h2 + (g3 - 9.81) * h3)} kPa ✔`)]};}],
 ['Tiga lingkaran Mohr: cari c dan φ', () => {const phi = R(20, 36), c = pick([0, 5, 8, 10, 12, 15, 20]), N = Math.tan((45 + phi / 2) * D) ** 2, sq = Math.sqrt(N);
   const s3 = [50, 100, 150].map(x => x * pick([1, 1, 2])).sort((a, b) => a - b).filter((v, i, a) => a.indexOf(v) === i); while (s3.length < 3) s3.push(s3[s3.length - 1] + 50);
   const s1 = s3.map(x => Math.round((x * N + 2 * c * sq) * 10) / 10), C = s1.map((v, i) => (v + s3[i]) / 2), Rr = s1.map((v, i) => (v - s3[i]) / 2);
   const ta = (Rr[2] - Rr[0]) / (C[2] - C[0]), ph = Math.asin(ta) / D, a = Rr[0] - C[0] * ta, cc = a / Math.cos(ph * D);
   return {q:`Uji triaksial CD, saat runtuh: ${s3.map((v, i) => `sampel ${i + 1}: σ3 = ${v} kPa, Δσf = ${f(s1[i] - v, 1)} kPa`).join('; ')}. Tentukan c dan φ.`, lab:'φ (derajat) =', a:ph,
   steps:[S('Langkah 1: σ1 = σ3 + Δσf', s1.map((v, i) => `σ1,${i + 1} = ${f(v, 1)}`).join(' ; ') + ' kPa'), S('Langkah 2: pusat dan jari-jari (p, q)', C.map((v, i) => `(${f(v, 2)} ; ${f(Rr[i], 2)})`).join(' , ')), S('Langkah 3: kemiringan garis Kf', `tan α = (${f(Rr[2])} − ${f(Rr[0])})/(${f(C[2])} − ${f(C[0])}) = ${f(ta, 4)}`), S('Langkah 4: φ', `sin φ = tan α → φ = arcsin ${f(ta, 4)} = <mark>${f(ph, 1)}°</mark>`), S('Langkah 5: c', `a = q₁ − p₁·tan α = ${f(Rr[0])} − ${f(C[0])}(${f(ta, 4)}) = ${f(a)} kPa → c = a/cos φ = <mark>${f(cc)} kPa</mark>`), S('Langkah 6: bidang runtuh', `θ = 45° + φ/2 = ${f(45 + ph / 2, 1)}°`)]};}],
 ['Mohr satu elemen: σ1 dan σ3', () => {const sv = R(80, 200, 5), sh = R(20, sv - 20, 5), t = R(10, 50, 5), C = (sv + sh) / 2, r = Math.hypot((sv - sh) / 2, t);
   return {q:`Elemen tanah: σv = ${sv} kPa, σh = ${sh} kPa, τ = ${t} kPa. Hitung σ1, σ3, τmaks, dan sudut bidang utama.`, lab:'σ1 (kPa) =', a:C + r,
   steps:[S('Langkah 1: pusat', `C = (${sv} + ${sh})/2 = ${f(C, 1)} kPa`), S('Langkah 2: jari-jari', `R = √[((${sv} − ${sh})/2)² + ${t}²] = √(${f((sv - sh) / 2, 1)}² + ${t}²) = ${f(r)} kPa`), S('Langkah 3: tegangan utama', `σ1 = C + R = <mark>${f(C + r)} kPa</mark> ; σ3 = C − R = ${f(C - r)} kPa ; τmaks = R = ${f(r)} kPa`), S('Langkah 4: arah', `tan 2θp = 2τ/(σv − σh) = ${f(2 * t / (sv - sh), 3)} → θp = ${f(Math.atan(2 * t / (sv - sh)) / D / 2, 1)}° dari horizontal`)]};}],
 ['Penurunan lempung NC', () => {const H = R(3, 10, .5), e0 = R(.7, 1.3, .01), Cc = R(.2, .5, .01), p0 = R(40, 120, 5), dp = R(30, 120, 5), Sv = Cc * H / (1 + e0) * lg((p0 + dp) / p0);
   return {q:`Lempung NC tebal ${f(H, 1)} m; e0 = ${f(e0)}; Cc = ${f(Cc)}; p'0 di tengah lapisan = ${p0} kPa; tambahan Δp = ${dp} kPa. Hitung penurunan konsolidasi primer.`, lab:'S (m) =', a:Sv,
   steps:[S('Langkah 1: tegangan akhir', `p'1 = p'0 + Δp = ${p0} + ${dp} = ${p0 + dp} kPa`), S('Langkah 2: rumus NC', 'S = Cc·H/(1+e0)·log(p\'1/p\'0)'), S('Langkah 3: masukkan angka', `S = ${f(Cc)} × ${f(H, 1)}/${f(1 + e0)} × log(${p0 + dp}/${p0}) = ${f(Cc * H / (1 + e0), 4)} × ${f(lg((p0 + dp) / p0), 4)} = <mark>${f(Sv, 3)} m</mark> (${f(Sv * 100, 1)} cm)`)]};}],
 ['Penurunan lempung OC (melewati p\'c)', () => {const H = R(3, 10, .5), e0 = R(.7, 1.2, .01), Cc = R(.25, .5, .01), Cr = R(.03, .08, .01), p0 = R(50, 100, 5), pc = p0 + R(15, 50, 5), dp = pc - p0 + R(20, 80, 5);
   const p1 = p0 + dp, a1 = Cr * H / (1 + e0) * lg(pc / p0), a2 = Cc * H / (1 + e0) * lg(p1 / pc);
   return {q:`Lempung OC tebal ${f(H, 1)} m; e0 = ${f(e0)}; Cc = ${f(Cc)}; Cr = ${f(Cr)}; p'0 = ${p0} kPa; p'c = ${pc} kPa; Δp = ${dp} kPa. Hitung OCR dan penurunan.`, lab:'S (m) =', a:a1 + a2,
   steps:[S('Langkah 1: OCR', `OCR = p'c/p'0 = ${pc}/${p0} = ${f(pc / p0)} > 1 → OC`), S('Langkah 2: bandingkan p\'1 dengan p\'c', `p'1 = ${p0} + ${dp} = ${p1} kPa > p'c = ${pc} → pakai rumus dua bagian`), S('Langkah 3: bagian recompression', `Cr·H/(1+e0)·log(p'c/p'0) = ${f(Cr)}(${f(H, 1)})/${f(1 + e0)} × log(${pc}/${p0}) = ${f(a1, 4)} m`), S('Langkah 4: bagian NC', `Cc·H/(1+e0)·log(p'1/p'c) = ${f(Cc)}(${f(H, 1)})/${f(1 + e0)} × log(${p1}/${pc}) = ${f(a2, 4)} m`), S('Langkah 5: jumlahkan', `S = ${f(a1, 4)} + ${f(a2, 4)} = <mark>${f(a1 + a2, 3)} m</mark>`)]};}],
 ['Waktu konsolidasi (U%)', () => {const H = R(2, 12, .5), two = Math.random() < .6, Cv = R(.5, 5, .1), U = pick([50, 60, 70, 80, 90, 95]), Hd = two ? H / 2 : H, Tv = tvOf(U), t = Tv * Hd * Hd / Cv;
   return {q:`Lempung tebal ${f(H, 1)} m, drainase ${two ? 'atas dan bawah' : 'hanya atas (bawahnya batuan kedap)'}. Cv = ${f(Cv, 1)} m²/tahun. Berapa waktu sampai U = ${U}%?`, lab:'t (tahun) =', a:t,
   steps:[S('Langkah 1: panjang drainase', `Hdr = ${two ? `H/2 = ${f(Hd, 2)}` : `H = ${f(Hd, 2)}`} m`), S('Langkah 2: Tv', U < 60 ? `U < 60%: Tv = (π/4)(${U / 100})² = ${f(Tv, 3)}` : `U ≥ 60%: Tv = 1,781 − 0,933 log(100 − ${U}) = ${f(Tv, 3)}`), S('Langkah 3: waktu', `t = Tv·Hdr²/Cv = ${f(Tv, 3)} × ${f(Hd * Hd, 3)}/${f(Cv, 1)} = <mark>${f(t, 2)} tahun</mark>`)]};}],
 ['Cv dari t90 (akar waktu) / t50', () => {const Hs = R(19, 26, .1), t90 = R(20, 80, .1), t50 = t90 * R(.22, .3, .01), Ht = Hs / 20, Cv = .848 * Ht * Ht / t90, Cv2 = .197 * Ht * Ht / t50;
   return {q:`Tinggi rata-rata sampel ${f(Hs, 1)} mm, drainase atas-bawah. Grafik akar-waktu memberi t90 = ${f(t90, 1)} menit, log-waktu memberi t50 = ${f(t50, 1)} menit. Hitung Cv (cm²/menit) dengan metode akar-waktu.`, lab:'Cv (cm²/menit) =', a:Cv,
   steps:[S('Langkah 1: Ht', `Ht = ½ × ${f(Hs / 10, 2)} cm = ${f(Ht, 3)} cm → Ht² = ${f(Ht * Ht, 4)} cm²`), S('Langkah 2: akar-waktu', `Cv = 0,848 Ht²/t90 = 0,848 × ${f(Ht * Ht, 4)}/${f(t90, 1)} = <mark>${f(Cv, 4)} cm²/menit</mark>`), S('Pembanding log-waktu', `Cv = 0,197 × ${f(Ht * Ht, 4)}/${f(t50, 1)} = ${f(Cv2, 4)} cm²/menit (biasanya sedikit berbeda)`)]};}],
 ['Permeabilitas constant head', () => {const Q = R(100, 600, 5), t = pick([30, 60, 120, 300]), L = R(10, 20, .5), h = R(20, 80, 5), Dm = pick([6, 7.5, 10]), A = Math.PI * Dm * Dm / 4, k = Q * L / (h * A * t);
   return {q:`Constant head: Q = ${Q} cm³ dalam ${t} s; L = ${f(L, 1)} cm; h = ${h} cm; diameter sampel ${f(Dm, 1)} cm. Hitung k.`, lab:'k (cm/s) =', a:k,
   steps:[S('Langkah 1: luas', `A = π(${f(Dm, 1)})²/4 = ${f(A)} cm²`), S('Langkah 2: rumus', 'k = Q·L/(h·A·t)'), S('Langkah 3: hitung', `k = ${Q} × ${f(L, 1)}/(${h} × ${f(A)} × ${t}) = <mark>${k.toExponential(3).replace('.', ',')} cm/s</mark> → kisaran ${k > 1e-3 ? 'pasir' : 'lanau'}`)]};}],
 ['Permeabilitas falling head', () => {const a = R(.3, 1, .1), A = R(20, 45, 1), L = R(8, 15, .5), h1 = R(80, 120, 5), h2 = h1 - R(15, 45, 5), t = R(1800, 7200, 60), k = 2.303 * a * L / (A * t) * lg(h1 / h2);
   return {q:`Falling head: a = ${f(a, 1)} cm²; A = ${A} cm²; L = ${f(L, 1)} cm; air turun dari h1 = ${h1} cm ke h2 = ${h2} cm dalam ${t} s. Hitung k.`, lab:'k (cm/s) =', a:k,
   steps:[S('Langkah 1: rumus', 'k = 2,303·(a·L)/(A·t)·log(h1/h2)'), S('Langkah 2: log', `log(${h1}/${h2}) = ${f(lg(h1 / h2), 4)}`), S('Langkah 3: hitung', `k = 2,303 × ${f(a, 1)} × ${f(L, 1)}/(${A} × ${t}) × ${f(lg(h1 / h2), 4)} = <mark>${k.toExponential(3).replace('.', ',')} cm/s</mark>`), S('Ingat', 'Koreksi ke k15 bila suhu air bukan 15 °C.')]};}],
 ['UCS: qu dan cu', () => {const Dm = pick([3.5, 3.8, 5]), L = Dm * 2, P = R(.08, .5, .01), eps = R(.04, .15, .005), A0 = Math.PI * Dm * Dm / 4, A = A0 / (1 - eps), qu = P / (A / 1e4), cu = qu / 2;
   const kons = qu < 25 ? 'sangat lunak' : qu < 50 ? 'lunak' : qu < 100 ? 'sedang' : qu < 200 ? 'kaku' : qu < 400 ? 'sangat kaku' : 'keras';
   return {q:`Sampel lempung D = ${f(Dm, 1)} cm, L = ${f(L, 1)} cm. Runtuh pada P = ${f(P)} kN dengan ΔL = ${f(eps * L, 3)} cm. Hitung qu, cu, dan konsistensinya.`, lab:'cu (kPa) =', a:cu,
   steps:[S('Langkah 1: luas awal', `A0 = π(${f(Dm, 1)})²/4 = ${f(A0)} cm²`), S('Langkah 2: regangan dan luas terkoreksi', `ε = ${f(eps * L, 3)}/${f(L, 1)} = ${f(eps, 3)} → A = A0/(1 − ε) = ${f(A)} cm² = ${f(A / 1e4, 6)} m²`), S('Langkah 3: qu', `qu = P/A = ${f(P)}/${f(A / 1e4, 6)} = ${f(qu, 1)} kPa → ${kons}`), S('Langkah 4: cu', `cu = qu/2 = <mark>${f(cu, 1)} kPa</mark>`)]};}],
 ['Sondir: qc, fs, FR', () => {const Ac = 10, Api = 10, As = 150, Cw = R(500, 8000, 50), Tw = Cw + R(100, 1500, 50), qc = Cw * Api / Ac, fs = (Tw - Cw) * Api / As, FR = fs / qc * 100;
   return {q:`Sondir: Ac = Api = 10 cm², As = 150 cm². Pada satu kedalaman Cw = ${Cw} kPa, Tw = ${Tw} kPa. Interval 20 cm. Hitung qc, fs, FR.`, lab:'FR (%) =', a:FR,
   steps:[S('Langkah 1: qc', `qc = Cw·Api/Ac = ${Cw} × 10/10 = ${f(qc, 0)} kPa`), S('Langkah 2: fs', `Kw = Tw − Cw = ${Tw - Cw} kPa → fs = Kw·Api/As = ${Tw - Cw} × 10/150 = ${f(fs)} kPa`), S('Langkah 3: FR', `FR = fs/qc × 100% = <mark>${f(FR)}%</mark> → cenderung ${FR < 2 ? 'pasir' : FR > 4 ? 'lempung' : 'peralihan (lanau/pasir kelanauan)'}`), S('Langkah 4: geseran', `ΔTf = fs × 0,2 m = ${f(fs * .2)} kN/m`)]};}],
 ['Sandcone: γd dan RC', () => {const g1 = R(1.35, 1.55, .01), V1 = R(900, 1600, 1), M7 = R(1200, 1700, 10), M1 = 6000 + R(0, 1500, 10), M2 = Math.round(M1 - M7 - V1 * g1), w = R(8, 20, .5), gd = R(1.55, 1.95, .01), W3 = Math.round(gd * (1 + w / 100) * V1), gmax = R(1.65, 2.0, .01);
   const v = (M1 - M2 - M7) / g1, gb = W3 / v, gdd = gb / (1 + w / 100);
   return {q:`Sandcone: M1 = ${M1} g; M2 = ${M2} g; pasir di corong M7 = ${M7} g; γ pasir = ${f(g1)} g/cm³; berat tanah galian W3 = ${W3} g; w = ${f(w, 1)}%. γd maks Proktor = ${f(gmax)} g/cm³. Hitung γd lapangan dan RC.`, lab:'γd (g/cm³) =', a:gdd,
   steps:[S('Langkah 1: volume lubang', `V1 = (M1 − M2 − M7)/γpasir = (${M1} − ${M2} − ${M7})/${f(g1)} = ${f(v, 1)} cm³`), S('Langkah 2: γb', `γb = W3/V1 = ${W3}/${f(v, 1)} = ${f(gb, 3)} g/cm³`), S('Langkah 3: γd', `γd = γb/(1+w) = <mark>${f(gdd, 3)} g/cm³</mark>`), S('Langkah 4: RC', `RC = ${f(gdd, 3)}/${f(gmax)} × 100% = ${f(gdd / gmax * 100, 1)}% → ${gdd / gmax >= .95 ? 'memenuhi ≥ 95%' : 'belum memenuhi 95%'}`)]};}],
 ['Berat jenis (piknometer)', () => {const Ma = R(25, 40, .1), Ms = R(12, 18, .1), Gs = R(2.6, 2.75, .01), Md = Ma + R(45, 60, .1), Mb = Ma + Ms, Mc = Md + Ms - Ms / Gs, K = .9989;
   return {q:`Ma = ${f(Ma, 1)} g; Mb = ${f(Mb, 1)} g; Mc = ${f(Mc, 2)} g; Md = ${f(Md, 1)} g; faktor koreksi suhu K = 0,9989. Hitung Gs.`, lab:'Gs =', a:(Mb - Ma) / ((Mb - Ma) - (Mc - Md)),
   steps:[S('Langkah 1: berat tanah', `Mb − Ma = ${f(Mb - Ma)} g`), S('Langkah 2: selisih air', `Mc − Md = ${f(Mc - Md)} g`), S('Langkah 3: Gs', `Gs = ${f(Mb - Ma)}/(${f(Mb - Ma)} − ${f(Mc - Md)}) = <mark>${f((Mb - Ma) / ((Mb - Ma) - (Mc - Md)), 3)}</mark>`), S('Langkah 4: koreksi 20 °C', `Gs20 = Gs × K = ${f((Mb - Ma) / ((Mb - Ma) - (Mc - Md)) * K, 3)}`)]};}],
 ['Gradasi: Cu dan Cc', () => {const D10 = R(.05, .3, .01), D30 = D10 * R(1.5, 4, .1), D60 = D30 * R(1.3, 4, .1), Cu = D60 / D10, Cc = D30 * D30 / (D10 * D60), well = Cu >= 6 && Cc >= 1 && Cc <= 3;
   return {q:`Pasir dengan D10 = ${f(D10)} mm, D30 = ${f(D30)} mm, D60 = ${f(D60)} mm. Hitung Cu, Cc, dan tentukan gradasinya.`, lab:'Cc =', a:Cc,
   steps:[S('Langkah 1: Cu', `Cu = D60/D10 = ${f(D60)}/${f(D10)} = ${f(Cu)}`), S('Langkah 2: Cc', `Cc = D30²/(D10·D60) = ${f(D30 * D30, 4)}/${f(D10 * D60, 4)} = <mark>${f(Cc)}</mark>`), S('Langkah 3: cek syarat pasir', `Cu ≥ 6? ${Cu >= 6 ? 'ya' : 'tidak'}. 1 ≤ Cc ≤ 3? ${Cc >= 1 && Cc <= 3 ? 'ya' : 'tidak'} → ${well ? 'bergradasi baik (SW)' : 'bergradasi buruk (SP)'}`)]};}],
 ['Piping: icr dan FS', () => {const Gs = R(2.6, 2.72, .01), e = R(.5, .9, .01), dh = R(.5, 3, .1), L = R(1, 6, .1), icr = (Gs - 1) / (1 + e), i = dh / L, FS = icr / i;
   return {q:`Air mengalir ke atas melalui pasir setebal L = ${f(L, 1)} m dengan kehilangan tinggi energi Δh = ${f(dh, 1)} m. Gs = ${f(Gs)}, e = ${f(e)}. Hitung FS terhadap piping.`, lab:'FS =', a:FS,
   steps:[S('Langkah 1: gradien kritis', `icr = (Gs − 1)/(1 + e) = ${f(Gs - 1)}/${f(1 + e)} = ${f(icr, 3)}`), S('Langkah 2: gradien keluar', `i = Δh/L = ${f(dh, 1)}/${f(L, 1)} = ${f(i, 3)}`), S('Langkah 3: FS', `FS = icr/i = <mark>${f(FS)}</mark> → ${FS >= 3 ? 'aman untuk bendung (≥ 3)' : FS >= 1.5 ? 'cukup untuk kasus umum, kurang untuk bendung' : 'TIDAK aman'}`), S('Kalau tidak aman', 'Perpanjang L (sheet pile/cut-off), beri berm pemberat dengan filter, atau relief well/toe drain.')]};}],
 ['Geser langsung: c dan φ', () => {const A = 36, phi = R(18, 38), c = R(0, 20, 1), N = [.18, .36, .54], s = N.map(n => n / (A / 1e4)), t = s.map(x => c + x * Math.tan(phi * D)), T = t.map(x => Math.round(x * A / 1e4 * 1000) / 1000);
   const tt = T.map(x => x / (A / 1e4)), m = (tt[2] - tt[0]) / (s[2] - s[0]), cc = tt[0] - s[0] * m;
   return {q:`Sampel 6 × 6 cm. Gaya normal 0,18; 0,36; 0,54 kN memberi gaya geser maksimum ${T.map(x => f(x, 3)).join('; ')} kN. Tentukan c dan φ.`, lab:'φ (derajat) =', a:Math.atan(m) / D,
   steps:[S('Langkah 1: σ = N/A', `A = 0,0036 m² → σ = ${s.map(x => f(x, 1)).join('; ')} kPa`), S('Langkah 2: τ = T/A', `τ = ${tt.map(x => f(x, 1)).join('; ')} kPa`), S('Langkah 3: kemiringan', `tan φ = (${f(tt[2], 1)} − ${f(tt[0], 1)})/(${f(s[2], 1)} − ${f(s[0], 1)}) = ${f(m, 3)} → φ = <mark>${f(Math.atan(m) / D, 1)}°</mark>`), S('Langkah 4: kohesi', `c = τ1 − σ1·tan φ = ${f(tt[0], 1)} − ${f(s[0], 1)}(${f(m, 3)}) = ${f(cc, 1)} kPa`)]};}],
 ['Konsolidasi sekunder', () => {const H = R(2, 10, .5), Ca = R(.005, .03, .001), ep = R(.6, 1.2, .01), t1 = R(1, 4, .5), t2 = t1 + R(3, 20, 1), Ss = H * Ca / (1 + ep) * lg(t2 / t1);
   return {q:`Lapisan ${f(H, 1)} m; Cα = ${f(Ca, 3)}; ep = ${f(ep)}; konsolidasi primer selesai t1 = ${f(t1, 1)} tahun. Hitung penurunan sekunder sampai t2 = ${f(t2, 1)} tahun.`, lab:'Ss (m) =', a:Ss,
   steps:[S('Langkah 1: rumus', 'Ss = H·Cα/(1+ep)·log(t2/t1)'), S('Langkah 2: hitung', `Ss = ${f(H, 1)} × ${f(Ca, 3)}/${f(1 + ep)} × log(${f(t2, 1)}/${f(t1, 1)}) = ${f(H * Ca / (1 + ep), 5)} × ${f(lg(t2 / t1), 4)} = <mark>${f(Ss, 4)} m</mark>`)]};}],
 ['Lereng tak hingga: FS', () => {const b = R(15, 35), H = R(2, 6, .5), c = R(0, 15, 1), phi = R(25, 38), g = R(16.5, 18.5, .5), gs = g + R(1, 2, .5), m = pick([0, .3, .5, 1]);
   const cb = Math.cos(b * D), sb = Math.sin(b * D), We = g * (1 - m) * H + (gs - 9.81) * m * H, Wt = g * (1 - m) * H + gs * m * H, sig = We * cb * cb, tau = Wt * sb * cb, FS = (c + sig * Math.tan(phi * D)) / tau;
   return {q:`Lereng panjang β = ${b}°, bidang gelincir sejajar lereng pada H = ${f(H, 1)} m. c' = ${c} kPa, φ' = ${phi}°, γ = ${f(g, 1)}, γsat = ${f(gs, 1)} kN/m³. Muka air m = ${f(m, 1)} (rembesan sejajar lereng). Hitung FS.`, lab:'FS =', a:FS,
   steps:[S('Langkah 1: berat efektif & total per luas', `W' = γ(1−m)H + γ'mH = ${f(We)} kPa ; W = γ(1−m)H + γsat·mH = ${f(Wt)} kPa`), S('Langkah 2: tegangan di bidang gelincir', `σ' = W'·cos²β = ${f(sig)} kPa ; τ = W·sinβ·cosβ = ${f(tau)} kPa`), S('Langkah 3: FS', `FS = (c' + σ' tan φ')/τ = (${c} + ${f(sig)} × ${f(Math.tan(phi * D), 4)})/${f(tau)} = <mark>${f(FS)}</mark> → ${FS >= 1.3 ? 'aman' : FS >= 1 ? 'kritis' : 'LONGSOR'}`)]};}],
 ['Proktor: satu titik', () => {const V = pick([943, 944, 2124]), W = R(1600, 2050, 5) * (V > 1000 ? 2.25 : 1), w = R(6, 20, .5), gb = W / V, gd = gb / (1 + w / 100);
   return {q:`Silinder Proktor V = ${V} cm³. Berat tanah basah di silinder (W2 − W1) = ${f(W, 0)} g, kadar air ${f(w, 1)}%. Hitung γb dan γd.`, lab:'γd (g/cm³) =', a:gd,
   steps:[S('Langkah 1: γb', `γb = (W2 − W1)/V = ${f(W, 0)}/${V} = ${f(gb, 3)} g/cm³`), S('Langkah 2: γd', `γd = γb/(1 + w) = ${f(gb, 3)}/${f(1 + w / 100, 3)} = <mark>${f(gd, 3)} g/cm³</mark> (= ${f(gd * 9.81)} kN/m³)`)]};}],
 ['Heave dasar galian (artesis)', () => {const H = R(3, 8, .5), g = R(17, 19.5, .5), hp = R(.5, 3, .5), u = 9.81 * (H + hp), d = H - u / g;
   return {q:`Lempung tebal ${f(H, 1)} m (γsat = ${f(g, 1)} kN/m³) di atas pasir artesis. Piezometer di pasir menunjukkan air naik ${f(hp, 1)} m di atas permukaan tanah. Berapa kedalaman galian maksimum sebelum heave?`, lab:'d maks (m) =', a:d,
   steps:[S('Langkah 1: tekanan air di dasar lempung', `u = 9,81 × (${f(H, 1)} + ${f(hp, 1)}) = ${f(u)} kPa`), S('Langkah 2: syarat heave', `γsat(H − d) = u → ${f(g, 1)}(${f(H, 1)} − d) = ${f(u)}`), S('Langkah 3: d', `H − d = ${f(u / g, 3)} → d = <mark>${f(d)} m</mark>` + (d < 0 ? ' (negatif: tanpa digali pun sudah tidak aman!)' : ''))]};}]
];
let gi = 0, cur = null;
$('#gen-types').innerHTML = GEN.map((g, i) => `<button data-i="${i}">${esc(g[0])}</button>`).join('');
$('#gen-types').onclick = e => {const b = e.target.closest('button'); if (!b) return; gi = +b.dataset.i; newGen();};
function newGen(){
  cur = GEN[gi][1]();
  $$('#gen-types button').forEach((b, i) => b.classList.toggle('on', i === gi));
  $('#gen-title').textContent = GEN[gi][0];
  $('#gen-q').innerHTML = cur.q; $('#gen-lab').textContent = cur.lab; $('#gen-in').value = ''; $('#gen-v').textContent = '';
  $('#gen-steps').innerHTML = cur.steps.map(s => `<div class="step">${s}</div>`).join('');
  upGen();
}
function upGen(){const st = $$('#gen-steps .step'), n = st.filter(s => s.classList.contains('on')).length; $('#gen-next').textContent = n === 0 ? 'Lihat pembahasan' : n < st.length ? `Langkah berikutnya (${n}/${st.length})` : 'Selesai';}
$('#gen-next').onclick = () => {const s = $$('#gen-steps .step').find(s => !s.classList.contains('on')); if (s) s.classList.add('on'); upGen();};
$('#gen-all').onclick = () => {$$('#gen-steps .step').forEach(s => s.classList.add('on')); upGen();};
$('#gen-new').onclick = newGen;
const check = () => {
  const v = parseFloat($('#gen-in').value.replace(/\s/g, '').replace(',', '.')), el = $('#gen-v');
  if (isNaN(v)){el.textContent = 'Isi angka dulu'; el.className = 'verdict no'; return;}
  const ok = Math.abs(v - cur.a) <= Math.max(Math.abs(cur.a) * .02, 1e-12);
  el.textContent = ok ? 'Benar! ' + ` (${f(cur.a, Math.abs(cur.a) < .01 ? 6 : 3)})` : 'Belum tepat, coba lagi atau buka langkahnya';
  el.className = 'verdict ' + (ok ? 'ok' : 'no');
};
$('#gen-check').onclick = check;
$('#gen-in').addEventListener('keydown', e => {if (e.key === 'Enter') check();});
newGen();

show();
}
