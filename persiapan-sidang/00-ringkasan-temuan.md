# 00 — Ringkasan Temuan (sudut pandang penguji)

Tanggal audit: 8 Desember 2026. Semua rujukan baris mengacu ke kondisi repo pada commit `c6991284`.
Tanda bukti: **[Terverifikasi]** cocok dengan data, **[Kemungkinan]** didukung bukti tidak langsung, **[Spekulatif]** belum ada bukti.

## Peta repo yang dipakai

| Isi | Lokasi |
|---|---|
| Buku TA (LaTeX) | `buku_ta/buku/main.tex`, bab di `buku_ta/buku/bagian/0*.tex`, PDF `buku_ta/buku/main.pdf` (117 hlm.) |
| Kode training | `src/training.py` (448 baris) |
| Notebook | `experiments/notebooks/` (01 EDA, 02 prapemrosesan & split, 03 tokenisasi, 08 training v2, 09 evaluasi v2, 10–11 run pembanding, `hasil_bab4`, `eksploratif_tambahan`, `gambar_buku`, `rancangan_pengujian`) |
| Rencana analisis (pra-registrasi) | `experiments/RENCANA_ANALISIS.md` (commit `8acb8adf`) |
| Data split | `data/split_v2/{train,val,test}.parquet` |
| Hasil run | `data/training_v2/full/{runs.csv,history.csv,final_configs.csv,test_sealed/}` |
| Tabel hasil | `data/processed/tables/bab4_*.csv`, `data/test_results_v2/*.csv` |
| Referensi | `references/*.pdf` (34 PDF) |
| Slide | **tidak ditemukan** di repo |

Eksperimen versi lama (`data/split`, `data/split_full`, `data/test_results*`, notebook 04–07) adalah eksperimen awal yang sudah diungkap di Subbab 3.5.3.

## Yang sudah kuat (jangan dibongkar)

- **Angka buku = data.** Lampiran A (192 run), tabel skor kedua kandidat learning rate (480 angka), tabel biaya (144 angka), tabel uji Skenario 1–4 (54 baris, termasuk nilai p, seed searah, dan kata keputusan) dicocokkan dengan skrip ke CSV: **0 beda**. 30 klaim kunci di Abstrak, Bab 1, Bab 4, dan Bab 5 juga cocok (lihat `01-audit-angka.md`). [Terverifikasi]
- **Anti-kebocoran dibuktikan kode.** Pengelompokan comment–parent dengan *connected components* (`02_preprocessing.ipynb` sel 22) dan `assert` nol irisan untuk pasangan, kunci comment, kunci parent, `raw_idx`, dan `group_id` antar-split (sel 25). [Terverifikasi]
- **Data uji dikunci.** Learning rate dikunci otomatis (`08_training_v2.ipynb` sel 14) dan di-commit (`876afcec`) sebelum skor uji dihitung di notebook 09. [Terverifikasi]
- **Setup sama untuk semua konfigurasi.** `src/training.py:23–35` (batch 32, warmup 10%, weight decay 0,01, clip 1,0), `03_tokenization.ipynb` sel 2 (`MAX_LEN = 256`), dan pemotongan parent yang identik untuk early dan late fusion (sel 10). [Terverifikasi]
- **Penyimpangan dari rencana diungkap** (`03-perancangan-sistem.tex:1245`), termasuk eksperimen awal (`:1146–1148`), batas 0,5 yang ditentukan sendiri (`:1243`), dan learning rate yang berbeda antar-konfigurasi (`:1142`).

**Tidak ada temuan KRITIS.** Tidak ada angka yang salah dan tidak ada kesimpulan yang gugur oleh data.

---

## Temuan, urut dari yang paling berbahaya

### 1. MAYOR — Klaim "level semua sudah datar dari epoch 2 ke 3" menyembunyikan dua arah yang berlawanan [Terverifikasi]
- **Lokasi:** `buku_ta/buku/bagian/03-perancangan-sistem.tex:995` (Subbab 3.5.1); berkaitan dengan Saran `05-kesimpulan-dan-saran.tex:33`.
- **Bukti:** `data/processed/tables/bab4_naik_epoch.csv` menggabungkan kedua model: rata-rata +0,00 dan −0,02 poin (8/18 dan 9/18 run naik). Kalau dipisah per model (dihitung ulang dari `data/training_v2/full/history.csv`, seed 42–44):

  | Model, level semua | 2×10⁻⁵ | 3×10⁻⁵ |
  |---|---|---|
  | RoBERTa | **+0,26** (8/9 run naik) | **+0,32** (9/9) |
  | DistilBERT | **−0,26** (0/9) | **−0,37** (0/9) |

  Pada 120 run final, epoch terbaik RoBERTa adalah epoch 3 pada **58 dari 60 run**. DistilBERT level semua selalu terbaik di epoch 2 (15/15). Sumber: `data/processed/tables/bab4_semua_run.csv`, kolom `best_epoch`.
- **Kenapa diserang:** penguji bisa bilang "RoBERTa Anda belum konvergen, jadi perbandingan RoBERTa vs DistilBERT dan level semua vs level beku tidak adil." Kata "datar" terlihat menutupi hal itu.
- **Dampak pada kesimpulan [Kemungkinan]:** RoBERTa level semua, 6, dan 3 naik dengan besar yang mirip (+0,26 sampai +0,38; level 0 +0,14 dan +1,40). Jadi selisih level semua vs level 6 pada RoBERTa kemungkinan tidak banyak berubah. Selisih RoBERTa vs DistilBERT kemungkinan **membesar** jika epoch ditambah, bukan mengecil. Ini belum diuji.
- **Usulan:** lihat `04-usulan-revisi-buku.md` R1. Angka per model belum ada di notebook, jadi **tambahkan dulu sel di `rancangan_pengujian.ipynb`**, baru masukkan ke buku.

### 2. MAYOR — Rancangan disusun setelah melihat skor uji eksperimen awal [Terverifikasi, sudah diungkap]
- **Lokasi:** `03-perancangan-sistem.tex:1146–1148`.
- **Kenapa diserang:** ini celah *garden of forking paths*: penguji bisa bertanya apakah pilihan desain dipengaruhi hasil uji lama.
- **Yang sudah menutupi:** rencana v2 di-commit sebelum data uji v2 dibuka; 10.071 pasangan uji yang pernah menjadi data uji eksperimen awal sudah dikeluarkan dan skornya dihitung ulang (berubah −0,05 sampai +0,07, urutan 24 konfigurasi dan arah 51 perbandingan tetap).
- **Usulan:** tidak perlu revisi buku. Siapkan jawaban jujur (bank pertanyaan Q-KBC-3).

### 3. MAYOR — Daya uji dengan 5 seed dan batas setara 0,5 poin yang ditentukan sendiri [Terverifikasi, sudah diungkap]
- **Lokasi:** `03-perancangan-sistem.tex:1233` (Shapiro 1/51), `:1243` (batas 0,5; 5/11/24 pasangan setara pada batas 0,3/0,5/1,0), `05-kesimpulan-dan-saran.tex:18`.
- **Kenapa diserang:** "n = 5 terlalu kecil", "kenapa 0,5, bukan 0,3?", "kesetaraan pada n = 5 itu lemah".
- **Usulan:** tidak perlu revisi; jawaban ada di bank pertanyaan kategori Uji Statistik. Pertimbangkan satu kalimat tambahan yang menyebut bahwa selisih rata-rata dalam poin adalah *effect size* mentah yang dipakai (R6).

### 4. MAYOR — Perbandingan yang tidak murni satu faktor [Terverifikasi, sudah diungkap]
- **Skenario 3:** head late fusion 2.361.602 parameter vs 592.130 (`04-hasil-dan-analisis.tex:703`, `03-perancangan-sistem.tex:804`). Learning rate berbeda pada sebagian perbandingan (tabel learning rate per skenario di Bab 4).
- **Skenario 4:** data pralatih, tokenizer, dan head RoBERTa vs DistilBERT berbeda (`03-perancangan-sistem.tex:806`, `05-kesimpulan-dan-saran.tex:14`).
- **Level 6 tidak setara maknanya:** pada DistilBERT, level 6 hanya membekukan embedding (`04-hasil-dan-analisis.tex:426`).
- **Usulan:** abstrak perlu sedikit diperjelas (R2); selebihnya cukup jawaban.

### 5. MINOR — Kalimat abstrak "melatih hanya 6 layer teratas" ambigu untuk DistilBERT [Terverifikasi]
- **Lokasi:** `00-abstrak.tex:3`, `00-abstract.tex:3`.
- **Masalah:** DistilBERT hanya punya 6 layer. Jadi pada DistilBERT, "6 layer teratas" berarti semua layer dilatih dan hanya embedding yang dibekukan. Penguji yang teliti akan bilang klaim penghematan untuk DistilBERT nyaris trivial.
- **Usulan:** R2.

### 6. MINOR — Kalimat penutup abstrak bisa dibaca "early fusion hanya lebih murah jika encoder tidak dibekukan" [Terverifikasi]
- **Lokasi:** `00-abstrak.tex:3` (kalimat terakhir).
- **Fakta:** early fusion lebih murah di **semua** konfigurasi (`data/processed/tables/bab4_biaya_fusion.csv`: rasio waktu 1,63–1,94×). Yang bersyarat adalah manfaat skornya.
- **Usulan:** R3.

### 7. MINOR — Halaman depan masih kosong
- `00-daftar-istilah.tex` (1 placeholder), `00-kata-pengantar.tex` (1), `00-ucapan-terima-kasih.tex` (1).
- Daftar Istilah bisa diisi dari `03-glosarium.md`. Kata Pengantar dan Ucapan Terima Kasih harus ditulis sendiri.

### 8. MINOR — Judul belum konsisten
- Brief audit ini menyebut judul "Pengaruh Pembekuan **Lapisan** dan **Komentar Induk** terhadap **Kinerja** …", sedangkan buku memakai "Pembekuan **Layer** dan **Parent Comment** terhadap **Performa** …" (`buku_ta/buku/main.tex:41`).
- Kalau judul diganti ke bahasa Indonesia, isi buku yang memakai "layer" dan "parent comment" ratusan kali harus diberi padanan dan penjelasan. Putuskan satu versi sebelum sidang.

### 9. MINOR — Effect size standar, CI t-test, dan Kendall's W tidak dilaporkan [Terverifikasi, sebagian sudah diungkap]
- Kendall's W sudah diungkap sebagai tidak dilaporkan (`03-perancangan-sistem.tex:1245`). Yang dilaporkan sebagai ukuran besar efek adalah selisih rata-rata dalam poin macro-F1 dan rentang bootstrap. Itu sah, tetapi sebutkan secara eksplisit (R6).

### 10. MINOR — 12 referensi lebih dari 5 tahun
- Vaswani 2017, Conneau 2017, Lakens 2017, Khodak 2018, Dror 2018, Devlin 2019, Liu 2019, Sanh 2019, Kumar 2020, Wolf 2020, Hutto 2014, Demšar 2006 (`buku_ta/buku/referensi.bib`).
- Semuanya sumber primer (model, data, alat, atau metode yang dipakai). Pertahankan dan siapkan jawaban.

### 11. MINOR — Batas pengukuran biaya [Terverifikasi, sudah diungkap]
- Latensi diukur sekali per run (median 1.000 data validasi, batch 1, BF16, tanpa tokenisasi; `src/training.py:211–234`). Memori = `max_memory_allocated` (`src/training.py:350`), bukan memori total GPU. Satu GPU RTX 5070 Ti. Semua sudah ditulis di `03-perancangan-sistem.tex:1167–1171`.

### 12. KOSMETIK — Istilah asing tidak dicetak miring secara konsisten
- Hanya sebagian yang miring (misalnya `\textit{early fusion}` sekali di Bab 3), sedangkan "training", "layer", dan "comment" tidak.
- Aturan FIF soal ini **TIDAK TERVERIFIKASI** (pedoman tidak ada di repo). Tanyakan ke pembimbing; kalau wajib miring, pakai makro agar konsisten.

---

## 5 hal yang harus dikerjakan sebelum sidang

1. **Perbaiki klaim "level semua sudah datar"** (temuan 1): buat sel notebook per model, revisi Bab 3, dan perbarui saran epoch. Ini satu-satunya kalimat yang bisa dituduh menutupi hasil.
2. **Perjelas dua kalimat abstrak** (temuan 5 dan 6): makna level 6 pada DistilBERT dan syarat early fusion.
3. **Latih jawaban empat serangan utama:** eksperimen awal, n = 5 seed dengan batas 0,5, konfon head/learning rate pada late fusion, dan RoBERTa yang belum konvergen. Semuanya ada di `02-bank-pertanyaan.md` dan `05-latihan-simulasi.md`.
4. **Isi halaman depan** (Daftar Istilah dari `03-glosarium.md`, Kata Pengantar, Ucapan Terima Kasih) dan **putuskan judul final**.
5. **Hafalkan angka inti** (lihat ringkasan angka di awal `02-bank-pertanyaan.md`), termasuk mana yang hanya berlaku pada RoBERTa.
