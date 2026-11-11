# Rencana Analisis Eksperimen Versi 2

Dokumen ini ditulis **sebelum training versi 2 dimulai** (3 November 2026), tetapi baru di-commit pada 10 November 2026 (commit 8acb8adf), setelah training selesai dan sebelum data test dibuka. Konfigurasi final (`final_configs.csv`) di-commit pada 10 November 2026 pukul 14.17 (commit 876afcec), juga sebelum data test dibuka di notebook 09. Isinya adalah aturan pemilihan konfigurasi dan rencana uji statistik. Setiap penyimpangan dari rencana ini akan dilaporkan beserta alasannya.

Notebook terkait: `02_preprocessing.ipynb` (split), `03_tokenization.ipynb` (tokenisasi), `08_training_v2.ipynb` (training, Tabel A, penguncian), dan notebook evaluasi (Tabel B, uji statistik).

## 1. Pertanyaan penelitian

- **RQ1.** Apakah jumlah layer yang dibekukan memiliki pengaruh terhadap performa klasifikasi sarkasme?
- **RQ2.** Apakah pemanfaatan parent comment sebagai input memiliki pengaruh terhadap performa klasifikasi sarkasme?
- **RQ3.** Strategi fusion seperti apa yang mampu memberikan performa terbaik dalam klasifikasi sarkasme?
- **RQ4.** Bagaimana trade-off antara performa klasifikasi dan efisiensi komputasi (waktu training, latensi inferensi, memori GPU, dan jumlah parameter) pada RoBERTa dan DistilBERT, serta pada kondisi seperti apa masing-masing model lebih sesuai digunakan?

## 2. Data

- Sumber: berkas `train-balanced-sarcasm.csv` dari dataset Kaggle "Sarcasm on Reddit" (versi seimbang SARC), 1.010.826 pasangan comment dan parent comment.
- Pembersihan ringan: dekode entitas HTML, tautan Markdown menjadi teks, hapus URL dan tag HTML, rapikan spasi. Huruf kapital, tanda baca, dan emotikon dipertahankan.
- Penyaringan: comment kosong, teks kosong setelah dibersihkan, pasangan berlabel bertentangan, pasangan duplikat, dan sisa penghapusan penanda "/s" (regex di `split_config.json`).
- Split 80/10/10 dengan seed 42, **per kelompok comment dan parent comment**: comment dan parent yang saling terhubung (connected components pada kunci huruf kecil tanpa tanda baca) masuk ke split yang sama. Kelompok yang lebih besar dari 0,5% data dimasukkan utuh ke train. Target: overlap comment dan parent comment antar-split = 0. Overlap author dilaporkan sebagai informasi (dataset tidak menyediakan ID thread).
- Tokenisasi: `roberta-base` dan `distilbert-base-cased`, maksimal 256 token. Bila terlalu panjang, akhir parent comment dipotong lebih dulu. Late fusion memakai potongan teks yang identik dengan early fusion.

## 3. Desain eksperimen

| Faktor | Nilai |
|---|---|
| Model | RoBERTa-base, DistilBERT-base-cased |
| Input | comment saja, early fusion, late fusion |
| Level pembekuan (layer teratas yang dilatih) | semua, 6, 3, 0. Embedding ikut dibekukan pada level 6, 3, 0. Head selalu dilatih |
| Konfigurasi | 2 × 3 × 4 = 24 |

Level pembekuan disamakan berdasarkan jumlah parameter yang dilatih (43,1 jt; 21,9 jt; 0,59 jt untuk comment saja dan early fusion; +1,77 jt untuk late fusion), karena satu layer RoBERTa dan DistilBERT berukuran sama.

Pengaturan tetap: batch 32, AdamW (weight decay 0,01, tanpa decay untuk bias dan LayerNorm), warm-up linear 10% lalu turun linear, gradient clipping 1,0, BF16, satu GPU NVIDIA GeForce RTX 5070 Ti.

## 4. Aturan pemilihan (ditetapkan sebelum training)

1. **Kandidat learning rate.** Semua layer, 6, dan 3: 2×10⁻⁵ dan 3×10⁻⁵. Hanya head (level 0): 10⁻⁴ dan 10⁻³. Semua level mendapat jumlah kandidat yang sama.
2. **Epoch.** Maksimal 4 epoch, kecuali perkiraan waktu dari pilot untuk 4 epoch lebih dari 145 jam; dalam hal itu maksimal 3 epoch. Keputusan disimpan di `data/training_v2/keputusan_epoch.json` sebelum antrean dimulai dan tidak diubah lagi. Di setiap run, epoch terbaik dipilih dari macro-F1 validasi.
3. **Tuning.** Setiap konfigurasi × kandidat learning rate dijalankan dengan seed 42, 43, dan 44 (144 run).
4. **Pemilihan learning rate.** Untuk setiap konfigurasi, dipilih learning rate dengan **rata-rata macro-F1 validasi tertinggi dari tiga seed**. Data test tidak dipakai. Hasilnya dikunci otomatis ke `data/training_v2/full/final_configs.csv`, yang hanya dibuat sekali.
5. **Ulangan.** Setelah dikunci, setiap konfigurasi final dijalankan lagi dengan seed 45 dan 46 (48 run). Kedua seed ini tidak ikut memilih learning rate.
6. **Hasil akhir.** Setiap konfigurasi dilaporkan dengan 5 seed (42 sampai 46), total 120 run.
7. **Data test.** Prediksi test disimpan otomatis di akhir setiap run (`test_sealed/`), tetapi skornya baru dihitung di notebook evaluasi setelah `final_configs.csv` di-commit. Skor test hanya dihitung untuk 120 run final.

## 5. Metrik

- Performa (data test): accuracy, precision, recall, F1 kelas sarkas, dan **macro-F1 (metrik utama)**. Ambang prediksi 0,5.
- Biaya (rata-rata 5 seed): waktu training per epoch, total waktu training sampai epoch terpilih, latensi batch 1 (rata-rata, p50, p95; input sudah dipadding dan berada di GPU, tanpa tokenisasi), throughput batch 32 (data per detik), memori GPU puncak saat training dan saat inferensi (`max_memory_allocated`), total parameter, dan parameter yang dilatih.

## 6. Uji statistik

### 6.1 Unit dan dua sumber ketidakpastian

- **Variasi training:** unit analisis adalah macro-F1 test satu run. Dua konfigurasi dipasangkan berdasarkan seed (n = 5 pasangan). Uji: paired t-test, didukung Wilcoxon signed-rank (eksak).
- **Variasi data test:** bootstrap berkelompok pada data test. Kelompok = `group_id` dari split. 1.000 ulangan, seed 0. Di setiap ulangan, macro-F1 kedua konfigurasi dihitung untuk kelima seed, lalu diambil selisih rata-ratanya. CI 95% persentil.

### 6.2 Aturan keputusan

- **A lebih baik dari B** jika p paired t-test setelah koreksi Holm < 0,05 **dan** CI bootstrap 95% untuk selisih A − B tidak mencakup nol.
- **A setara dengan B** jika lolos TOST (dua uji t satu arah) dengan batas kesetaraan **±0,5 poin macro-F1** (p TOST setelah Holm < 0,05).
- Selain dua kondisi di atas: **tidak dapat disimpulkan**.
- Setiap perbandingan melaporkan rata-rata selisih, CI 95% t, CI 95% bootstrap, p t-test (sebelum dan sesudah Holm), p Wilcoxon, dan jumlah seed yang searah.

Catatan: dengan 5 pasangan, p Wilcoxon minimum adalah 0,031 (satu arah) dan 0,0625 (dua arah). Karena itu Wilcoxon hanya pendukung, terutama untuk uji dua arah.

### 6.3 Rincian per RQ

| RQ | Perbandingan | Arah | Uji | Keluarga Holm |
|---|---|---|---|---|
| RQ1 | 4 level pembekuan, per model × input | — | Friedman (blok = 5 seed) + Kendall's W | 6 uji |
| RQ1 | semua layer vs setiap level beku, per model × input | satu arah: semua layer > beku | paired t-test + bootstrap | 18 uji |
| RQ1 | semua layer vs setiap level beku | kesetaraan | TOST ±0,5 | 18 uji |
| RQ2 | comment saja vs early, dan vs late, per model × level | satu arah: dengan parent > tanpa parent | paired t-test + bootstrap | 16 uji |
| RQ3 | early vs late, per model × level | dua arah | paired t-test + bootstrap | 8 uji |
| RQ3 | early vs late (bila tidak berbeda) | kesetaraan | TOST ±0,5 | ≤ 8 uji |
| RQ4 | RoBERTa vs DistilBERT pada parameter dilatih yang sama (level 6, 3, 0), per input | dua arah | paired t-test + bootstrap | 9 uji |

**Aturan "terbaik" untuk RQ3:** (1) bila satu strategi lebih baik menurut aturan 6.2, strategi itu yang terbaik; (2) bila keduanya setara, yang terbaik adalah yang lebih murah (waktu training dan latensi); (3) selain itu dilaporkan "tidak dapat disimpulkan dari segi performa", disertai perbandingan biaya.

**RQ4 (deskriptif):** rasio biaya RoBERTa/DistilBERT (speedup factor waktu training dan latensi, rasio memori), persentase macro-F1 RoBERTa yang dipertahankan DistilBERT, dan grafik Pareto macro-F1 terhadap biaya untuk 24 konfigurasi. Biaya dilaporkan sebagai rata-rata ± simpangan baku 5 seed. Rekomendasi dibatasi pada perangkat dan cara pengukuran yang dipakai.

Normalitas selisih diperiksa dengan Shapiro-Wilk sebagai informasi. Bila t-test dan Wilcoxon memberi arah keputusan berbeda, keduanya dilaporkan.

## 7. Analisis eksploratif (bukan uji utama)

Analisis berikut tidak masuk keluarga Holm dan dilaporkan sebagai eksploratif:
- Kenaikan macro-F1 dari parent comment pada subkelompok berbasis ciri teks: panjang comment (1 sampai 3 kata, 4 sampai 10 kata, lebih dari 10 kata) dan comment yang muncul berulang dengan label berbeda.
- Kurva macro-F1 validasi per epoch untuk melihat konvergensi.

## 8. Output yang dilaporkan

- **Tabel A** (validasi): 48 baris (24 konfigurasi × 2 learning rate), rata-rata ± simpangan baku seed 42 sampai 44, epoch terbaik per seed, dan learning rate terpilih.
- **Tabel B** (test): 24 baris, rata-rata ± simpangan baku 5 seed untuk semua metrik performa dan biaya.
- Tabel uji statistik per RQ, file skor per seed, dan prediksi per contoh untuk penghitungan ulang.

## 9. Rujukan metode (PDF masih perlu dicek sebelum dikutip di paper)

- Grid learning rate: Devlin dkk. (2019), BERT; Liu dkk. (2019), RoBERTa.
- Beberapa seed: Reimers & Gurevych (2017); Ulmer dkk. (2022).
- Uji signifikansi di NLP: Dror dkk. (2018); Dror dkk. (2020).
- Friedman dan Wilcoxon untuk membandingkan model: Demšar (2006).
- Koreksi Holm: Holm (1979).
- Bootstrap: Efron & Tibshirani (1993); Berg-Kirkpatrick dkk. (2012).
- TOST: Lakens (2017).
