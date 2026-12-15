# 03 — Glosarium

Format per istilah: **definisi** · *di penelitian ini* · 🗣 kalimat untuk sidang. Urut alfabetis.

**AdamW** — Optimizer Adam dengan weight decay yang dipisah dari gradien. · *Weight decay 0,01, kecuali bias dan normalisasi (`src/training.py:169`).* · 🗣 "AdamW menyimpan dua nilai tambahan untuk setiap parameter yang dilatih, makanya membekukan layer menghemat memori."

**Attention head** — Satu perhitungan attention paralel dengan bobotnya sendiri. · *RoBERTa-base dan DistilBERT: 12 head per layer.* · 🗣 "Multi-head berarti attention dihitung beberapa kali dengan bobot berbeda, lalu hasilnya digabung."

**BF16 (bfloat16)** — Format angka 16 bit dengan rentang eksponen sama seperti 32 bit. · *Dipakai saat training dan pengukuran latensi (`src/training.py`, `autocast`).* · 🗣 "BF16 mempercepat dan menghemat memori; semua konfigurasi memakainya, jadi perbandingannya tetap adil."

**BitFit** — Fine-tuning yang hanya melatih bias (0,09% parameter BERT-base). · *Tidak diuji; dipakai sebagai acuan learning rate besar untuk level 0 dan ada di saran.* · 🗣 "BitFit dan pembekuan sama-sama hanya melatih sebagian parameter, tetapi BitFit belum saya uji."

**Bootstrap** — Mengambil ulang sampel secara acak berkali-kali untuk melihat sebaran suatu nilai. · *1.000 kali, yang diambil ulang adalah kelompok data uji, model tetap (`03:1219`).* · 🗣 "Bootstrap mengukur seberapa bergantung selisihnya pada pilihan data uji."

**Confidence interval (rentang kepercayaan)** — Rentang nilai yang kemungkinan memuat nilai sebenarnya. · *Rentang bootstrap 95% untuk setiap selisih; keputusan lebih baik mensyaratkan rentang tidak memuat nol.* · 🗣 "Rentang [0,12; 0,38] artinya selisihnya hampir pasti positif, tetapi kecil."

**Connected components** — Pengelompokan simpul graf yang saling terhubung. · *Comment dan parent dengan kunci teks yang sama disambung menjadi satu kelompok (`02_preprocessing.ipynb` sel 22).* · 🗣 "Satu kelompok selalu masuk ke satu bagian data, jadi teks yang sama tidak muncul di latih dan uji."

**Context-aware (sadar konteks)** — Model yang memakai informasi di luar teks yang ditebak. · *Konteksnya hanya parent comment.* · 🗣 "Model saya sadar konteks sebatas comment yang dibalas, bukan seluruh percakapan."

**Data leakage (kebocoran data)** — Informasi dari data uji ikut terlihat saat training sehingga skor terlalu bagus. · *Dicegah dengan pembagian per kelompok; eksperimen awal dibuang karena 4,45% baris uji bocor (`03:1146`).* · 🗣 "Kebocoran saya cegah lewat pembagian per kelompok dan saya buktikan dengan pengecekan irisan nol."

**Early fusion** — Parent dan comment digabung menjadi satu input sebelum masuk encoder. · *`<s> parent </s></s> comment </s>`; skor tertinggi 79,38 (RoBERTa level semua).* · 🗣 "Di early fusion, token comment bisa langsung memperhatikan token parent di setiap layer."

**Effect size (besar efek)** — Ukuran seberapa besar perbedaan, bukan hanya ada atau tidak. · *Selisih rata-rata macro-F1 dalam poin; ukuran baku tidak dilaporkan.* · 🗣 "Efeknya saya laporkan dalam poin macro-F1 agar langsung terbaca, misalnya 0,13 poin itu kecil."

**Embedding** — Pengubah token menjadi vektor angka, termasuk posisi. · *Ikut dibekukan pada level 6, 3, dan 0 (`src/training.py:155–166`).* · 🗣 "Di DistilBERT level 6, yang dibekukan hanya embedding."

**Encoder** — Tumpukan layer transformer yang membaca teks. · *RoBERTa 12 layer, DistilBERT 6 layer; di late fusion encoder yang sama dipakai dua kali.* · 🗣 "Late fusion tidak memakai dua encoder berbeda; encoder yang sama dijalankan dua kali."

**Epoch** — Satu kali seluruh data latih dibaca. · *3 epoch, ditetapkan aturan waktu; model diambil dari epoch dengan macro-F1 validasi tertinggi.* · 🗣 "RoBERTa paling bagus di epoch terakhir pada 58 dari 60 run, jadi mungkin masih bisa naik."

**Fine-tuning** — Melatih lagi model yang sudah dipralatih dengan data berlabel. · *Level semua = fine-tuning penuh.* · 🗣 "Fine-tuning menyesuaikan pengetahuan umum model ke tugas sarkasme."

**Friedman (uji)** — Uji non-parametrik untuk membandingkan lebih dari dua perlakuan pada blok yang sama. · *Empat level pembekuan di lima seed; p eksak ikut dihitung.* · 🗣 "Friedman hanya menunjukkan bahwa keempat level tidak sama, tidak menunjukkan yang mana."

**Generalisasi** — Kemampuan hasil berlaku di luar data yang diuji. · *Terbatas pada SARC berbahasa Inggris, seimbang, satu split, satu GPU.* · 🗣 "Saya tidak mengklaim hasil ini berlaku untuk bahasa Indonesia atau platform lain."

**Group split (pembagian per kelompok)** — Pembagian data per kelompok, bukan per baris. · *Kelompok > 0,5% data (5.004 baris) masuk ke data latih (`03:584`).* · 🗣 "Pembagiannya per kelompok supaya parent yang sama tidak terbelah ke latih dan uji."

**Head (kepala klasifikasi)** — Lapisan kecil di atas encoder yang mengeluarkan peluang kelas. · *592.130 parameter (comment saja dan early), 2.361.602 (late fusion); selalu dilatih.* · 🗣 "Head late fusion empat kali lebih besar, jadi perbandingan early vs late tidak murni satu faktor."

**Holm (koreksi)** — Koreksi untuk banyak uji: nilai p terkecil dikali jumlah uji, berikutnya dikali sisa uji, dan seterusnya. · *Per skenario: 18, 16, 8, dan 9 uji.* · 🗣 "Holm mencegah ada hasil yang tampak nyata hanya karena saya menguji banyak hal."

**Kuantisasi (INT8)** — Menyimpan bobot dengan angka 8 bit agar lebih kecil dan cepat. · *Tidak diuji; dilakukan Dubey 2026.* · 🗣 "Kuantisasi menurunkan biaya prediksi; pembekuan menurunkan biaya training."

**Knowledge distillation (distilasi pengetahuan)** — Melatih model kecil meniru model besar. · *DistilBERT adalah hasil distilasi BERT, bukan RoBERTa.* · 🗣 "Karena gurunya BERT, selisih RoBERTa dan DistilBERT tidak hanya soal jumlah layer."

**Late fusion** — Parent dan comment dibaca terpisah, lalu ringkasannya digabung sebelum head. · *Gabungan `[h_x; h_y; |h_x−h_y|; h_x·h_y]` mengikuti Conneau.* · 🗣 "Late fusion menambah waktu training 67–101% karena encoder dijalankan dua kali."

**Latensi** — Waktu untuk memproses satu data. · *Median dari 1.000 data, batch 1, BF16, tanpa tokenisasi (`03:1171`).* · 🗣 "Latensi DistilBERT sekitar setengah latensi RoBERTa."

**Layer freezing (pembekuan layer)** — Parameter layer tertentu tidak diubah saat training. · *Level semua, 6, 3, dan 0 layer teratas dilatih; layer bawah dan embedding dibekukan.* · 🗣 "Level 0 berarti seluruh encoder beku dan hanya head yang dilatih."

**Learning rate** — Besar langkah perubahan bobot setiap pembaruan. · *Kandidat 2×10⁻⁵ dan 3×10⁻⁵; level 0: 10⁻⁴ dan 10⁻³; naik 10% langkah awal lalu turun ke 0.* · 🗣 "Learning rate dipilih per konfigurasi dari data validasi, bukan dari data uji."

**LoRA** — Fine-tuning dengan menambahkan matriks kecil berperingkat rendah, sementara bobot asli dibekukan. · *Tidak diuji; ada di saran.* · 🗣 "LoRA adalah pembanding yang layak untuk penelitian berikutnya."

**Macro-F1** — Rata-rata F1 kelas sarkas dan F1 kelas bukan sarkas. · *Ukuran utama, ditetapkan sebelum data uji dibuka.* · 🗣 "Macro-F1 memberi bobot sama ke kedua kelas."

**Memori GPU** — Puncak memori yang dialokasikan PyTorch. · *`max_memory_allocated` saat training, tidak termasuk memori sistem (`03:1169`).* · 🗣 "Level 6 menghemat memori RoBERTa 47–48%."

**Noise label (label keliru)** — Label yang tidak sesuai isi sebenarnya. · *SARC: 1,0% sarkas dan 2,0% bukan sarkas keliru menurut Khodak; sisa "/s" sekitar 0,32% data uji.* · 🗣 "Label SARC berasal dari penulisnya sendiri, jadi ada yang keliru; pengaruhnya saya periksa."

**Overfitting** — Model terlalu menyesuaikan data latih sehingga skor validasi turun. · *DistilBERT level semua turun dari epoch 2 ke 3 (0/18 run naik), jadi model diambil dari epoch 2.* · 🗣 "Pemilihan epoch terbaik dari validasi mencegah model yang sudah overfit ikut dipakai."

**p-value (nilai p)** — Peluang mendapat selisih sebesar itu atau lebih jika sebenarnya tidak ada beda. · *Batas 0,05 setelah Holm.* · 🗣 "Nilai p bukan peluang hipotesis benar."

**Paired t-test (uji t berpasangan)** — Uji apakah rata-rata selisih berpasangan berbeda dari nol. · *Pasangan menurut seed, n = 5.* · 🗣 "Skor A dan B dipasangkan per seed, lalu lima selisihnya yang diuji."

**Parameter trainable vs total** — Total = semua bobot; trainable = yang diubah saat training. · *RoBERTa 124,6 juta total; level 6/3/0 melatih 43,1 / 21,9 / 0,59 juta (`03:923`).* · 🗣 "Pada level 6, 3, dan 0, jumlah parameter yang dilatih RoBERTa dan DistilBERT sama."

**Parent comment** — Comment yang dibalas. · *Satu-satunya konteks yang dipakai.* · 🗣 "Parent menaikkan skor 0,70–1,40 poin selama encoder ikut dilatih."

**Precision / Recall / F1 (biner)** — Precision: bagian tebakan sarkas yang benar. Recall: bagian comment sarkas yang ditemukan. F1: rata-rata harmonik keduanya. · *Dihitung dengan sarkas sebagai kelas positif.* · 🗣 "Di level 0, yang paling turun adalah recall sarkas."

**Pralatih (pre-training)** — Pelatihan awal model pada teks besar tanpa label. · *RoBERTa >160 GB teks; DistilBERT didistilasi dari BERT.* · 🗣 "Model tidak dilatih dari nol, hanya di-fine-tune."

**SARC** — Self-Annotated Reddit Corpus; label sarkas dari penanda "/s" penulisnya. · *Berkas Kaggle seimbang: 1.010.826 pasangan.* · 🗣 "Angka 1,3 juta adalah jumlah pernyataan sarkas di korpus lengkap, bukan ukuran berkas yang saya pakai."

**Seed** — Angka awal yang mengatur proses acak. · *Mengatur bobot awal head, urutan data, dan dropout; 42–46.* · 🗣 "Lima seed mengukur variasi karena training, bukan variasi karena pembagian data."

**Self-attention** — Setiap token menghitung seberapa besar perhatian ke token lain, lalu memperbarui artinya. · *Alasan early fusion bisa menghubungkan comment dan parent.* · 🗣 "Self-attention memakai query, key, dan value."

**Shapiro-Wilk** — Uji apakah data tersebar normal. · *Menandai 1 dari 51 perbandingan (`03:1233`).* · 🗣 "Uji normalitas lemah pada n = 5, makanya saya juga melihat Wilcoxon dan seed searah."

**Throughput** — Jumlah data yang diproses per detik. · *Diukur di kode (batch 32), tetapi tidak dilaporkan (`03:1245`).* · 🗣 "Saya melaporkan latensi batch 1, bukan throughput."

**Tokenisasi BPE / WordPiece** — Memecah teks menjadi potongan kata. · *RoBERTa: byte-level BPE (sekitar 50 ribu potongan). DistilBERT-cased: WordPiece. Batas 256 token; akhir parent dipotong lebih dulu.* · 🗣 "Teks yang sama bisa menjadi jumlah token berbeda di kedua model."

**TOST** — Dua uji satu arah untuk membuktikan selisih berada di dalam batas kesetaraan. · *Batas ±0,5 poin, ditentukan sendiri sebelum data uji dibuka.* · 🗣 "Tidak signifikan belum berarti sama; untuk menyatakan setara saya pakai TOST."

**Transformer** — Arsitektur jaringan saraf berbasis attention, tanpa RNN atau konvolusi. · *RoBERTa dan DistilBERT hanya memakai bagian encoder.* · 🗣 "Transformer memproses semua token sekaligus dan menghubungkannya lewat attention."

**Variance antar-seed (variasi antar-seed)** — Naik turunnya skor konfigurasi yang sama karena seed berbeda. · *Simpangan baku 0,03–0,13 poin (`03:1243`).* · 🗣 "Variasinya kecil, jadi batas setara 0,5 poin lebih besar dari naik turun antar-seed."

**Warmup** — Learning rate naik bertahap di awal training. · *7.507 dari 75.075 langkah (10%).* · 🗣 "Warmup mencegah perubahan bobot yang terlalu besar di awal."

**Wilcoxon (signed-rank)** — Uji berpasangan berbasis peringkat, tanpa asumsi normal. · *Pendukung; dengan 5 pasangan, p terkecil 0,031 (satu arah) atau 0,0625 (dua arah).* · 🗣 "Wilcoxon dengan lima seed tidak bisa memberi p di bawah 0,05 untuk uji dua arah, jadi hanya pendukung."

**`[CLS]` / `<s>`** — Token khusus di awal input; vektornya mewakili seluruh teks untuk klasifikasi. · *`<s>` di RoBERTa, `[CLS]` di DistilBERT, 768 angka (`03:781`).* · 🗣 "Head hanya membaca vektor token pertama."

**Accuracy** — Bagian tebakan yang benar dari seluruh data. · *Hampir sama dengan macro-F1 karena data seimbang (selisih terbesar 0,06).* · 🗣 "Accuracy bisa menyesatkan pada data tidak seimbang, makanya ukuran utama saya macro-F1."

**Ambang prediksi** — Batas peluang untuk menyatakan sarkas. · *0,5, ditetapkan di rencana analisis, tidak dioptimasi.* · 🗣 "Comment ditebak sarkas jika peluangnya 0,5 atau lebih."

**Analisis eksploratif (post-hoc)** — Analisis yang dibuat setelah hasil dilihat, hanya untuk menjelaskan. · *Per kelas, panjang parent, dan contoh baris (Subbab 4.3.6, Lampiran D).* · 🗣 "Analisis ini tidak diuji statistik dan tidak dipakai untuk kesimpulan baru."

**Best epoch (epoch terbaik)** — Epoch dengan macro-F1 validasi tertinggi. · *Model yang dinilai di data uji diambil dari epoch ini.* · 🗣 "Pada DistilBERT level semua, epoch terbaiknya epoch 2."

**Dropout** — Mengosongkan sebagian angka secara acak saat training agar model tidak terlalu hafal. · *Head RoBERTa 10%, DistilBERT 20%.* · 🗣 "Dropout tetap aktif juga di layer yang dibekukan."

**Eksperimen awal** — Eksperimen sebelum versi di buku, dengan pembagian data yang bocor 4,45%. · *Tidak dilaporkan sebagai hasil; dampak ke data uji sudah diperiksa (Subbab 3.5.3).* · 🗣 "Skor uji eksperimen awal sudah saya lihat, dan itu saya akui di buku."

**Fase 1 / fase 2** — Fase 1: dua learning rate × seed 42–44 untuk memilih; fase 2: learning rate terpilih × seed 45–46. · *Total 192 run, 120 run final.* · 🗣 "Seed 45 dan 46 tidak ikut memilih learning rate."

**GLUE** — Kumpulan tugas pemahaman bahasa Inggris untuk membandingkan model. · *Dipakai Sanh (DistilBERT 97% skor BERT) dan Sajjad.* · 🗣 "Angka 97% itu dari GLUE, bukan dari data sarkasme."

**Kaggle** — Situs tempat berkas data diunduh. · *Berkas `train-balanced-sarcasm.csv`, versi 4.* · 🗣 "Saya memakai versi seimbang SARC dari Kaggle."

**Konfigurasi** — Satu kombinasi model, strategi input, dan level pembekuan. · *2 × 3 × 4 = 24 konfigurasi.* · 🗣 "Setiap konfigurasi dilatih dengan lima seed."

**Kunci pembanding** — Teks yang dikecilkan hurufnya dan dibuang tanda bacanya, untuk mencari teks kembar. · *Dipakai untuk membuang duplikat dan membentuk kelompok; model tetap membaca teks asli.* · 🗣 "``German'' dan ``German.'' punya kunci yang sama, yaitu german."

**Level pembekuan** — Jumlah layer teratas yang tetap dilatih: semua, 6, 3, atau 0. · *Level 0 = seluruh encoder beku, hanya head dilatih.* · 🗣 "Level 6 di DistilBERT berarti hanya embedding yang dibekukan."

**Pooler** — Layer linear tambahan bawaan RoBERTa untuk token pertama. · *Ikut terhitung di catatan parameter late fusion, tetapi tidak dipakai.* · 🗣 "Selisih 590.592 parameter itu berasal dari pooler yang tidak dipakai."

**Run** — Satu kali training satu konfigurasi dengan satu seed dan satu learning rate. · *192 run utama, 58 run pembanding, dan 25 run pilot (24 konfigurasi + 1 run pemanasan GPU).* · 🗣 "Hasil akhir memakai 120 run."

**Simpangan baku** — Ukuran seberapa jauh nilai menyebar dari rata-ratanya. · *Antarseed 0,03–0,13 poin macro-F1.* · 🗣 "Variasi antarseed kecil, jauh di bawah batas setara 0,5 poin."

**Subreddit** — Komunitas topik di Reddit. · *Tidak diberikan ke model; hanya untuk eksplorasi.* · 🗣 "Persentase sarkas berbeda antarsubreddit, tetapi nama subreddit tidak dibaca model."

**Teks berganti peran** — Teks yang menjadi comment di data uji tetapi parent comment di data latih, atau sebaliknya. · *2,59% comment uji; mengeluarkannya justru menaikkan skor 0,08–0,18.* · 🗣 "Labelnya tidak bocor karena label hanya milik comment."

**Token type ID** — Penanda teks pertama dan kedua pada tokenizer BERT. · *Dihasilkan tokenizer DistilBERT tetapi tidak dipakai, karena DistilBERT tidak punya bagian untuk membacanya.* · 🗣 "DistilBERT membuang token-type embedding saat distilasi."

**Uji tambahan** — Uji yang ditambahkan setelah data uji dilihat. · *7 uji: arah sebaliknya di level 0 (Skenario 2) dan RoBERTa vs DistilBERT level semua (Skenario 4); Holm sendiri.* · 🗣 "Uji tambahan dilaporkan terpisah dari uji utama."

**VADER** — Alat analisis sentimen berbasis kamus dan aturan untuk media sosial. · *Hanya untuk eksplorasi nada kalimat comment dan parent.* · 🗣 "VADER menilai kata, sehingga sarkasme yang terdengar positif tetap diberi skor positif."
