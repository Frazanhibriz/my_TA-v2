# Isu Terbuka — 2 November 2026

Isu berikut belum bisa diselesaikan dengan bukti yang ada atau membutuhkan keputusan/eksperimen dari peneliti. Tidak ada hasil yang dikarang untuk menutupnya.

## A. Butuh data dari peneliti

1. **[33] Identitas penulis.** Blok penulis masih berisi "Nama Pembimbing" dan "alamat email" (dua kali). Perlu nama pembimbing, urutan penulis, dan email institusi yang benar.
2. **Judul (T18 audit sebelumnya).** Judul masih "Akurasi dan Efisiensi Komputasi", padahal metrik utama adalah macro-F1. Judul tidak diubah karena mungkin terikat judul TA resmi. Opsi: "Analisis Trade-off antara Performa Klasifikasi dan Efisiensi Komputasi ...".

## B. Butuh eksperimen tambahan (di PC Windows RTX 5070 Ti, bukan di Mac)

3. **[03] Split per parent/thread.** 3,48% baris uji punya parent yang juga ada di train, dan dataset Kaggle tidak punya ID thread. Uji sensitivitas menunjukkan kenaikan dari parent tidak bergantung pada subset ini, tetapi klaim generalisasi ke percakapan baru tetap butuh split per parent (atau pendekatan thread) dan training ulang. Biaya: semua konfigurasi parent (minimal 12 run utama).
4. **[04] Konvergensi.** 24 dari 29 run terbaik di epoch 3. Untuk mengklaim konvergensi perlu run dengan epoch lebih banyak (mis. 5–6 epoch dengan early stopping) dan kurva dari `history.csv`. Saat ini paper hanya membatasi kesimpulan pada anggaran 3 epoch.
5. **[19] Learning rate model beku.** Run awal seed 42 menunjukkan DistilBERT 3 layer beku lebih baik pada LR 2e-5 (val 76,74%) daripada LR yang dipakai 1e-5 (76,11%). Pencarian LR khusus model beku (dan beberapa seed) akan menentukan apakah penurunan 1,47 poin DistilBERT memang lebih besar daripada RoBERTa.
6. **Beku penuh 1 seed.** Hanya deskriptif; tambah seed 43 dan 44 bila ingin diuji.
7. **[21]/[28] Biaya deployment.** Memori yang dilaporkan adalah memori training. Untuk rekomendasi deployment perlu mengukur memori inferensi dan latensi end-to-end (termasuk tokenisasi) pada beban kerja yang realistis.
8. **[27] Proporsi kelas alami.** Evaluasi pada data tidak seimbang (atau kalibrasi ambang) belum dilakukan.

## C. Belum bisa diverifikasi

9. **[01] Urutan waktu eksekusi.** Commit `c27ab04e` (16 Okt 2026 14:27:58) membuktikan kapan daftar 29 run dikunci, dan `runs.csv` tidak berisi metrik uji. Namun urutan waktu eksekusi sel nb07 (kapan skor uji pertama kali dihitung) tidak tercatat (`execution_count` kosong). Kalimat "dikunci sebelum skor data uji dihitung" bertumpu pada protokol peneliti dan struktur notebook.
10. **[32] Versi lingkungan.** Python, versi driver/CUDA runtime, dan cuDNN di PC training tidak tercatat; yang tercatat hanya torch 2.11.0+cu128 dan transformers 5.17.0.

## D. Usulan yang menunggu persetujuan (belum dilakukan)

11. **Referensi tambahan.** Sesuai aturan kerja, tidak ada referensi baru yang ditambahkan. Usulan bila disetujui: Devlin dkk. 2019 (BERT, disebut tetapi belum disitasi), Conneau dkk. 2017 (InferSent) atau Reimers & Gurevych 2019 (SBERT) sebagai asal bentuk fitur $[u; v; |u-v|; u \odot v]$ pada late fusion, dan Dietterich 1998 untuk McNemar. Setiap tambahan sekitar 2–3 baris di daftar pustaka; halaman 6 masih punya ruang.
12. **Gambar 2 lama.** `fig_macro_f1_input` dihapus karena mengulang Tabel III. Bisa dikembalikan bila dospem ingin; konsekuensinya sekitar 0,4 kolom tambahan (halaman 6 akan terisi lebih dari setengah).
13. **Versi bahasa Inggris.** Semua versi lama (termasuk `paper_en_ringkas.tex`) sudah dihapus atas permintaan peneliti (2 Nov 2026). Bila versi Inggris dibutuhkan, harus diterjemahkan ulang dari naskah revisi ini (versi lama masih ada di git `d5a3de98`).
14. **Target 5 halaman penuh.** Isi utama sudah selesai di halaman 5, tetapi daftar pustaka (18 entri) masih butuh sekitar satu kolom di halaman 6. Mencapai 5 halaman termasuk pustaka berarti memangkas sekitar satu kolom isi (misalnya Bagian II atau rincian metode), yang menurut saya akan mengurangi reproduksibilitas dan perbandingan kritis. Perlu keputusan apakah halaman 6 setengah terisi dapat diterima oleh venue tujuan.
