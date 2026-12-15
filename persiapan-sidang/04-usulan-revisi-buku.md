# 04 — Usulan Revisi Buku

Format: **lokasi** → teks lama → teks baru, dengan alasannya. Urut dari prioritas tertinggi.

**Status (8 Des):** R1, R2, dan R3 **sudah diterapkan** (sel baru `rancangan_pengujian.ipynb` bagian 16; Bab 3, 4, 5, dan Abstrak). R4–R8 belum.

---

## R1 — Klaim epoch "level semua sudah datar" (PRIORITAS 1, MAYOR)

**Langkah 0 (wajib dulu):** tambahkan sel di `experiments/notebooks/rancangan_pengujian.ipynb` yang menghitung perubahan macro-F1 validasi epoch 2 → 3 **per model** (seed 42–44, kedua kandidat) dan jumlah run final per epoch terbaik, lalu simpan ke CSV dan cetak path-nya. Angka di bawah sudah saya cek dengan skrip ringan dari `data/training_v2/full/history.csv` dan `bab4_semua_run.csv`, tetapi belum ada di notebook. Aturan buku melarang angka tanpa sel notebook.

**Lokasi:** `buku_ta/buku/bagian/03-perancangan-sistem.tex:995`

- **Lama:** "Dari epoch 2 ke 3, level semua sudah datar."
- **Baru:** "Dari epoch 2 ke 3, rata-rata level semua hampir tidak berubah, tetapi arah kedua model berlawanan. RoBERTa level semua masih naik 0,26 dan 0,32 poin, dengan 8 dan 9 dari 9 run naik, sedangkan DistilBERT level semua turun 0,26 dan 0,37 poin dan tidak ada run yang naik."
- **Lama (kalimat penutup paragraf yang sama):** "Jadi skor level 6, 3, dan 0 mungkin masih bisa naik jika dilatih lebih lama, terutama level 3 dan 0."
- **Baru:** "Pada 120 run final, RoBERTa mencapai skor validasi tertinggi di epoch 3 pada 58 dari 60 run, sedangkan DistilBERT level semua selalu di epoch 2. Jadi RoBERTa di semua level, serta DistilBERT level 3 dan 0, mungkin masih bisa naik jika dilatih lebih lama."
- **Alasan:** kata "datar" muncul dari menggabungkan dua model yang berlawanan arah. Penguji yang mengecek Lampiran A (kolom epoch) akan melihat RoBERTa hampir selalu terbaik di epoch 3.

**Lokasi:** `05-kesimpulan-dan-saran.tex:33` (Saran 5)

- **Lama:** "Skor validasi level 3 dan 0 masih naik dari epoch 2 ke 3 (Subbab~\ref{sec:atur-training})"
- **Baru:** "Skor validasi RoBERTa di semua level, serta DistilBERT level 3 dan 0, masih naik dari epoch 2 ke 3 (Subbab~\ref{sec:atur-training})"

**Tambahan (opsional) di Subbab 4.3.4**, setelah kalimat bahwa selisih kedua model tidak hanya dari jumlah layer (`05:14` punya padanan di Bab 4):
- **Baru:** "Selain itu, RoBERTa masih naik pada epoch terakhir, sedangkan DistilBERT level semua tidak. Jadi besar selisih kedua model belum tentu sama jika jumlah epoch ditambah."

**Juga perbarui** `buku_ta/persiapan_sidang/persiapan_sidang.tex` pada pertanyaan "Level 6 masih naik di epoch ketiga…".

---

## R2 — Abstrak: makna "6 layer" untuk DistilBERT (PRIORITAS 2, MINOR)

**Lokasi:** `00-abstrak.tex:3`
- **Lama:** "Hasilnya, melatih hanya 6 layer teratas memberi macro-F1 yang setara dengan melatih semua layer dalam batas 0,5 poin, dengan waktu training RoBERTa 35,0\% sampai 40,1\% lebih singkat."
- **Baru:** "Pada RoBERTa, melatih hanya 6 dari 12 layer memberi macro-F1 yang setara dengan melatih semua layer dalam batas 0,5 poin, dengan waktu training 35,0\% sampai 40,1\% lebih singkat."

**Lokasi:** `00-abstract.tex:3`
- **Lama:** "Training only the top 6 layers matched training all layers within 0.5 macro-F1 points while cutting RoBERTa training time by 35.0\% to 40.1\%."
- **Baru:** "For RoBERTa, training only 6 of 12 layers matched training all layers within 0.5 macro-F1 points while cutting training time by 35.0\% to 40.1\%."

**Alasan:** pada DistilBERT, "6 layer teratas" berarti semua layer dilatih dan hanya embedding yang beku (`04:426`).

## R3 — Abstrak: syarat early fusion (PRIORITAS 2, MINOR)

**Lokasi:** `00-abstrak.tex:3` (kalimat terakhir)
- **Lama:** "Jadi, pembekuan layer bawah dapat menekan biaya training dengan selisih skor yang kecil, dan early fusion menjadi cara yang lebih murah memakai parent comment selama encoder tidak dibekukan seluruhnya."
- **Baru:** "Jadi, pembekuan layer bawah menekan biaya training dengan selisih skor kecil, sedangkan early fusion selalu lebih murah daripada late fusion tetapi hanya menaikkan skor selama encoder ikut dilatih."

**Lokasi:** `00-abstract.tex:3`
- **Lama:** "Thus, freezing lower layers reduces training cost with a small score difference, and early fusion is the cheaper way to use the parent comment unless the encoder is fully frozen."
- **Baru:** "Thus, freezing lower layers cuts training cost with a small score difference, while early fusion is always cheaper than late fusion but helps only when the encoder is trained."

**Supaya tetap ≤ 200 kata, sekalian ubah:**
- ID: "saat jumlah layer yang dilatih sama, yaitu 6 atau 3 layer," → "saat sama-sama melatih 6 atau 3 layer,"; "uji kesetaraan TOST" → "TOST"; "seluruh layer model transformer" → "seluruh layer transformer".
- EN: "Sarcasm causes sentiment analysis on social media to misread" → "Sarcasm causes social media sentiment analysis to misread".

Hasil hitungan setelah R2 + R3: ID **200** kata, EN **199** kata.

**Alasan:** early fusion lebih murah di semua 8 pasangan (`bab4_biaya_fusion.csv`, rasio waktu 1,63–1,94×). Yang bersyarat adalah manfaat skornya.

---

## R4 — Daftar Istilah masih kosong (PRIORITAS 3, MINOR)

**Lokasi:** `00-daftar-istilah.tex:3`
- **Lama:** `\isi{istilah} & \isi{penjelasan singkat dengan bahasa sehari-hari}\\`
- **Baru:** 15–25 baris dari `03-glosarium.md` (definisi singkatnya saja), misalnya early fusion, late fusion, pembekuan layer, head, macro-F1, seed, TOST, Holm, bootstrap, latensi, parent comment, SARC, encoder, embedding, learning rate.

## R5 — Kata Pengantar dan Ucapan Terima Kasih (PRIORITAS 3)

**Lokasi:** `00-kata-pengantar.tex`, `00-ucapan-terima-kasih.tex`. Ditulis sendiri.

## R6 — Sebutkan ukuran besar efek secara eksplisit (PRIORITAS 4, MINOR)

**Lokasi:** `03-perancangan-sistem.tex:1243`, setelah kalimat "Karena itu, kata setara di buku ini selalu berarti setara dengan batas 0,5 poin."
- **Tambahan:** "Besar efek dilaporkan sebagai selisih rata-rata macro-F1 dalam poin beserta rentang bootstrap 95\%. Ukuran baku seperti Cohen's d tidak dihitung."
- **Alasan:** menutup pertanyaan "effect size-nya apa?" dengan jawaban yang sudah tertulis.

## R7 — Putuskan judul final (PRIORITAS 4)

**Lokasi:** `buku_ta/buku/main.tex:41`.
- **Sekarang:** "Pengaruh Pembekuan Layer dan Parent Comment terhadap Performa dan Biaya Komputasi RoBERTa dan DistilBERT untuk Deteksi Sarkasme"
- **Alternatif di brief:** "Pengaruh Pembekuan Lapisan dan Komentar Induk terhadap Kinerja dan Biaya Komputasi RoBERTa dan DistilBERT untuk Deteksi Sarkasme"
- **Catatan:** kalau versi Indonesia dipilih, tambahkan padanan di Daftar Istilah (lapisan = layer, komentar induk = parent comment) dan satu kalimat di Bab 1 bahwa istilah Inggris dipakai di isi buku. Ingat catatan memori: dospem pernah mengkritik judul, dan 3 opsi judul tersimpan tetapi belum diterapkan.

## R8 — Cetak miring istilah asing (PRIORITAS 5, KOSMETIK)

- Tanyakan aturan FIF ke pembimbing (**TIDAK TERVERIFIKASI**).
- Kalau wajib miring, definisikan makro (misalnya `\newcommand{\asing}[1]{\textit{#1}}`) dan terapkan pada istilah yang belum diserap, seperti *training*, *layer*, *comment*, *parent comment*, *early fusion*, *late fusion*, dan *seed*. Jangan diterapkan manual satu per satu.

---

## Yang TIDAK perlu direvisi (cukup disiapkan jawabannya)

- Eksperimen awal (`03:1146–1148`): sudah diungkap dengan lengkap.
- Batas setara 0,5 poin dan n = 5 seed (`03:1243`, `05:18`): sudah diungkap dengan sensitivitas batas.
- Head late fusion lebih besar dan learning rate berbeda: sudah diungkap di Bab 3 dan 4.
- Satu split, tanpa k-fold (`03:586–588`): sudah diungkap.
- Akun yang sama di latih dan uji (`03:634–636`): sudah diperiksa dan diungkap.
