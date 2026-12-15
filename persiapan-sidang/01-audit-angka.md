# 01 — Audit Angka: Buku vs Data

Cara cek: skrip ringan membaca CSV hasil lalu membandingkannya dengan teks LaTeX. Tidak ada training ulang. Lokasi buku memakai format `file:baris` di `buku_ta/buku/bagian/`.

## A. Pencocokan tabel utuh (otomatis, per angka)

| Bagian buku | Isi | Sumber data | Hasil |
|---|---|---|---|
| Lampiran A (`06-lampiran.tex`, mulai baris 4) | 192 run: epoch terbaik, macro-F1 validasi, accuracy, precision, recall, F1, macro-F1 | `data/processed/tables/bab4_semua_run.csv` (kelompok `utama`) | 192/192 baris cocok |
| Tabel 4.2–4.3 (`04-hasil-dan-analisis.tex:113` dst.) | skor kedua kandidat learning rate, rata-rata ± simpangan baku 5 metrik | `data/processed/tables/bab4_skor_kedua_lr.csv` | 480/480 angka cocok |
| Tabel biaya (`tab:biaya`) | waktu/epoch, memori, latensi ± sd, 24 konfigurasi | `data/processed/tables/bab4_biaya.csv` | 144/144 angka cocok |
| Tabel uji Skenario 1–4 (`tab:uji-s1`…`s4`) | selisih, rentang bootstrap, seed searah, p t-test (Holm), p TOST (Holm), kata keputusan | `data/processed/tables/bab4_skenario{1,2,3,4}.csv` | 54/54 baris cocok |

## B. Klaim kunci di teks

| Klaim di buku | Lokasi | Nilai di buku | Nilai di data | Sumber data | Status |
|---|---|---|---|---|---|
| Macro-F1 tertinggi (RoBERTa early, level semua) | `00-abstrak.tex:3`, `04-hasil-dan-analisis.tex:236` | 79,38 | 79,38 | `bab4_skor.csv` baris roberta/early/all | Cocok |
| RoBERTa early level 6 | `05-kesimpulan-dan-saran.tex:20` | 79,35 | 79,35 | `bab4_skor.csv` | Cocok |
| DistilBERT early level semua | `04:249`, `05:20` | 77,32 | 77,32 | `bab4_skor.csv` | Cocok |
| Rentang macro-F1 level semua/6/3 | `04:236` | 76,01–79,38 | 76,01–79,38 | `bab4_skor.csv` | Cocok |
| Rentang macro-F1 level 0 | `04:236` | 64,73–68,35 | 64,73–68,35 | `bab4_skor.csv` | Cocok |
| S1 selisih semua − level 6 | `04:413`, `05:8` | −0,03 sampai 0,16 | −0,03 sampai 0,16 | `bab4_skenario1.csv` level 6 | Cocok |
| S1: RoBERTa comment & late level 6 "semua lebih baik" | `04:413`, `05:8` | 0,13 dan 0,16 | 0,13 dan 0,16 | `bab4_skenario1.csv` (lebih = True) | Cocok |
| S1 selisih semua − level 3 | `04:415`, `05:8` | 0,25–0,64 | 0,25–0,64 | `bab4_skenario1.csv` | Cocok |
| S1 selisih semua − level 0 | `04:417`, `05:8` | 8,13–14,21 | 8,13–14,21 | `bab4_skenario1.csv` | Cocok |
| Hemat waktu training RoBERTa level 6 | `00-abstrak.tex:3`, `04:488`, `05:8` | 35,0–40,1% | 35,0–40,1% | `bab4_hemat_pembekuan.csv` | Cocok |
| Hemat memori RoBERTa level 6 | `04:488`, `05:8` | 47,1–48,1% | 47,1–48,1% | `bab4_hemat_pembekuan.csv` | Cocok |
| Hemat waktu DistilBERT level 6 | `04:488`, `05:8` | 7,4–11,4% | 7,4–11,4% | `bab4_hemat_pembekuan.csv` | Cocok |
| Hemat waktu level 0 | `05:20` | 57,1–66,3% | 57,1–66,3% | `bab4_hemat_pembekuan.csv` | Cocok |
| Perubahan latensi semua → level beku | `04:488`, `05:8`, `05:20` | −5,0% sampai +10,2% | −5,0% sampai +10,2% | `bab4_hemat_pembekuan.csv` kolom `ubah_latensi` | Cocok |
| S2 kenaikan karena parent (level semua/6/3) | `00-abstrak.tex:3`, `04:578`, `04:699` | 0,70–1,40 | 0,70–1,40 | `bab4_skenario2.csv` | Cocok |
| S2 level 0 early (RoBERTa / DistilBERT) | `05:10` | −2,05 / −3,62 | −2,05 / −3,62 | `bab4_skenario2.csv` | Cocok |
| S2 level 0 late RoBERTa | `04:587`, `05:10` | +0,35 | +0,35 | `bab4_skenario2.csv` | Cocok |
| Tambahan waktu training early fusion | `04:638`, `05:10` | 2,8–4,3% | 2,8–4,3% | `bab4_biaya_parent.csv` | Cocok |
| Tambahan waktu training late fusion | `04:638`, `05:10` | 67,1–100,7% | 67,1–100,7% | `bab4_biaya_parent.csv` | Cocok |
| Tambahan latensi late fusion | `04:638`, `05:10` | 72,9–105,9% | 72,9–105,9% | `bab4_biaya_parent.csv` | Cocok |
| S3 early lebih baik, RoBERTa level semua/6/3 | `04:819`, `05:12` | 0,28–0,52 | 0,28–0,52 | `bab4_skenario3.csv` | Cocok |
| S3 level 0 late lebih baik (RoBERTa / DistilBERT) | `04:747`, `05:12` | 2,40 / 3,47 | 2,40 / 3,47 | `bab4_skenario3.csv` | Cocok |
| S3 DistilBERT level 3 late lebih tinggi | `04:819`, `05:12` | 0,32 | 0,32 | `bab4_skenario3.csv` | Cocok |
| Rasio waktu training late/early | `04:784`, `05:12` | 1,63–1,94× | 1,63–1,94× | `bab4_biaya_fusion.csv` | Cocok |
| Rasio latensi late/early | `04:784`, `05:12` | 1,75–2,07× | 1,75–2,07× | `bab4_biaya_fusion.csv` | Cocok |
| S4 RoBERTa − DistilBERT, level 6 dan 3 | `00-abstrak.tex:3`, `01-pendahuluan.tex:54`, `04:864` | 1,43–2,07 | 1,43–2,07 | `bab4_skenario4.csv` | Cocok |
| S4 tambahan, level semua | `04:959`, `05:14` | 1,60–2,06 | 1,60–2,06 | `bab4_skenario4.csv` | Cocok |
| Skor DistilBERT / RoBERTa (level semua/6/3) | `04:864`, `05:14` | 97,39–98,18% | 97,39–98,18% | `bab4_biaya_model.csv` | Cocok |
| Latensi DistilBERT vs RoBERTa (early, semua) | `05:20` | 8,08 vs 16,15 ms | 8,08 vs 16,15 ms | `bab4_biaya.csv` | Cocok |
| Waktu training RoBERTa early: level 6 vs semua | `05:20` | 40,0% lebih singkat | 40,0% | `bab4_hemat_pembekuan.csv` | Cocok |
| Jumlah keputusan lebih baik, semua 5/5 seed searah | `04:994` | 45 | 42 uji utama + 3 uji tambahan = 45 | `bab4_skenario1–4.csv` | Cocok |
| Total jam training 192 run | `03:586`, `03:995` | 149,5 jam | 111,78 + 37,72 = 149,5 | `bab4_jumlah_run.csv` | Cocok |
| **"Level semua sudah datar" (epoch 2 → 3)** | `03-perancangan-sistem.tex:995` | datar | gabungan: +0,00 / −0,02; RoBERTa **+0,26 / +0,32**; DistilBERT **−0,26 / −0,37** | `bab4_naik_epoch.csv` (gabungan); per model dihitung dari `data/training_v2/full/history.csv` | **Angka cocok, tetapi menyesatkan** (lihat temuan 1) |

## C. Angka data (Bab 3)

| Klaim | Lokasi | Nilai | Sumber | Status |
|---|---|---|---|---|
| Data mentah | `03:551`, Gambar 3.1 | 1.010.826 | `02_preprocessing.ipynb` sel 31 (`n_raw`) | Cocok |
| Setelah dibersihkan | `03:551` | 1.000.864 (dibuang 9.962 = 0,99%) | `02_preprocessing.ipynb` sel 31 (`n_after_cleaning`) | Cocok |
| Split latih / validasi / uji | Tabel 3.13 | 800.788 / 100.103 / 99.973 | `02_preprocessing.ipynb` sel 31 | Cocok |
| Jumlah kelompok, kelompok terbesar, batas besar | `03:584` | 904.074; 36.065 (3,60%); 5.004 | `02_preprocessing.ipynb` sel 22 | Cocok |
| Irisan antar-split | `03:611` | 0 | `02_preprocessing.ipynb` sel 25 (`assert`) | Cocok |
| Akun yang sama di latih dan uji | `03:634` | 92,73% comment uji | `rancangan_pengujian.ipynb` (92.705 / 99.973) | Cocok |
| Teks berganti peran | `03:626` | 2.586 (2,59%) | `rancangan_pengujian.ipynb`, `09_evaluasi_v2.ipynb` | Cocok |
| Data uji yang pernah jadi uji eksperimen awal | `03:1148` | 10.071 | `gambar_buku.ipynb` | Cocok |
| Pemilihan learning rate tidak menguntungkan seed 42–44 | `03:1138` | selisih 0,003, p = 0,841 | `09_evaluasi_v2.ipynb` | Cocok |

## D. Pengaturan: buku vs kode

| Pengaturan | Buku | Kode | Status |
|---|---|---|---|
| Model | `roberta-base`, `distilbert-base-cased` (`01:Batasan`, `03:727`) | `src/training.py:20` | Cocok |
| Panjang maksimal | 256 token (`03:688`) | `03_tokenization.ipynb` sel 2 `MAX_LEN = 256` | Cocok |
| Pemotongan | akhir parent dipotong dulu (`03:688`) | sel 10: `p_cut = p[: budget - len(c_cut)]` | Cocok |
| Batch | 32 (`03:966`) | `src/training.py:25` | Cocok |
| Optimizer | AdamW, weight decay 0,01, kecuali bias dan normalisasi (`03:970`) | `src/training.py:28`, `make_optimizer` (`:169`) | Cocok |
| Jadwal learning rate | warmup 7.507 langkah, lalu turun ke 0 (`03:966`) | `src/training.py:27, 178–182`; 10% × 75.075 = 7.507 | Cocok |
| Batas gradien | 1,0 (`03:972`) | `src/training.py:29` | Cocok |
| Presisi | BF16 (+ TF32) (`03:978`) | `src/training.py:38–39`, `autocast(bfloat16)` | Cocok |
| Epoch | 3, epoch terbaik menurut macro-F1 validasi | `data/training_v2/keputusan_epoch.json`; `DEFAULTS select_metric` (`:33`) | Cocok |
| Kandidat learning rate | 2×10⁻⁵, 3×10⁻⁵; level 0: 10⁻⁴, 10⁻³ | `08_training_v2.ipynb` sel 5 `LR_GRID` | Cocok |
| Seed | fase 1: 42–44; fase 2: 45–46 | `08_training_v2.ipynb` sel 5 | Cocok |
| Pembekuan | embedding ikut beku di level 6/3/0; head selalu dilatih | `src/training.py:155–166` | Cocok |
| Late fusion | satu encoder dipakai dua kali; head `[h_x; h_y; |h_x−h_y|; h_x*h_y]` | `src/training.py:110–141` | Cocok |
| Latensi | median 1.000 data validasi, batch 1, 10 pemanasan, tanpa tokenisasi (`03:1171`) | `src/training.py:211–234` | Cocok |
| Memori | `max_memory_allocated` saat training (`03:1169`) | `src/training.py:350` | Cocok |
| Waktu training | menit per epoch, tanpa validasi (`03:1169`) | `src/training.py:347` | Cocok |

## E. Yang tidak terverifikasi

- Aturan FIF soal cetak miring istilah asing dan soal usia referensi: **TIDAK TERVERIFIKASI** (pedoman tidak ada di repo).
- Slide presentasi: **tidak ditemukan**, jadi kecocokan slide dengan buku belum bisa dicek.
