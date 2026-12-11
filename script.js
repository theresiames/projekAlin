// Reduksi Matriks dengan OBE (versi sederhana untuk pemula)
// Matriks = array dua dimensi: m[baris][kolom]
const $ = s => document.querySelector(s);

// ---------- 1. DATA ----------
const CONTOH = [[[1,1,2,9],[2,4,-3,1],[3,6,-5,0]], [[1,2,3],[4,5,6],[7,8,9]]];
const BAWAAN = [CONTOH[1], [[2,1,-1,8],[-3,-1,2,-11],[-2,1,2,-3]], [[2,1,1],[1,3,2],[1,0,0]], [[1,2,3],[2,4,6],[1,1,1]]];
let jumlahBaris = 3, jumlahKolom = 3, daftarLangkah = [], tampilSampai = 3;

// ---------- 2. TIGA OBE ----------
function rapikan(x) { return Math.round(x * 1e9) / 1e9 + 0; } // 0.9999999 jadi 1, -0 jadi 0
function salin(m) { return m.map(b => b.slice()); }

function tukarBaris(m, i, j) {            // OBE 1: Ri <-> Rj
  const s = m[i]; m[i] = m[j]; m[j] = s;
}
function kaliBaris(m, i, k) {             // OBE 2: Ri <- k * Ri
  for (let c = 0; c < m[i].length; c++) m[i][c] = rapikan(m[i][c] * k);
}
function tambahBaris(m, i, j, k) {        // OBE 3: Ri <- Ri + k * Rj
  for (let c = 0; c < m[i].length; c++) m[i][c] = rapikan(m[i][c] + k * m[j][c]);
}

// ---------- 3. PENGOLAHAN ----------
function keTeks(x) {                      // angka -> teks, desimal ditampilkan sebagai pecahan
  if (Number.isInteger(x)) return String(x).replace('-', '−');
  for (let d = 2; d <= 100; d++) {
    const n = x * d;
    if (Math.abs(n - Math.round(n)) < 1e-7)
      return (n < 0 ? '−' : '') + '<span class="fr"><b>' + Math.abs(Math.round(n)) + '</b><span>' + d + '</span></span>';
  }
  return String(Math.round(x * 10000) / 10000).replace('-', '−');
}
function R(n) { return 'R<sub>' + n + '</sub>'; }

function reduksi(awal, targetEBT) {       // targetEBT salah = EB, benar = EBT
  const m = salin(awal), langkah = [];
  const jmlBaris = m.length, jmlKolom = m[0].length;
  let barisPivot = 0;                     // baris tempat pivot berikutnya

  for (let kolom = 0; kolom < jmlKolom; kolom++) {
    if (barisPivot >= jmlBaris) break;
    // 1. cari baris yang entrinya bukan 0
    let ketemu = -1;
    for (let b = barisPivot; b < jmlBaris; b++) {
      if (m[b][kolom] !== 0) { ketemu = b; break; }
    }
    if (ketemu === -1) continue;          // kolom ini tidak punya pivot
    // 2. tukar jika perlu
    if (ketemu !== barisPivot) {
      tukarBaris(m, barisPivot, ketemu);
      langkah.push({ op: R(barisPivot + 1) + ' ↔ ' + R(ketemu + 1), ket: 'Menukar baris agar pivot kolom ' + (kolom + 1) + ' ada di baris ' + (barisPivot + 1) + '.', m: salin(m), sorot: [barisPivot, ketemu] });
    }
    // 3. pivot jadi 1
    const pivot = m[barisPivot][kolom];
    if (pivot !== 1) {
      kaliBaris(m, barisPivot, 1 / pivot);
      langkah.push({ op: R(barisPivot + 1) + ' ← (' + keTeks(1 / pivot) + ') · ' + R(barisPivot + 1), ket: 'Membuat pivot baris ' + (barisPivot + 1) + ' menjadi 1.', m: salin(m), sorot: [barisPivot] });
    }
    // 4. nolkan entri lain di kolom ini (EB: di bawah saja, EBT: atas dan bawah)
    const mulai = targetEBT ? 0 : barisPivot + 1;
    for (let b = mulai; b < jmlBaris; b++) {
      if (b === barisPivot || m[b][kolom] === 0) continue;
      const k = -m[b][kolom];
      tambahBaris(m, b, barisPivot, k);
      const tanda = k < 0 ? '−' : '+', besar = Math.abs(k);
      langkah.push({ op: R(b + 1) + ' ← ' + R(b + 1) + ' ' + tanda + ' ' + (besar === 1 ? '' : '(' + keTeks(besar) + ') · ') + R(barisPivot + 1), ket: (b > barisPivot ? 'Menghilangkan entri di bawah' : 'Menghilangkan entri di atas') + ' pivot kolom ' + (kolom + 1) + '.', m: salin(m), sorot: [b] });
    }
    barisPivot++;                         // pivot berikutnya, jumlahnya = rank
  }
  return { hasil: m, langkah: langkah, rank: barisPivot };
}

function periksaEselon(m, targetEBT) {    // mengembalikan daftar [teks, lolos?]
  const p = m.map(b => b.findIndex(x => x !== 0)); // posisi pivot tiap baris (-1 = baris nol)
  const hasil = [];
  hasil.push(['Baris utama (pivot) berisi 1', m.every((b, i) => p[i] === -1 || b[p[i]] === 1)]);
  let adaNol = false, nolDiBawah = true;
  for (const x of p) { if (x === -1) adaNol = true; else if (adaNol) nolDiBawah = false; }
  hasil.push(['Baris nol berada di bawah baris utama', nolDiBawah]);
  let ke_kanan = true;
  for (let i = 1; i < m.length; i++) if (p[i] !== -1 && p[i - 1] !== -1 && p[i] <= p[i - 1]) ke_kanan = false;
  hasil.push(['Setiap pivot bergeser ke kanan', ke_kanan]);
  let bawahNol = true, atasNol = true;
  for (let i = 0; i < m.length; i++) {
    if (p[i] === -1) continue;
    for (let k = 0; k < m.length; k++) {
      if (k > i && m[k][p[i]] !== 0) bawahNol = false;
      if (k < i && m[k][p[i]] !== 0) atasNol = false;
    }
  }
  hasil.push(['Entri di bawah pivot bernilai 0', bawahNol]);
  if (targetEBT) hasil.push(['Entri di atas pivot bernilai 0 (untuk EBT)', atasNol]);
  return hasil;
}

function matriksHTML(m, sorot = []) {
  return '<span class="mat" style="grid-template-columns:repeat(' + m[0].length + ',auto)">' +
    m.map((b, i) => b.map(x => '<span class="' + (sorot.includes(i) ? 'h' : '') + '">' + keTeks(x) + '</span>').join('')).join('') + '</span>';
}

// @@DOM ---------- 4. TAMPILAN (menghubungkan ke halaman) ----------
function bacaAngka(teks) {                // "3", "0.5", "-1/2" -> angka, salah -> null
  teks = teks.trim().replace('−', '-');
  if (teks.includes('/')) {
    const [a, b] = teks.split('/').map(Number);
    return (isNaN(a) || isNaN(b) || b === 0) ? null : a / b;
  }
  return (teks === '' || isNaN(Number(teks))) ? null : Number(teks);
}
function buatGrid(isi) {
  const g = $('#mgrid');
  jumlahBaris = +$('#rows').value; jumlahKolom = +$('#cols').value;
  g.style.gridTemplateColumns = 'repeat(' + jumlahKolom + ',minmax(44px,1fr))';
  g.innerHTML = '';
  for (let i = 0; i < jumlahBaris; i++) for (let j = 0; j < jumlahKolom; j++) {
    const e = document.createElement('input');
    e.type = 'text'; e.dataset.i = i; e.dataset.j = j;
    e.setAttribute('aria-label', 'Baris ' + (i + 1) + ' kolom ' + (j + 1));
    e.value = (isi && isi[i] && isi[i][j] !== undefined) ? isi[i][j] : (i === j ? 1 : 0);
    g.appendChild(e);
  }
}
function isiMatriks(m) { $('#rows').value = m.length; $('#cols').value = m[0].length; buatGrid(m); }
function tampilkanLangkah() {
  $('#steps').innerHTML = daftarLangkah.slice(0, tampilSampai).map((s, i) =>
    '<div class="step"><span class="n">' + (i + 1) + '</span><div class="t"><b>' + s.op + '</b><small>' + s.ket + '</small></div>' + matriksHTML(s.m, s.sorot) + '</div>'
  ).join('') || '<p>Matriks sudah dalam bentuk yang diminta, tidak ada OBE yang diperlukan.</p>';
  $('#more').style.display = tampilSampai >= daftarLangkah.length ? 'none' : '';
}

for (let i = 2; i <= 5; i++) $('#rows').add(new Option(i, i, i == 3, i == 3));
for (let i = 2; i <= 6; i++) $('#cols').add(new Option(i, i, i == 3, i == 3));
$('#rows').onchange = $('#cols').onchange = () => buatGrid();
$('#pre').onchange = e => { if (e.target.value !== '') isiMatriks(BAWAAN[+e.target.value]); e.target.value = ''; };
$('#exs').innerHTML = CONTOH.map((m, i) => '<div class="exc">' + matriksHTML(m) + '<br><button class="ghost" data-e="' + i + '">Gunakan contoh</button></div>').join('');
$('#exs').onclick = e => { const b = e.target.closest('[data-e]'); if (b) isiMatriks(CONTOH[+b.dataset.e]); };

$('#go').onclick = () => {
  const awal = []; $('#err').textContent = '';
  for (let i = 0; i < jumlahBaris; i++) {
    awal.push([]);
    for (let j = 0; j < jumlahKolom; j++) {
      const angka = bacaAngka(document.querySelector('input[data-i="' + i + '"][data-j="' + j + '"]').value);
      if (angka === null) { $('#err').textContent = 'Isi baris ' + (i + 1) + ' kolom ' + (j + 1) + ' belum valid. Gunakan bilangan bulat, desimal, atau pecahan seperti 1/2.'; return; }
      awal[i].push(angka);
    }
  }
  const ebt = document.querySelector('input[name=tg]:checked').value === 'ebt';
  const r = reduksi(awal, ebt);
  daftarLangkah = r.langkah; tampilSampai = 3;
  $('#m0').innerHTML = matriksHTML(awal); $('#m1').innerHTML = matriksHTML(r.hasil);
  $('#nobe').textContent = r.langkah.length; $('#rank').textContent = r.rank;
  $('#chk').innerHTML = periksaEselon(r.hasil, ebt).map(([t, ok]) => '<li><span class="ic ' + (ok ? '' : 'no') + '">' + (ok ? '✓' : '✕') + '</span>' + t + '</li>').join('');
  tampilkanLangkah();
  $('#inputView').style.display = 'none'; $('#resView').style.display = 'block'; scrollTo(0, 0);
};
$('#back').onclick = () => { $('#resView').style.display = 'none'; $('#inputView').style.display = 'block'; };
$('#more').onclick = () => { tampilSampai += 3; tampilkanLangkah(); };
$('#theme').onclick = () => {
  const d = document.documentElement;
  const gelap = d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  d.dataset.theme = gelap ? 'light' : 'dark';
};
function pindahHalaman() {
  const h = (location.hash || '#beranda').slice(1);
  const v = ['beranda', 'materi', 'panduan', 'tentang'].includes(h) ? h : 'beranda';
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  document.querySelectorAll('.links a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
}
addEventListener('hashchange', pindahHalaman); pindahHalaman(); buatGrid();
