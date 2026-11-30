# Reduksi Matriks dengan OBE

Aplikasi web interaktif untuk mengubah sebuah matriks ke **bentuk eselon baris (EB)** atau **eselon baris tereduksi (EBT)** menggunakan **Operasi Baris Elementer (OBE)**. Setiap langkah ditampilkan, lalu hasil akhirnya diperiksa terhadap syarat-syarat bentuk eselon.

Aplikasi ini murni HTML, CSS, dan JavaScript. Tidak ada framework, tidak ada `npm install`, dan tidak ada proses build.

## Daftar isi
1. [Latar belakang](#latar-belakang)
2. [Fitur](#fitur)
3. [Cara menjalankan](#cara-menjalankan)
4. [Struktur proyek](#struktur-proyek)
5. [Arsitektur program](#arsitektur-program)
6. [Konsep aljabar linier di dalam kode](#konsep-aljabar-linier-di-dalam-kode)
7. [Contoh penggunaan](#contoh-penggunaan)
8. [Batasan](#batasan)
9. [Pengembangan lanjutan](#pengembangan-lanjutan)

## Latar belakang
Reduksi baris adalah keterampilan dasar aljabar linier. Dengan reduksi baris kita dapat menyelesaikan sistem persamaan linier (SPL), menentukan rank matriks, dan menjadi dasar pencarian invers. Mengerjakannya secara manual mudah salah hitung, terutama bila muncul pecahan, dan sulit memeriksa di langkah mana kesalahan terjadi.

Aplikasi ini dibuat untuk membantu belajar: pengguna memasukkan matriks, memilih target (EB atau EBT), lalu melihat urutan OBE lengkap dengan alasan setiap langkah dan matriks setelah langkah itu.

## Fitur
- Input matriks fleksibel: 2 sampai 5 baris dan 2 sampai 6 kolom.
- Elemen boleh bilangan bulat, desimal (`0.5`), atau pecahan (`1/2`, `-3/4`).
- Dua target: **EB** dan **EBT**.
- Kode sederhana yang mudah dibaca pemula, dengan hasil ditampilkan sebagai pecahan.
- Langkah-langkah OBE lengkap, dengan baris yang berubah disorot.
- Ringkasan: matriks awal, matriks hasil, jumlah OBE, dan rank.
- Pemeriksaan otomatis syarat bentuk eselon.
- Contoh matriks dan contoh bawaan.
- Mode terang dan gelap, serta tampilan responsif untuk HP.

## Struktur proyek
```
reduksi-matriks/
├── index.html   # struktur halaman: beranda, panduan (input dan hasil), tentang
├── style.css    # tampilan, warna tema terang dan gelap, responsif
├── script.js    # seluruh logika: parsing, OBE, pemeriksaan, render
├── README.md
├── PANDUAN-MENJALANKAN.md   # langkah demi langkah untuk pemula
└── .gitignore
```

## Arsitektur program
Program berjalan sepenuhnya di browser dengan alur satu arah:

```
Input (buatGrid, bacaAngka)  →  Mesin OBE (reduksi)  →  Pemeriksa (periksaEselon)  →  Tampilan
```

`script.js` ditulis sederhana untuk pemula dan terbagi empat bagian:

| Bagian | Fungsi | Tugas |
|---|---|---|
| 1. Data | `CONTOH`, `BAWAAN` | Matriks contoh |
| 2. Tiga OBE | `tukarBaris()`, `kaliBaris()`, `tambahBaris()`, `rapikan()` | Satu fungsi untuk setiap jenis OBE, dan pembulatan hasil hitung |
| 3. Pengolahan | `reduksi()`, `periksaEselon()`, `keTeks()`, `matriksHTML()` | Eliminasi, pemeriksaan syarat eselon, serta mengubah angka dan matriks menjadi tampilan |
| 4. Tampilan | `bacaAngka()`, `buatGrid()`, `isiMatriks()`, `tampilkanLangkah()`, `pindahHalaman()` | Menghubungkan logika ke halaman. Bagian 1 sampai 3 tidak menyentuh halaman sama sekali |

### Alur algoritma `reduksi()`
Untuk setiap kolom, dengan `barisPivot` sebagai baris pivot berikutnya:
1. Cari baris dari `barisPivot` ke bawah yang entrinya bukan 0. Jika tidak ada, lanjut ke kolom berikutnya.
2. Jika barisnya bukan `barisPivot`, **tukar** (`tukarBaris`).
3. Jika pivot bukan 1, **kalikan** baris dengan `1/pivot` (`kaliBaris`).
4. **Nolkan** entri lain di kolom itu dengan `tambahBaris`: hanya di bawah pivot untuk EB, atau semua baris lain untuk EBT.
5. Naikkan `barisPivot`. Nilai akhirnya adalah **rank**.

Perhitungan memakai angka desimal biasa. `rapikan()` membulatkan ke 9 angka di belakang koma agar `0.9999999` menjadi `1`. `keTeks()` hanya mengubah angka menjadi pecahan saat ditampilkan, misalnya `-0.3333…` menjadi `−1/3`.

## Konsep aljabar linier di dalam kode

| Konsep | Penjelasan | Letak di kode |
|---|---|---|
| Operasi Baris Elementer | Menukar dua baris, mengalikan baris dengan skalar tak nol, menambah kelipatan satu baris ke baris lain | `tukarBaris()`, `kaliBaris()`, `tambahBaris()` |
| Eliminasi Gauss | Membentuk eselon baris dengan menolkan entri di bawah pivot | `reduksi(m, false)` |
| Eliminasi Gauss-Jordan | Menolkan entri di atas dan di bawah pivot sehingga diperoleh EBT | `reduksi(m, true)` (parameter `targetEBT`) |
| Pivot | Entri tak nol pertama yang dijadikan 1 | `barisPivot`, langkah 3 di `reduksi()` |
| Rank matriks | Banyaknya pivot, atau baris tak nol pada bentuk eselon | nilai `rank` dari `reduksi()` |
| Syarat eselon baris | Pivot 1, baris nol di bawah, pivot bergeser ke kanan, entri di bawah pivot nol | `periksaEselon()` (empat pemeriksaan pertama) |
| Syarat eselon tereduksi | Tambahan: entri di atas pivot juga nol | `periksaEselon()` (pemeriksaan kelima, saat target EBT) |

## Lokasi kode (file `script.js`)

| Bagian | Fungsi / blok | Baris |
|---|---|---|
| Data contoh | `CONTOH`, `BAWAAN` | 6–7 |
| Pembulatan dan salin matriks | `rapikan()`, `salin()` | 11–12 |
| OBE 1: tukar baris | `tukarBaris()` | 14–16 |
| OBE 2: kalikan baris | `kaliBaris()` | 17–19 |
| OBE 3: tambah kelipatan baris | `tambahBaris()` | 20–22 |
| Angka menjadi pecahan untuk tampilan | `keTeks()` | 25–33 |
| Algoritma reduksi | `reduksi()` | 36–72 |
| Langkah 1: cari pivot | di dalam `reduksi()` | 43–48 |
| Langkah 2: tukar baris | di dalam `reduksi()` | 49–53 |
| Langkah 3: pivot jadi 1 | di dalam `reduksi()` | 54–59 |
| Langkah 4: nolkan entri lain (EB atau EBT) | di dalam `reduksi()` | 60–68 |
| Pindah ke pivot berikutnya dan hitung rank | `barisPivot++` dan `return` | 69–71 |
| Pemeriksaan syarat eselon | `periksaEselon()` | 74–95 |
| Menggambar matriks | `matriksHTML()` | 97–100 |
| Menghubungkan ke halaman | `bacaAngka()`, `buatGrid()`, `isiMatriks()`, `tampilkanLangkah()`, pengendali tombol, `pindahHalaman()` | 102–171 |

Nomor baris mengikuti `script.js` apa adanya. Jika file diubah, nomornya ikut bergeser.

## Contoh penggunaan
Matriks `[[1,2,3],[4,5,6],[7,8,9]]` dengan target **EB** menghasilkan 4 OBE:

1. `R2 ← R2 − 4·R1`
2. `R3 ← R3 − 7·R1`
3. `R2 ← (−1/3)·R2`
4. `R3 ← R3 + 6·R2`

Hasil akhirnya `[[1,2,3],[0,1,2],[0,0,0]]` dengan **rank = 2**, karena baris ketiga menjadi baris nol.

## Batasan
- Ukuran matriks dibatasi 2 sampai 5 baris dan 2 sampai 6 kolom agar langkah tetap mudah dibaca.
- Perhitungan memakai angka desimal dibulatkan 9 angka di belakang koma. Untuk matriks latihan hasilnya tepat, tetapi untuk angka yang sangat besar atau sangat kecil bisa muncul galat pembulatan.
- Matriks diperlakukan sebagai matriks umum. Aplikasi tidak memisahkan bagian koefisien dan konstanta pada SPL.

