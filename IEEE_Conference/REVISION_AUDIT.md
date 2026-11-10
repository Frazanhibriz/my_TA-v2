# Matriks Audit Revisi Paper — 2 November 2026

Naskah: `IEEE_Conference/paper.tex` (dulu `paper_ringkas.tex`) (bahasa Indonesia, naskah utama sesuai revisi dospem Day 4).
Versi sebelum revisi: commit `d5a3de98` (`git show d5a3de98:IEEE_Conference/paper_ringkas.tex`).
Paper yang diaudit memang membahas DistilBERT vs RoBERTa untuk deteksi sarkasme (bukan paper saham BiLSTM/BiGRU).

Status:
- **CONFIRMED** = masalah terbukti dari source/artefak.
- **NEEDS VERIFICATION** = belum bisa dibuktikan dengan artefak yang ada.
- **NOT APPLICABLE** = tidak ditemukan masalah material.
- **RESOLVED** = sudah diperbaiki di naskah revisi.

Bukti utama yang dipakai: `data/training_rtx5070ti/full/runs.csv` (60 run), `data/test_results_rtx5070ti/*.csv`, `data/split_full/*`, `data/tokenized_full/*`, `src/training.py`, `experiments/notebooks/02,03,06,07`, commit `c27ab04e`, dan teks PDF referensi di `references/`.

## Ringkasan

| Kategori | Jumlah |
|---|---|
| Temuan terkonfirmasi (penuh atau sebagian) | 37 dari 38 |
| Diperbaiki di naskah (RESOLVED) | 36 |
| Terkonfirmasi tetapi belum bisa diperbaiki (butuh data dari peneliti) | 1 ([33]) |
| Tidak ditemukan masalah material | 1 ([37]) |
| Bagian yang masih butuh eksperimen/keputusan peneliti | lihat `ISSUES_PENDING.md` |
| Pemeriksaan tambahan `ohhindex` | CONFIRMED, diperbaiki, diverifikasi |

## Matriks 38 temuan

| ID | Prioritas | Lokasi sebelum (.tex di d5a3de98) | Masalah | Bukti | Status | Tindakan |
|---|---|---|---|---|---|---|
| 01 | Kritis | baris 140, 143 | Paper hanya menyebut 29 run dinilai pada data uji | `final_configs.csv` 29 run; `test_lr.csv` 24 run S1, 18 di luar 29; gabungan **47 run unik** punya skor uji. nb07 sel 35 menghitung skor uji S1 dan Friedman LR pada data uji. Commit `c27ab04e` (16 Okt 2026 14:27:58) berisi `final_configs.csv` saja. `runs.csv` tidak berisi metrik uji; `training.py:342-351` hanya menyimpan probabilitas uji tersegel. Tidak ditemukan bukti skor uji dipakai memilih konfigurasi. | CONFIRMED → RESOLVED | III-F menjelaskan 47 run, 18 run eksploratif, dan bahwa prediksi disimpan otomatis sedangkan skor dihitung di nb07 yang membaca daftar terkunci. Urutan waktu eksekusi sel tidak dapat dibuktikan (lihat ISSUES). |
| 02 | Kritis | baris 193 (Tabel IV "Gabungan", n=9) | Baseline RoBERTa penuh dipakai dua kali | nb07 sel 29: `pd.concat([R[0], R[0], D[0]])` | CONFIRMED → RESOLVED | Baris gabungan pembekuan dihapus dari Tabel IV; III-G menjelaskan alasannya. Nilai Holm per konfigurasi tidak diubah (Holm dihitung pada keluarga yang memuat uji gabungan, jadi tetap konservatif). |
| 03 | Kritis | baris 91 | Potensi kebocoran lewat parent/thread | Tidak ada comment (teks bersih) yang sama lintas split. Namun 6.095 dari 975.750 teks parent muncul di >1 split; **3.516 baris uji (3,48%)** punya parent yang juga ada di train; 3.895 baris uji (627 comment unik) punya comment yang muncul sebagai parent di train. Pada 3.516 baris itu, label uji sama dengan label mayoritas train untuk parent yang sama pada 65,3% kasus. Uji sensitivitas dari prediksi tersegel: kenaikan early−comment pada 97.613 baris tanpa overlap = **+1,07 (R), +0,65 (D)** vs keseluruhan +1,10/+0,69; late: +0,76/+0,67 vs +0,78/+0,72. Dataset Kaggle tidak punya ID thread. | CONFIRMED (overlap parent) / NEEDS VERIFICATION (tingkat thread) | Diungkap di III-B dan IV-C beserta hasil sensitivitas. Split ulang per parent/thread dan retraining TIDAK dilakukan (butuh persetujuan). |
| 04 | Kritis | baris 266 | Kecukupan 3 epoch | `final_configs.csv`: 24/29 run best_epoch = 3 (5 run best = 2). | CONFIRMED → RESOLVED (pelaporan) | IV-F: model belum tentu konvergen, kesimpulan dibatasi pada anggaran 3 epoch. Kurva `history.csv` tidak digambar ulang. Eksperimen epoch lebih panjang = pending. |
| 05 | Kritis | baris 145 | t-test/Wilcoxon dengan n=3 | `test_hypothesis.csv`: semua uji per konfigurasi n=3 (df=2); data uji tetap untuk semua seed. | CONFIRMED → RESOLVED | III-G: unit analisis, pemasangan per seed, df=2, variasi hanya keacakan training; IV-F: dibaca sebagai bukti terbatas, McNemar sebagai pelengkap tingkat contoh. Angka tidak diubah. |
| 06 | Kritis | baris 247, 261 | "Setara" untuk early vs late DistilBERT | p_Holm 0,725; CI [−0,26; 0,19]; uji satu arah early>late | CONFIRMED → RESOLVED | Diganti "skor berdekatan, tidak ditemukan bukti early lebih tinggi; tidak membuktikan kesetaraan tanpa batas ekuivalensi". Tidak ada lagi klaim ekuivalensi. |
| 07 | Kritis | baris 47, 258 | 7.370 ditulis sebagai seluruh eksperimen Dubey | Dubey 2025 §4: "a subset of 7370 records was curated for validation"; Dubey 2026 catatan Tabel 1: "Subset of 7,370 samples used for validation due to computational constraints"; Dubey 2026 juga menulis split 80–10–10. | CONFIRMED → RESOLVED | II: "menyebut subset 7.370 sampel 'untuk validasi' ... tanpa menjelaskan ukuran data training secara tegas". Penjelasan sebab selisih kenaikan parent tidak lagi bertumpu pada 7.370. |
| 08 | Kritis | baris 47 | "Zhang tidak memisahkan data uji" | Zhang §3.3: "assessed on an independent test set"; bagian eksperimen: "divided into an 80/20 ratio for training and validation". | CONFIRMED → RESOLVED | II: "pelaporan pembagian datanya belum konsisten" disertai kedua pernyataan sumber. |
| 09 | Tinggi | baris 33 | Abstrak: semua konfigurasi 3 seed | Beku penuh: 1 seed (P2 L0, seed 42) | CONFIRMED → RESOLVED | Abstrak: "Konfigurasi utama dijalankan dengan tiga seed"; III-E dan caption Gbr. 1 menyebut beku penuh 1 seed. |
| 10 | Tinggi | baris 91 | Protokol split kurang rinci | nb02: grup = `comment_key` (huruf kecil, tanpa tanda baca), strata = label grup, `train_test_split` seed 42, 80/10/10; `split_config.json` | CONFIRMED → RESOLVED | Subbagian baru III-B. |
| 11 | Tinggi | baris 65 | Aturan artefak "/s" kurang reproduktif | nb02 `is_artifact`: `fullmatch` regex pada kunci longgar dan ≤ 8 kata; `preprocessing_log.csv` 8.599 dibuang; 8.580 sarkas, 19 bukan | CONFIRMED → RESOLVED | III-A: "comment paling banyak delapan kata yang seluruhnya cocok dengan pola regex"; regex lengkap ada di `split_config.json` (tidak dimuat penuh karena batas halaman). |
| 12 | Tinggi | baris 63 | Hanya statistik comment | Hitung ulang di `split_full`: comment berubah 2.942 (0,29%), parent berubah **7.282 (0,73%)** dari 1.000.864 | CONFIRMED → RESOLVED | III-A memuat keduanya. |
| 13 | Tinggi | baris 61 | Identitas dataset belum jelas; klaim "sama dengan" Dubey/Zhang | Berkas `data/raw/train-balanced-sarcasm.csv`, 1.010.826 baris; Dubey 2026 ref [23] dan Zhang merujuk kaggle.com/datasets/danofer/sarcasm, tetapi keduanya melaporkan ~1,3 juta comment | CONFIRMED → RESOLVED | III-A: nama dataset Kaggle, nama berkas, dan catatan bahwa berkas yang dipakai studi lain mungkin berbeda. |
| 14 | Tinggi | baris 98 | "Comment >256 token hanya 52–54" | `tokenized_full/*/train.parquet`: `len_comment_full>256` = 51 (kedua model); `comment_truncated` = 52 (R), 54 (D) | CONFIRMED → RESOLVED | III-D membedakan keduanya. |
| 15 | Tinggi | baris 100–105 | Detail late fusion kurang | `training.py:110-140`: token pertama, dimensi 4×768 = 3.072, head R: Dropout(0,1)–Linear–tanh–Dropout–Linear; D: Linear–ReLU–Dropout(0,2)–Linear; init normal std = initializer_range | CONFIRMED → RESOLVED | III-D. |
| 16 | Tinggi | baris 98 | Kuota token late fusion | `tokenization_config.json`: "late_fusion_rule": potongan sama dengan early fusion | CONFIRMED → RESOLVED | III-D: "Potongan parent dan comment yang identik dengan early fusion". |
| 17 | Tinggi | baris 94 | Parameter late fusion tidak dibedakan | `test_efficiency.csv`: 124,647 / 65,783 juta; late 127,007 / 67,553 juta | CONFIRMED → RESOLVED | III-C, III-D, dan catatan Tabel III. |
| 18 | Tinggi | baris 108 | Ambigu apakah embedding beku pada 0 layer beku | `training.py:155-166`: `n_train_layers=None` langsung return (embedding ikut dilatih); bila ada pembekuan, seluruh base (termasuk embedding) dibekukan lalu k layer teratas dibuka; head selalu dilatih; beku penuh = 0,592 juta parameter terlatih | CONFIRMED → RESOLVED | III-E. |
| 19 | Tinggi | baris 108, 266 | LR model beku tidak dituning | nb07 sel 5: LR = LR terbaik early fusion penuh. Bukti tambahan dari `runs.csv` (run awal seed 42): D 3 beku LR 2e-5 val 76,74% vs LR yang dipakai 1e-5 val 76,11%; R 9 beku 2e-5 (dipakai) 78,62% > 1e-5 77,93%; R 6 beku 2e-5 (dipakai) 79,43% > 1e-5 79,01% | CONFIRMED → RESOLVED (pelaporan) | III-E dan IV-B: dibatasi; klaim "DistilBERT lebih sensitif" dilemahkan. |
| 20 | Tinggi | baris 140 | Detail latensi | `training.py:210-228`: 1.000 contoh validasi acak, input sudah dipadding dan di GPU, 10 batch pemanasan, `torch.cuda.synchronize()` + `time.perf_counter()` (bukan CUDA events), satu putaran, BF16 autocast, dibagi jumlah contoh; satu pengukuran per run, dirata-rata 3 seed | CONFIRMED → RESOLVED | III-F. |
| 21 | Tinggi | baris 140, Tabel III | Definisi memori | `training.py:295, 323`: `reset_peak_memory_stats` per epoch, `max_memory_allocated()/1e9`, maksimum lintas epoch | CONFIRMED → RESOLVED | III-F, header & catatan Tabel III, IV-E: memori training, bukan memori deployment. |
| 22 | Tinggi | baris 145, 220 | Cakupan Holm | nb07 sel 48: Holm per `bagian` pada p t-test/Friedman; p Wilcoxon tidak dikoreksi | CONFIRMED → RESOLVED | III-G dan catatan Tabel IV: "$p_W$: Wilcoxon satu arah tanpa koreksi". |
| 23 | Tinggi | baris 190, 225 | p satu arah signifikan, CI dua arah melewati nol | R 6 beku: p_Holm 0,028, CI [−0,02; 0,49], batas bawah satu arah 0,066 (dihitung ulang) | CONFIRMED (perlu penjelasan) → RESOLVED | IV-B dan IV-F: dibaca sebagai bukti lemah; angka tidak diubah. |
| 24 | Tinggi | baris 145, Tabel IV biaya | Shapiro dan t-test biaya | `test_hypothesis.csv`: Shapiro p = 0,0059 (training), 0,00029 (latensi bs1), 0,00020 (memori); Wilcoxon eksak 0,00195 (9/9 pasangan searah; Holm atas 3 ukuran = 0,0059, tetap < 0,05) | CONFIRMED → RESOLVED | Catatan Tabel IV dan IV-E: normalitas ditolak, CI t indikatif, inferensi bertumpu pada arah 9/9 dan Wilcoxon. Tidak ada angka baru di tabel. |
| 25 | Tinggi | baris 225 | p latensi 0,079 seolah untuk seluruh rentang | `test_hypothesis.csv` baris 38–39: penuh vs 6 beku (R) dan penuh vs 3 beku (D), keduanya p_Holm 0,0793; rentang 7,80–8,41 ms mencakup 0–12 layer beku | CONFIRMED → RESOLVED | IV-B memisahkan rentang deskriptif dan pasangan yang diuji. |
| 26 | Tinggi | baris 244, 258 | "Comment ambigu" | nb07 sel 22: rata-rata probabilitas 3 seed model comment-saja RoBERTa pada data uji 0,4–0,6 | CONFIRMED → RESOLVED | Diganti "keyakinan rendah", dinyatakan eksploratif dan mengukur ketidakpastian model. |
| 27 | Tinggi | — | Dataset seimbang tidak dibahas | 49,59% sarkas | CONFIRMED → RESOLVED | IV-F. |
| 28 | Tinggi | baris 252 | Rekomendasi seperti siap produksi ("alat moderasi ... terus-menerus") | Latensi tanpa tokenisasi; memori training | CONFIRMED → RESOLVED | IV-E: "kesesuaian untuk sistem produksi belum diuji". |
| 29 | Tinggi | baris 258 | Klaim manfaat parent terlalu luas ("sebagian besar comment sudah dapat dipahami") | Tidak diukur langsung | CONFIRMED → RESOLVED | Kalimat interpretatif dihapus; manfaat dibatasi pada data, model, konfigurasi; ditambah uji sensitivitas overlap. |
| 30 | Tinggi | baris 45–47, 55 | Gap belum ditautkan kuat ke literatur | — | CONFIRMED (sebagian) → RESOLVED | Bagian II baru; tidak ada klaim "pertama"; gap ditulis "belum ditemukan dalam literatur yang ditinjau". Literatur tidak ditambah (lihat ISSUES). |
| 31 | Tinggi | baris 49–55, 269 | Keselarasan RQ–metode–kesimpulan | — | CONFIRMED (sebagian) → RESOLVED | Kesimpulan menjawab RQ1–RQ3 berurutan; IV-B/C/D = RQ1/2/3. |
| 32 | Tinggi | — | Reproduksibilitas | `tokenization_config.json`: `roberta-base`, `distilbert-base-cased`, transformers 5.17.0; output nb06: torch 2.11.0+cu128; `training.py`: CrossEntropyLoss, AdamW, decay group | CONFIRMED (sebagian) → RESOLVED | III-C, III-E, Tabel II. Versi Python/CUDA driver tidak tercatat (ISSUES). |
| 33 | Format | baris 21–27 | Placeholder pembimbing & email | — | CONFIRMED, BELUM DIPERBAIKI | Butuh data dari peneliti (ISSUES). |
| 34 | Format | seluruh naskah | Konsistensi istilah | — | CONFIRMED (minor) → RESOLVED | "comment", "parent comment", "early/late fusion", "macro-F1", "pembekuan layer", "latensi", "memori training" diseragamkan; "keyakinan rendah" menggantikan "ragu/ambigu". |
| 35 | Format | Tabel IV | Format CI & label | — | CONFIRMED → RESOLVED | CI ditulis `[a; b]`; catatan tabel menjelaskan arah selisih, satuan, dan cakupan koreksi. |
| 36 | Format | `references.bib` baris 53, 64 | Akronim menjadi huruf kecil | PDF lama: "bert", "llms", "sarc" | CONFIRMED → RESOLVED | `{BERT}`, `{LLMs}`, `{SARC}` dilindungi; dicek di `.bbl`/PDF. |
| 37 | Format | log build | Hyphenation/overfull | Log lama: 0 overfull, 1 underfull ringan (Tabel I) | NOT APPLICABLE (tidak material) | Overfull 3,6 pt yang muncul selama revisi (Tabel III) diperbaiki. Nama berkas `\texttt` diberi `\allowbreak`. Log final: 0 overfull, 1 underfull ringan Tabel I (sama seperti sebelumnya). |
| 38 | Format | halaman 6 lama | Halaman terakhir hanya satu referensi | PDF lama: 5 halaman + 1 referensi | CONFIRMED → RESOLVED | Isi utama selesai di halaman 5; halaman 6 berisi daftar pustaka yang diseimbangkan dengan `\IEEEtriggeratref{10}` (kolom kiri 45%, kanan 52% tinggi area teks). |
| + | Replikasi | `07_test.ipynb` sel 29 | `g.size().ohhindex` | Masuk lewat commit 3a9f22e6 (27 Okt 2026), setelah output sel tersimpan | CONFIRMED → RESOLVED | Diganti `.index` (kembali ke versi sebelum commit itu). Sel dijalankan ulang terisolasi (tanpa menyimpan file): tabel dan p-value identik dengan output tersimpan dan `test_hypothesis.csv`. |

## Konflik dengan audit AI sebelumnya (30 Okt 2026, file sudah dihapus)

- Semua angka audit sebelumnya yang saya cek ulang cocok: 47 run, 24/29 epoch terakhir, 51 vs 52/54, 3.516 (3,48%) dan 3.895 (627 unik), Shapiro p, permutasi Friedman 0,0055 dan 0,4297, parameter late fusion, lokasi typo.
- Tambahan dari audit ini: jumlah parent berubah (7.282), uji sensitivitas overlap parent, bukti LR run awal untuk model beku, dan asal typo (commit 3a9f22e6).
- Audit sebelumnya menyebut T11 (Friedman asimtotik). Ini bukan bagian dari 38 temuan, tetapi p permutasi eksak sekarang dicantumkan di IV-A dan IV-C sebagai pemeriksaan sensitivitas. Keputusan pada α = 0,05 tidak berubah.

## Skrip verifikasi

Semua angka baru dihitung dari artefak yang sudah ada, tanpa training ulang. Inti perhitungan overlap parent:

```python
tr = pd.read_parquet('data/split_full/train.parquet', columns=['parent_clean'])
te = pd.read_parquet('data/split_full/test.parquet').set_index('raw_idx').sort_index()
m = te.parent_clean.isin(set(tr.parent_clean)).to_numpy()      # 3.516 baris
# untuk setiap run utama: macro-F1 pada ~m dari test_sealed/<run_id>.parquet (ambang 0,5),
# lalu rata-rata 3 seed dan selisih early/late terhadap comment saja
```
