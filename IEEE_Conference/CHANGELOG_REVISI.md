# Changelog Revisi `paper.tex` — 2 November 2026

Sebelum: `paper_ringkas.tex` di commit `d5a3de98` (sekarang diganti nama menjadi `paper.tex`) (274 baris, PDF 6 halaman: 5 halaman penuh + 1 referensi di halaman 6).
Sesudah: `paper.tex`, PDF `paper.pdf` (6 halaman: isi utama selesai di halaman 5, halaman 6 hanya daftar pustaka setinggi kira-kira setengah halaman).
Build: `latexmk -pdf -outdir=build paper.tex` (TeX Live 2026), 0 error, 0 overfull, 0 sitasi undefined.

## 1. Struktur

| Sebelum | Sesudah |
|---|---|
| I Pendahuluan (termasuk ulasan Dubey/Zhang) | I Pendahuluan (latar, konteks, gap singkat, 3 pertanyaan, kontribusi) |
| — | **II Penelitian Terkait** (baru): konteks percakapan; RoBERTa vs DistilBERT; efisiensi fine-tuning; posisi penelitian |
| II Metode A–E | III Metode A Dataset dan Prapemrosesan, **B Pembagian Data dan Pencegahan Kebocoran** (baru), C Arsitektur Model, D Strategi Input dan Fusion, E Pembekuan Layer dan Konfigurasi Training, F Metrik Evaluasi dan Pengukuran Biaya, G Analisis Statistik |
| III Hasil + IV Pembahasan | IV Hasil dan Analisis: A Performa Keseluruhan, B Pengaruh Pembekuan Layer, C Kontribusi Parent Comment, D Early Fusion dan Late Fusion, E Efisiensi Komputasi dan Trade-off, F Interpretasi Statistik dan Keterbatasan |
| V Kesimpulan | V Kesimpulan (menjawab tiga pertanyaan berurutan) |

Judul bagian memakai padanan bahasa Indonesia (Pendahuluan, Penelitian Terkait, Metode, Hasil dan Analisis, Kesimpulan) karena naskah utama berbahasa Indonesia. Penomoran I–V otomatis lewat `\section`.

## 2. Perubahan isi ilmiah

| Bagian sesudah | Asal sebelum | Perubahan | Temuan |
|---|---|---|---|
| Abstrak | baris 33 | Tidak lagi "setiap konfigurasi tiga seed"; "comment ambigu" menjadi "keyakinan rendah oleh baseline"; DistilBERT "berdekatan", bukan "setara"; ditambah batas "tiga epoch pada SARC seimbang"; 211 → 190 kata | 06, 09, 26 |
| I | baris 45–47 | Ulasan Dubey/Zhang dipindah ke II; gap dirujuk ke II | 30 |
| II (baru) | baris 43–47, 108 | Hao, Shangipour Ataei (4.400 contoh latih), Dubey (7.370 = subset "untuk validasi"), Zhang (pelaporan split tidak konsisten), Jiménez, Ullah, SlimFit, Ulmer, Dror; tidak ada klaim "pertama" | 07, 08, 30 |
| III-A | baris 61–65 | Nama dataset/berkas Kaggle; catatan 1,3 juta pada studi lain; parent berubah 7.282 (0,73%); aturan artefak "/s" (≤ 8 kata, fullmatch regex) | 11, 12, 13 |
| III-B (baru) | baris 91 | Kunci grup, stratifikasi, seed, 80/10/10; overlap parent 3.516 baris uji (3,48%); tidak ada ID thread | 03, 10 |
| III-C | baris 94 | Checkpoint `roberta-base`/`distilbert-base-cased`, Transformers 5.17.0, PyTorch 2.11.0; parameter dibedakan; beda tokenizer & pralatih | 17, 32 |
| III-D | baris 98–105 | 51 comment >256 token vs 52/54 dipotong; potongan identik untuk late fusion; dimensi 3.072 dan head per model; 127,0/67,6 juta parameter | 14, 15, 16, 17 |
| III-E | baris 108–140 | Embedding hanya dibekukan bila k > 0; 0,59 juta parameter terlatih saat beku penuh; LR tidak dicari ulang; loss cross-entropy; rincian 60 run (29 utama, 18+2 kalah validasi, 11 run awal) | 18, 19, 32 |
| III-F | baris 140, 143 | 47 run punya skor uji (18 eksploratif); commit `c27ab04e`; memori = `max_memory_allocated` training; prosedur latensi lengkap | 01, 20, 21 |
| III-G | baris 145 | Unit analisis, df = 2, gabungan pembekuan tidak dipakai, Friedman tanpa arah + permutasi eksak, CI berbasis t, Holm hanya untuk t-test/Friedman, Wilcoxon tanpa koreksi, subkelompok eksploratif | 02, 05, 22, 23, 24 |
| IV-A | baris 150 | p_Holm per input ≤ 0,002; uji seed tidak membuktikan seed tak berpengaruh; permutasi 0,430 | 05 |
| IV-B | baris 225, 255 | Bukti penurunan 0,24 poin disebut lemah; p latensi 0,079 dijelaskan untuk pasangan yang benar; bukti LR run awal DistilBERT; klaim "DistilBERT lebih sensitif" dilemahkan | 19, 23, 25 |
| IV-C | baris 235, 244, 258 | Uji sensitivitas overlap parent (+1,07/+0,65 pada 97.613 baris); "keyakinan rendah" & eksploratif; penjelasan selisih dengan Dubey tidak lagi bertumpu pada 7.370 | 03, 07, 26, 29 |
| IV-D | baris 247, 261 | "Setara" dihapus; penjelasan mekanisme ditandai belum diuji | 06 |
| IV-E | baris 174, 252, 264 | Inferensi biaya bertumpu pada arah 9/9 dan Wilcoxon karena normalitas ditolak; rekomendasi tidak lagi menyiratkan siap produksi | 24, 28 |
| IV-F | baris 264–266 | Interpretasi statistik + keterbatasan: 3 epoch (24/29), LR beku, 1 seed beku penuh, dataset seimbang, label "/s", tanpa ID thread, satu GPU, tanpa LLM | 04, 05, 27 |
| V | baris 269 | Menjawab pertanyaan 1–3 berurutan; arah lanjutan mencakup split per thread dan proporsi kelas alami | 31 |

## 3. Tabel dan gambar

- **Tabel III**: kolom memori dijelaskan sebagai memori training teralokasi; latensi per contoh; jumlah parameter per arsitektur di catatan tabel. Angka tidak berubah.
- **Tabel IV**: baris "Gabungan" pembekuan layer (n = 9) dihapus; baris Friedman "Pendukung" (seed, learning rate) dipindah ke teks IV-A; Friedman tiga input dipindah ke kelompok parent comment; CI ditulis `[a; b]`; catatan menjelaskan arah selisih, cakupan Holm, Wilcoxon tanpa koreksi, dan Shapiro biaya. Angka yang tersisa tidak berubah.
- **Gambar 2 lama (`fig_macro_f1_input`) dihapus dari naskah** karena hanya mengulang kolom macro-F1 Tabel III. Berkas gambarnya tetap ada di `figures/`. Rujukan di IV-C dialihkan ke Tabel III. Jika dospem ingin grafik ini tetap ada, naskah akan bertambah sekitar 0,4 kolom.
- Definisi Tabel III dan IV dipindah ke sebelum III-G di source agar keduanya tampil di halaman 4, dekat rujukan pertamanya.

## 4. Bibliografi dan tata letak

- `references.bib`: `{LLMs}`, `{BERT}`, `{SARC}` (Zhang) dan `{BERT}` (Jiménez) dilindungi dari huruf kecil. Tidak ada referensi yang ditambah atau dihapus (18 entri, semuanya disitasi).
- `\IEEEtriggeratref{10}` menyeimbangkan dua kolom daftar pustaka di halaman 6.
- Tidak ada perubahan margin, ukuran font, `\textheight`, `\textwidth`, atau `\vspace` negatif.

## 5. Kode

- `experiments/notebooks/07_test.ipynb` sel 29: `g.size().ohhindex` → `g.size().index` (hanya satu baris source; output tersimpan tidak diubah). Jika notebook sedang terbuka di VS Code, lakukan Revert File agar editor memuat versi baru.

## 6. File baru

- `REVISION_AUDIT.md`, `CHANGELOG_REVISI.md`, `ISSUES_PENDING.md`
