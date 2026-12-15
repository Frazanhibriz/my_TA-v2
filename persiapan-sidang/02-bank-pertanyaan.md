# 02 — Bank Pertanyaan Penguji

Singkatan lokasi: `01:` sampai `06:` = `buku_ta/buku/bagian/0X-*.tex:baris`; CSV = `data/processed/tables/`.
Semua jawaban hanya memakai data penelitian ini. Kalau datanya tidak mendukung, jawabannya mengakui itu.

## Kartu angka (hafalkan)

| Hal | Angka | Sumber |
|---|---|---|
| Data | 1.010.826 mentah → 1.000.864 bersih; latih 800.788 / validasi 100.103 / uji 99.973 | `02_preprocessing.ipynb` sel 31 |
| Desain | 2 model × 3 input × 4 level = 24 konfigurasi; 192 run (149,5 jam); 120 run final (5 seed) | `03:586`, `bab4_jumlah_run.csv` |
| Skor terbaik | RoBERTa early fusion level semua 79,38; level 6 79,35 | `bab4_skor.csv` |
| Skenario 1 | semua − level 6: −0,03 sampai 0,16 (setara); level 3: 0,25–0,64; level 0: 8,13–14,21 | `bab4_skenario1.csv` |
| Hemat level 6 (RoBERTa) | waktu 35,0–40,1%, memori 47,1–48,1%; DistilBERT waktu 7,4–11,4% | `bab4_hemat_pembekuan.csv` |
| Skenario 2 | parent +0,70 sampai +1,40 (level semua/6/3); level 0 early −2,05 / −3,62 | `bab4_skenario2.csv` |
| Biaya parent | early +2,8–4,3% waktu; late +67,1–100,7% waktu, +72,9–105,9% latensi | `bab4_biaya_parent.csv` |
| Skenario 3 | RoBERTa early lebih baik 0,28–0,52; level 0 late lebih baik 2,40 / 3,47 | `bab4_skenario3.csv` |
| Skenario 4 | RoBERTa lebih tinggi 1,43–2,07 (level 6, 3); DistilBERT 97,39–98,18% skor RoBERTa, latensi sekitar setengahnya | `bab4_skenario4.csv`, `bab4_biaya_model.csv` |
| Variasi antar-seed | simpangan baku 0,03–0,13 poin | `03:1243` |

---

## 1. Latar belakang & motivasi

**Q-LB-1.** "Kenapa deteksi sarkasme penting? Apa hubungannya dengan biaya komputasi?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Maksud tersembunyi:** apakah dua masalah di judul (performa dan biaya) benar-benar nyambung, atau cuma ditempel.
- **Jawaban:** Sarkasme membuat analisis sentimen salah membaca maksud penulis (Zhang dkk., `01:6`). Untuk mengenalinya, model perlu konteks, misalnya parent comment. Tetapi menambah konteks dan melatih model penuh itu mahal: di data saya, late fusion menambah waktu training 67–101% (`bab4_biaya_parent.csv`). Jadi pertanyaannya praktis: konfigurasi mana yang skornya cukup dengan biaya paling kecil.
- **Kalau dikejar lagi:** "Mahal untuk siapa?" → untuk pengembang dengan GPU terbatas. Di penelitian ini satu GPU RTX 5070 Ti (`01:Batasan`).
- **Jangan bilang:** "Penelitian ini membuat sistem deteksi sarkasme yang efisien untuk industri." Yang dilakukan adalah perbandingan, bukan sistem siap pakai.

**Q-LB-2.** "Bukankah sudah banyak penelitian sarkasme dengan transformer? Apa yang belum?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Maksud tersembunyi:** kebaruan, dan apakah tinjauan pustakanya jujur.
- **Jawaban:** Dari penelitian sarkasme di Tabel 2.1, belum ada yang menguji pembekuan layer. Dubey 2026 sudah meneliti efisiensi, tetapi dengan model ringkas, kuantisasi INT8, dan distilasi, pada subset 7.370 data (`02:158`, `02:174`). Yang baru di sini adalah menguji tiga pilihan sekaligus (pembekuan, cara memakai parent, ukuran model) pada data yang sama, dengan 5 seed dan uji kesetaraan.
- **Kalau dikejar lagi:** "Jadi kontribusinya cuma membandingkan?" → Ya, dan itu ditulis terang: tidak mengusulkan arsitektur baru (`02:176`). Kontribusinya adalah bukti terukur kapan penghematan hanya menurunkan skor sedikit dan kapan menurunkannya banyak.
- **Jangan bilang:** "Belum ada yang meneliti efisiensi deteksi sarkasme." Dubey sudah.

**Q-LB-3.** "Data SARC seimbang 50:50, padahal di Reddit sarkasme cuma sekitar 0,25%. Apa gunanya?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** validitas eksternal.
- **Jawaban:** Benar, dan itu batasan. Khodak menyebut sekitar 0,25% (`03:171`). Berkas Kaggle yang saya pakai seimbang, jadi hasil saya berlaku untuk setting seimbang. Karena itu ukuran utamanya macro-F1, bukan accuracy. Pengujian pada proporsi asli ada di saran (`05:42`).
- **Jangan bilang:** "Hasilnya pasti sama di data tidak seimbang."

**Q-LB-4.** "Apa manfaat penelitian ini untuk Indonesia, padahal datanya bahasa Inggris?"
- **Kemungkinan ditanya:** Sedang
- **Maksud tersembunyi:** apakah kamu mengklaim lebih dari yang diuji.
- **Jawaban:** Manfaat langsungnya ada pada cara memilih konfigurasi: pembekuan layer dan early fusion bisa menekan biaya tanpa banyak menurunkan skor, setidaknya pada SARC. Apakah pola yang sama berlaku untuk bahasa Indonesia belum diuji, dan itu ada di saran (`05:42`).
- **Jangan bilang:** "Hasil ini bisa langsung dipakai untuk komentar berbahasa Indonesia."

## 2. Kebaruan & posisi

**Q-KB-1.** "Dubey 2026 juga membandingkan RoBERTa dan DistilBERT plus biayanya. Bedanya apa?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** apakah kamu benar-benar membaca paper pembanding.
- **Jawaban:** Dubey memakai subset 7.370 data, menguji model ringkas, INT8, dan distilasi, dan tidak menguji pembekuan layer. Ada juga ketidakkonsistenan di paper mereka: F1 SARC tertulis 95,6 di satu tabel dan 75,8 di tabel lain. Saya memakai 1.000.864 pasangan, menguji pembekuan dan dua cara fusion, dan semua perbandingan diuji dengan t-test, bootstrap, dan TOST.
- **Kalau dikejar lagi:** "Hasil Anda sejalan atau tidak?" → arah RoBERTa > DistilBERT sejalan. Bedanya, di data mereka selisihnya tidak signifikan (p = 0,064), sedangkan di sini signifikan (`04:959`).
- **Jangan bilang:** "Penelitian Dubey salah." Cukup sebut perbedaan setup.

**Q-KB-2.** "Kenapa skor Anda cuma sekitar 79, padahal paper lain di SARC sampai 95?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Maksud tersembunyi:** apakah modelmu lemah, atau perbandingannya tidak adil.
- **Jawaban:** Skornya tidak bisa dibandingkan langsung (`02:172`). Yang berbeda: subset 7.370 data vs 1 juta, split 80/20 tanpa uji terpisah (Zhang), lowercase dan lematisasi, dan split saya dikelompokkan agar teks yang sama tidak bocor ke data uji. Di paper Dubey sendiri ada angka 95,6 dan 75,8 untuk SARC. Pembanding yang paling dekat adalah Kumar dan Anand di Reddit, dengan F1 63,83–69,11 (`02:71`).
- **Kalau dikejar lagi:** "Berarti 79 itu bagus?" → Saya tidak mengklaim terbaik. Yang saya klaim hanya perbandingan antar-konfigurasi di setup yang sama.
- **Jangan bilang:** "Paper mereka bocor datanya." Itu tidak bisa dibuktikan.

## 3. Dataset & prapemrosesan

**Q-DS-1.** "Apa saja yang dibersihkan dan kenapa huruf kapital dipertahankan?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** apakah prapemrosesan punya alasan.
- **Jawaban:** Pembersihan ringan: entitas HTML, tautan, URL, tag HTML, spasi, baris kosong, label bertentangan, duplikat, dan sisa "/s". Totalnya 9.962 baris (0,99%) dibuang (`03:551`). Kapital dan tanda baca dipertahankan karena Prakash menyebutnya sebagai ciri sarkasme (`03:392`), dan tokenizer kedua model peka huruf.
- **Kalau dikejar lagi:** "Sudah diuji manfaat kapitalnya?" → Belum. Tertulis bahwa manfaatnya tidak diuji terpisah.

**Q-DS-2.** "Label SARC dari tag /s. Seberapa yakin labelnya benar?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Maksud tersembunyi:** noise label.
- **Jawaban:** Khodak memeriksa manual 1.000 comment: 1,0% label sarkas dan 2,0% label bukan sarkas keliru (`03:150`). Di data saya masih ada sisa "/s" terpotong, sekitar 0,32% data uji. Training ulang early fusion level semua tanpa sisa itu mengubah skor +0,05 dan −0,06 poin, dan keduanya setara menurut TOST (`03:549`).
- **Kalau dikejar lagi:** "Konfigurasi lain?" → Tidak diuji. Itu ditulis (`03:549`, saran `05:44`).
- **Jangan bilang:** "Labelnya bersih."

**Q-DS-3.** "Kenapa parent comment saja? Kenapa tidak seluruh thread?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Berkas Kaggle hanya berisi comment dan parent-nya, tanpa ID thread (`RENCANA_ANALISIS.md` bagian 2). Kumar dan Anand memakai seluruh percakapan, dan itu sudah saya bedakan di Bab 2 (`02:75`).

**Q-DS-4.** "Kenapa memakai berkas Kaggle, bukan SARC asli dari pembuatnya?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Berkas Kaggle `train-balanced-sarcasm.csv` adalah versi seimbang SARC yang menyediakan comment dan parent comment dalam satu tabel. Sumber dan versinya ditulis di catatan kaki (`03:105`). Ukurannya 1.010.826 pasangan, lebih kecil dari angka 1,3 juta pada paper Khodak, dan itu sudah saya jelaskan (`03:111`).

**Q-DS-5.** "Kenapa label tidak Anda periksa manual?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Satu juta pasangan tidak mungkin dicek satu per satu. Saya memakai perkiraan Khodak (1,0% dan 2,0% keliru) dan memeriksa sisa "/s" dengan pola teks. Ketepatan pola itu belum dicek manual pada sampel besar, dan itu tertulis sebagai keterbatasan (`03:549`).

## 4. Kebocoran data

**Q-KBC-1.** "Bagaimana Anda menjamin parent comment yang sama tidak ada di train dan test?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Maksud tersembunyi:** paham *leakage* atau tidak, dan bisa membuktikan dari kode.
- **Jawaban:** Comment dan parent yang saling terhubung lewat kunci teks digabung menjadi satu kelompok dengan *connected components* (`02_preprocessing.ipynb` sel 22). Satu kelompok selalu masuk ke satu split. Setelah dibagi, ada `assert` bahwa irisan pasangan, comment, parent, `raw_idx`, dan `group_id` antar-split semuanya nol (sel 25). Contoh di Gambar 3.8: "German" dan "German." satu kelompok di data uji.
- **Kalau dikejar lagi:** "Kenapa kelompok terbesar 36.065 baris ke train?" → Kelompok itu disatukan oleh balasan umum seperti "Yes". Kalau masuk uji, ia mengisi lebih dari sepertiga data uji, jadi kelompok di atas 0,5% (5.004 baris) dimasukkan ke train (`03:584`). Batas 0,5% itu ditentukan sendiri.
- **Jangan bilang:** "Tidak ada kebocoran sama sekali." Kalimat yang mirip tetapi tidak sama kuncinya masih bisa di dua split (`03:611`).

**Q-KBC-2.** "Akun yang sama ada di train dan test? Model bisa hafal gaya orang."
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Ya, 92,73% comment uji ditulis akun yang juga ada di data latih (`03:634`). Saya cek dengan mengeluarkannya: tersisa 7.268 baris, skor berubah −0,39 sampai +0,78, dan 48 dari 51 perbandingan tetap searah (`03:636`). Yang berbalik selisihnya semula paling besar 0,04. Pembagian per akun ada di saran (`05:39`).
- **Kalau dikejar lagi:** "Pengaruh saat training?" → Tidak diuji, hanya di sisi data uji (`03:636`).

**Q-KBC-3.** "Anda pernah melihat skor uji eksperimen sebelumnya. Bukankah itu p-hacking?"
- **Kemungkinan ditanya:** Tinggi (kalau penguji membaca Subbab 3.5.3)
- **Maksud tersembunyi:** integritas.
- **Jawaban:** Benar, eksperimen awal ada dan skor ujinya sudah dilihat. Itu saya tulis terang (`03:1146`). Eksperimen awal dibuang karena split-nya bocor: 4,45% baris uji punya parent yang sama dengan data latih. Untuk eksperimen di buku, rencana analisis di-commit sebelum data uji dibuka (`8acb8adf`), learning rate dikunci otomatis (`876afcec`), dan 10.071 pasangan uji yang pernah jadi uji eksperimen awal sudah saya keluarkan dan hitung ulang: berubah −0,05 sampai +0,07, urutan tetap (`03:1148`).
- **Kalau dikejar lagi:** "Jadi rancangan dipengaruhi hasil lama?" → Ya, dan itu tidak bisa dihilangkan. Itu saya akui di kalimat terakhir `03:1148`.
- **Kalau dikejar lagi (2):** "Ada percobaan lain sebelum itu?" → Ada, percobaan skenario kecil 18 run pada subset 200.000 pasangan (40.000 latih, 20.000 validasi). Percobaan itu hanya dinilai dengan data validasi dan data ujinya tidak dibuka (`03:1146`; `rancangan_pengujian.ipynb` bagian 18).
- **Jangan bilang:** "Eksperimen awal tidak ada hubungannya."

## 5. Arsitektur model

**Q-AM-1.** "Head RoBERTa dan DistilBERT beda. Adil tidak membandingkannya?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Head bawaan dipertahankan agar setiap model dipakai seperti aslinya (`03:806`). Besarnya sama, 592.130 parameter, tetapi bentuknya beda (tanh vs ReLU, dropout 10% vs 20%). Jadi perbedaan head ikut masuk ke Skenario 4 dan tidak diuji terpisah. Itu ditulis.

**Q-AM-2.** "DistilBERT itu hasil distilasi BERT, bukan RoBERTa. Kenapa dibandingkan dengan RoBERTa?"
- **Kemungkinan ditanya:** Sedang
- **Maksud tersembunyi:** jebakan konsep.
- **Jawaban:** Benar, gurunya BERT. Karena itu selisihnya tidak hanya dari jumlah layer: data pralatih, tokenizer, dan head juga beda (`05:14`). Pilihan ini mengikuti pasangan yang dibandingkan Dubey. DistilRoBERTa ada di saran (`05:41`).
- **Jangan bilang:** "DistilBERT adalah versi kecil RoBERTa."

## 6. Fusi konteks

**Q-FK-1.** "Jelaskan beda early dan late fusion di implementasi Anda."
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Early fusion: parent dan comment digabung jadi satu input `<s> parent </s></s> comment </s>`, jadi token keduanya saling memperhatikan di setiap layer. Late fusion: encoder yang sama dijalankan dua kali, sekali untuk parent dan sekali untuk comment (`03:851`). Ringkasan token pertama keduanya digabung `[h_x; h_y; |h_x−h_y|; h_x·h_y]` seperti Conneau, lalu masuk head (`src/training.py:110–141`). Potongan teksnya sama persis (`03_tokenization.ipynb` sel 10).

**Q-FK-2.** "Kenapa early fusion turun di level 0, sedangkan late fusion tidak?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Penyebabnya belum pasti. Yang terukur: dugaan Kumar bahwa parent yang panjang mendominasi input hanya sebagian didukung. Penurunan early fusion lebih besar pada parent di atas median 14 kata, tetapi tetap turun pada parent pendek (Bab 4, Skenario 2; Lampiran D). Late fusion beda di dua hal sekaligus, cara membaca teks dan ukuran head (2,36 juta vs 0,59 juta parameter), jadi tidak bisa dipisahkan (`04:703`).
- **Kalau dikejar lagi:** "Kenapa tidak dicek attention-nya?" → Bobot model tidak disimpan, jadi isi model tidak bisa diperiksa (`04:521`). Itu saran pertama (`05:29`).
- **Jangan bilang:** "Karena parent mendominasi input." Itu dugaan, bukan temuan.

**Q-FK-3.** "Apakah naiknya skor karena model paham hubungan comment–parent, atau karena parent sendiri sudah memberi petunjuk?"
- **Kemungkinan ditanya:** Tinggi (penguji yang paham)
- **Jawaban:** Tidak bisa dipastikan. Model yang hanya membaca parent tidak diuji (`02:79`, `05:30`). Pada data ini 950.127 dari 967.807 parent hanya punya satu balasan, jadi parent bisa saja membawa petunjuk label sendiri.
- **Jangan bilang:** "Model memahami konteks percakapan."

**Q-FK-4.** "Ada contoh nyata parent membantu?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Pada RoBERTa level semua, 1.058 baris uji salah ditebak comment saja di kelima seed tetapi benar ditebak early fusion; kebalikannya 660 baris. Contohnya comment "9Gag" yang membalas "What is going to replace Reddit?" (Tabel 4.26–4.27). Di level 0 kebalikannya lebih banyak (9.581 vs 7.697).
- **Kalau dikejar lagi:** "Contohnya dipilih-pilih?" → Diambil acak seed 42 dengan aturan yang di-commit sebelum dihitung (`6f3263c8`). Aturan SARA ditambah setelah contoh pertama dilihat, dan itu ditulis terbuka.

**Q-FK-5.** "Kenaikan pada late fusion itu karena parent comment, atau karena head-nya empat kali lebih besar?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** apakah kamu sadar perbandingan Skenario 2 untuk late fusion tidak murni satu faktor.
- **Jawaban:** Tidak bisa dipisahkan. Pada late fusion, yang berbeda dari comment saja adalah adanya parent comment **dan** head yang lebih besar (2.361.602 vs 592.130 parameter), dan pada RoBERTa late level 6 juga learning rate-nya (`04:529`). Yang murni karena parent hanya early fusion, karena head-nya sama.
- **Jangan bilang:** "Semua kenaikan pada late fusion berasal dari parent comment."

## 7. Pembekuan layer

**Q-PL-1.** "Kenapa yang dibekukan layer bawah, bukan layer atas?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Sajjad dkk. menjelaskan layer bawah memodelkan hubungan kata yang berdekatan dan menjadi masukan penting bagi layer di atasnya, sedangkan layer atas lebih terarah ke tugas pralatih (`02:88`). Jadi layer bawah dipertahankan dan layer atas yang disesuaikan.
- **Kalau dikejar lagi:** "Sudah dibandingkan dengan membekukan layer atas?" → Belum.

**Q-PL-2.** "Level 6 di RoBERTa dan DistilBERT itu sama atau tidak?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** jebakan definisi.
- **Jawaban:** Tidak sama maknanya. Di RoBERTa, level 6 membekukan embedding dan 6 dari 12 layer. Di DistilBERT, hanya embedding yang dibekukan karena modelnya memang 6 layer (`04:426`). Yang sama adalah jumlah parameter yang dilatih, 43,1 juta (Tabel `param-latih`, `03:923`). Karena itu penghematan DistilBERT di level 6 kecil, 7,4–11,4%.

**Q-PL-3.** "Kenapa level 0 jatuh 8–14 poin? Bukan karena learning rate-nya beda?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Level 0 memakai 10⁻⁴/10⁻³, karena head saja perlu learning rate lebih besar, mengikuti BitFit (`03:1008`). Kalau head dilatih dengan 2×10⁻⁵ atau 3×10⁻⁵, skornya justru lebih rendah di 18/18 pasangan (`03:1010`). Dengan learning rate yang sama pun, level semua tetap lebih tinggi 9,19–15,07 poin (`04:517`). Yang paling turun adalah recall sarkas, dan model level 0 menebak sarkas pada 45,48–47,36% data, padahal sebenarnya 50,39% (`04:519`).
- **Jangan bilang:** "Karena encoder beku tidak bisa memahami sarkasme." Mekanismenya tidak diperiksa.

**Q-PL-4.** "Kalau dibekukan, kok latensi tidak turun?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Layer yang dibekukan tetap dijalankan saat prediksi. Yang hilang hanya gradien dan *optimizer state* saat training. Latensi hanya berubah −5,0% sampai +10,2% (`05:8`); penyebab variasi kecil itu tidak diuji.

## 8. Setup training

**Q-ST-1.** "Kenapa cuma 3 epoch? RoBERTa Anda masih naik di epoch 3."
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** konvergensi dan keadilan.
- **Jawaban:** Jumlah epoch ditentukan aturan waktu yang ditulis sebelum training: 4 epoch kalau perkiraan ≤ 145 jam; perkiraannya 216,7 jam, jadi 3 epoch (`03:995`; `08_training_v2.ipynb` sel 11). Benar, RoBERTa mencapai skor validasi terbaik di epoch 3 pada 58 dari 60 run final, sedangkan DistilBERT level semua sudah turun setelah epoch 2 (`bab4_semua_run.csv`, kolom `best_epoch`). Jadi RoBERTa mungkin masih bisa naik. Karena RoBERTa yang masih naik, selisih RoBERTa vs DistilBERT kemungkinan tidak akan mengecil dengan epoch tambahan, tetapi itu belum diuji.
- **Kalau dikejar lagi:** "Rata-ratanya kan datar?" → Rata-rata gabungan memang hampir nol, tetapi itu karena RoBERTa naik dan DistilBERT turun. Angka per model sudah saya tulis di Subbab 3.5.1 (`rancangan_pengujian.ipynb` bagian 16).
- **Jangan bilang:** "Semua model sudah konvergen."

**Q-ST-2.** "Learning rate tiap konfigurasi beda. Bukankah itu membuat perbandingan tidak adil?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Setiap konfigurasi mendapat jumlah kandidat, seed, dan aturan pilih yang sama, dan pilihannya dari validasi (`03:1142`). Saya cek: kalau semua memakai 2×10⁻⁵, arah 36/36 perbandingan level semua/6/3 sama; kalau semua 3×10⁻⁵, 29/36. Yang berbalik selisihnya paling besar 0,2 poin, dan itu terutama level semua vs level 6. Makanya kesimpulan level 6 dibaca "selisihnya kecil" (`05:8`).

**Q-ST-3.** "Bagaimana Anda tahu memilih learning rate dari seed 42–44 tidak membuat skornya terlalu bagus?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Itu alasan fase 2. Seed 45–46 tidak ikut memilih. Di data uji, rata-rata seed 42–44 hanya 0,003 lebih tinggi daripada seed 45–46 (p = 0,841) (`03:1138`).

**Q-ST-4.** "Kenapa model diambil dari epoch terbaik, bukan epoch terakhir?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Aturan ini ditulis di rencana analisis sebelum training: epoch terbaik dipilih dari macro-F1 validasi (`RENCANA_ANALISIS.md` bagian 4). Epoch terakhir tidak diuji. Pada DistilBERT level semua, epoch terbaiknya memang epoch 2 di 15 dari 15 run final (`epoch_terbaik_final.csv`).

**Q-ST-5.** "Kenapa batch 32, warmup 10%, weight decay 0,01?"
- **Kemungkinan ditanya:** Rendah
- **Jawaban:** Batch 32 termasuk yang disarankan Devlin (16 atau 32). Batch 32, AdamW dengan weight decay 0,01, dan jadwal naik lalu turun juga dipakai Ardakani (`03:978`). Nilai lain tidak dicoba.

## 9. Metrik

**Q-MT-1.** "Kenapa macro-F1, bukan accuracy?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Macro-F1 memberi bobot sama ke kelas sarkas dan bukan sarkas, jadi kelemahan di salah satu kelas tetap terlihat (`02:114`). Data saya seimbang, jadi accuracy dan macro-F1 dekat, tetapi macro-F1 tetap dipilih sebelum data uji dibuka (`RENCANA_ANALISIS.md` bagian 5).
- **Kalau dikejar lagi:** "Apa beda macro-F1 dengan F1 biasa di tabel?" → F1 di tabel adalah F1 kelas sarkas saja. Macro-F1 adalah rata-rata F1 kedua kelas.

**Q-MT-2.** "Ambang prediksi 0,5 tidak dioptimasi?"
- **Kemungkinan ditanya:** Rendah
- **Jawaban:** Tidak. Ambang 0,5 ditetapkan di rencana analisis (`RENCANA_ANALISIS.md` bagian 5) agar semua konfigurasi diperlakukan sama. Menggeser ambang bisa mengubah precision dan recall, tetapi itu tidak diuji.

## 10. Uji statistik

**Q-US-1.** "Lima seed itu sedikit. Kenapa percaya t-test dengan n = 5?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Lima juga dipakai Dubey, BitFit, dan RoBERTa (`03:1039`). Saya tidak bergantung pada t-test saja: keputusan lebih baik harus didukung rentang bootstrap yang tidak memuat nol, dan semua 45 keputusan lebih baik searah di kelima seed (`04:994`). Shapiro-Wilk hanya menandai 1 dari 51 (`03:1233`), tetapi saya akui uji normalitas lemah pada n kecil.
- **Kalau dikejar lagi:** "Daya ujinya?" → Tidak dihitung. Itu keterbatasan. Simpangan baku antar-seed hanya 0,03–0,13 poin (`03:1243`), dan keputusan lebih baik yang terkecil di data ini adalah 0,13 poin (RoBERTa comment saja, level semua vs 6; `bab4_skenario1.csv`). Jadi selisih sekecil itu masih terdeteksi. [Terverifikasi]
- **Jangan bilang:** "Lima seed sudah pasti cukup."

**Q-US-2.** "Apa itu TOST, dan kenapa batasnya 0,5 poin?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** TOST menguji dua hal: selisih lebih besar dari −0,5 dan lebih kecil dari +0,5. Kalau keduanya terbukti, A dan B setara (Lakens, `02:132`). Batas 0,5 saya tentukan sendiri sebelum skor uji dihitung, dan tidak ada acuan baku (`03:1243`). Batas ini lebih besar dari variasi antar-seed (0,03–0,13). Hasilnya peka terhadap batas: 5, 11, dan 24 dari 51 pasangan setara pada batas 0,3, 0,5, dan 1,0.
- **Jangan bilang:** "Setara berarti sama persis."

**Q-US-3.** "Kenapa Holm per skenario, bukan untuk 51 uji sekaligus?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Setiap skenario menjawab satu rumusan masalah. Kalau dikoreksi 51 sekaligus atau dibuat dua arah, keputusan yang hilang hanya yang selisihnya paling besar 0,28 poin (`04:1058`, `05:18`).

**Q-US-4.** "Effect size Anda apa?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Selisih rata-rata macro-F1 dalam poin, dengan rentang bootstrap 95%. Ukuran baku seperti Cohen's d dan Kendall's W tidak dilaporkan; yang terakhir sudah saya ungkap di `03:1245`.

**Q-US-5.** "Bootstrap Anda menghitung variasi apa?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Pilihan baris data uji, dengan model tetap. Yang diambil ulang adalah kelompok, bukan baris, karena baris satu kelompok saling terhubung (`03:1219`). Variasi training diukur oleh seed. Variasi pembagian data tidak diukur karena data hanya dibagi sekali (`03:586`).

**Q-US-6.** "Kenapa tidak k-fold?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Validasi dan uji masing-masing sekitar 100 ribu pasangan, dan 192 run satu split sudah 149,5 jam; 5-fold berarti lima kali lipat (`03:586`). Akibatnya, apakah hasilnya sama dengan pembagian lain belum diuji (`03:588`).

**Q-US-7.** "Apakah Anda pernah menghitung hasilnya dengan tiga seed saja?"
- **Kemungkinan ditanya:** Sedang (tinggi kalau penguji membuka folder `data/test_results_v2`)
- **Maksud tersembunyi:** apakah jumlah seed dipilih setelah melihat hasil.
- **Jawaban:** Ya, dan saya akui terbuka. Setelah data uji dibuka, analisis dengan seed 42–44 sempat dihitung (`uji_statistik_3seed_lengkap.csv`). Dengan tiga seed, 12 dari 51 perbandingan tidak dapat disimpulkan, dibandingkan 2 dengan lima seed, dan arah 48 dari 51 sama; tiga yang berbeda semuanya setara dengan lima seed. Ini sudah saya tulis di Subbab 3.5.4 (`rancangan_pengujian.ipynb` bagian 17). Hasil akhir tetap memakai lima seed karena itu yang ditetapkan di rencana analisis sebelum data uji dibuka (`RENCANA_ANALISIS.md` bagian 4, butir 6).
- **Kalau dikejar lagi:** "Jadi lima seed dipilih karena hasilnya lebih bagus?" → Tidak. Lima seed sudah ada di rencana yang di-commit sebelum data uji dibuka (`8acb8adf`). Yang sempat menyimpang justru analisis tiga seed, dan itu dikembalikan ke rencana.
- **Jangan bilang:** "Saya tidak pernah melihat hasil tiga seed."

## 11. Hasil & interpretasi

**Q-HI-1.** "Jadi rekomendasi Anda konfigurasi apa?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Tergantung kebutuhan (`05:20`). Skor tertinggi: RoBERTa early fusion level semua (79,38) atau level 6 (79,35, setara, waktu training 40,0% lebih singkat). Latensi rendah: DistilBERT early fusion level semua (77,32, 8,08 ms vs 16,15 ms). Level 0 hanya layak kalau biaya training jadi batasan utama.
- **Jangan bilang:** "Level 6 selalu sama bagusnya." Pada RoBERTa comment saja dan late fusion, level semua masih lebih tinggi 0,13 dan 0,16 (`05:8`).

**Q-HI-2.** "Selisih 0,13 poin itu Anda sebut 'lebih baik'. Bermakna secara praktis?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Secara statistik lebih tinggi, dan sekaligus setara dalam batas 0,5. Jadi saya membacanya sebagai selisih yang kecil, bukan keunggulan yang berarti (`03:1243`, `05:18`).

**Q-HI-3.** "Comment jenis apa yang paling terbantu parent?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Comment 1–3 kata (+2,39 sampai +3,62) dan comment berulang dengan label berbeda (+3,16 sampai +5,90), dibandingkan seluruh data +0,70 sampai +1,40 (Tabel subkelompok, Subbab 4.3.6). Analisis ini direncanakan sebelum data uji dibuka, tetapi tidak diuji statistik.

**Q-HI-4.** "Hasil apa yang tidak sesuai dugaan Anda?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** kejujuran, dan apakah kamu bisa membahas hasil negatif.
- **Jawaban:** Ada beberapa. (1) Early fusion level 0 justru lebih rendah daripada comment saja (−2,05 dan −3,62). (2) Pada level 0, DistilBERT lebih baik daripada RoBERTa di comment saja dan late fusion. (3) Kenaikan karena parent comment jauh lebih kecil daripada laporan Dubey (0,70–1,40 vs 68,2 → 75). (4) RoBERTa ternyata masih naik di epoch 3. Semua sudah dilaporkan apa adanya di Bab 4.

**Q-HI-5.** "Kenapa DistilBERT bisa lebih baik daripada RoBERTa di level 0?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Penyebabnya tidak diuji. Yang terukur hanya bahwa arahnya tetap di semua learning rate yang dicoba (`04:875`). Karena bobot tidak disimpan, isi model tidak bisa diperiksa.
- **Jangan bilang:** "Karena DistilBERT lebih efisien merepresentasikan teks."

## 12. Efisiensi komputasi

**Q-EK-1.** "Bagaimana latensi diukur? Sekali saja?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Di setiap run: 1.000 data validasi acak, batch 1, BF16, 10 data pemanasan tidak dihitung, diambil median, tanpa tokenisasi (`03:1171`; `src/training.py:211–234`). Angka di buku adalah rata-rata 5 run. Diukur di satu GPU, jadi bisa beda di perangkat lain.
- **Kalau dikejar lagi:** "Kenapa tanpa tokenisasi?" → Supaya yang diukur hanya model. Tokenisasi sama untuk semua level, tetapi untuk late fusion dua teks. Ini keterbatasan untuk pemakaian nyata.

**Q-EK-2.** "Late fusion menjalankan encoder dua kali. Kenapa biayanya bukan pas 2×?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Waktu training 1,63–1,94× dan latensi 1,75–2,07× early fusion (`bab4_biaya_fusion.csv`). Penyebab rincinya tidak diukur. Dugaan saya [Spekulatif]: ada bagian yang tidak ikut dua kali, misalnya pemuatan data dan langkah optimizer, dan panjang dua input terpisah tidak sama dengan satu input gabungan.

**Q-EK-3.** "Memori GPU diukur pakai apa?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** `torch.cuda.max_memory_allocated`, puncak memori yang dialokasikan PyTorch saat training, tidak termasuk memori sistem (`03:1169`; `src/training.py:350`). Angkanya bisa lebih kecil daripada yang terlihat di `nvidia-smi`.

**Q-EK-4.** "Kenapa latensi late fusion malah naik saat layer dibekukan?"
- **Kemungkinan ditanya:** Rendah
- **Jawaban:** Hitungannya sama di semua level, dan latensi late fusion naik 8,2–10,2% dari level semua ke level 0 (`04:345`). Penyebab perubahan kecil ini tidak diuji. Latensi hanya diukur sekali per run.

## 13. Keterbatasan

**Q-KT-1.** "Apa keterbatasan terbesar penelitian Anda?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Jawaban:** Tiga. (1) Penyebab di dalam model tidak bisa diperiksa karena bobot tidak disimpan. (2) Hasil berlaku untuk SARC berbahasa Inggris yang seimbang, satu split, 3 epoch, dan satu GPU. (3) Beberapa perbandingan tidak murni satu faktor: head late fusion lebih besar, learning rate berbeda di sebagian perbandingan, dan RoBERTa vs DistilBERT berbeda pralatih. Semua ada di Bab 4 dan 5.

**Q-KT-2.** "Kalau data dibagi dengan seed lain, apakah hasilnya sama?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Belum diuji, karena data hanya dibagi sekali. Lima seed hanya mengukur variasi training, dan bootstrap hanya mengukur pilihan baris data uji (`03:586`).

## 14. "Kenapa tidak X?"

**Q-KX-1.** "Kenapa tidak pakai LLM seperti GPT?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Fokus penelitian ini fine-tuning encoder dan biayanya. Zhang membandingkan BERT dengan GPT-3, Claude-2, dan Llama-2 di SARC (`02:170`). LLM ada di saran (`05:41`). Saya tidak bisa mengklaim apa pun tentang LLM dari data ini.

**Q-KX-2.** "Kenapa tidak LoRA atau BitFit?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Pembekuan layer dipilih karena paling sederhana dan belum diuji di sarkasme. LoRA, BitFit, dan adapter dibahas di Bab 2 dan menjadi saran (`05:40`).

**Q-KX-3.** "Kenapa tidak data bahasa Indonesia?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Butuh data berlabel besar dengan konteks percakapan. SARC menyediakan sejuta pasangan. Data Indonesia ada di saran (`05:42`). Hasil ini tidak boleh diklaim berlaku untuk bahasa Indonesia.

**Q-KX-4.** "Kenapa tidak ada baseline sederhana seperti TF-IDF + SVM?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Tidak dilatih. Sebagai gambaran saja, aturan enam kata penanda hanya mencapai macro-F1 46,66 (`03:305`). TF-IDF yang dilatih ada di saran (`05:41`).

## 15. Implikasi praktis

**Q-IP-1.** "Kalau saya perusahaan dengan GPU kecil, apa yang Anda sarankan?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Kalau batasannya memori training: RoBERTa level 6 menghemat memori 47,1–48,1% dengan skor setara (`bab4_hemat_pembekuan.csv`). Kalau batasannya latensi: DistilBERT. Pakai parent lewat early fusion, karena tambahan biayanya hanya 2,8–4,3% waktu training. Ingat, angka biaya ini dari satu GPU.

## 16. Pemahaman dasar (jebakan konsep)

**Q-PD-1.** "Apa arti nilai p 0,03?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** Kalau sebenarnya A dan B tidak berbeda, peluang mendapat selisih sebesar ini atau lebih besar adalah 3% (`03:1204`).
- **Jangan bilang:** "Peluang hipotesis nol benar 3%" atau "97% yakin A lebih baik."

**Q-PD-2.** "Token pertama yang dipakai head itu apa?"
- **Jawaban:** `[CLS]` di BERT/DistilBERT, `<s>` di RoBERTa. Vektor 768 angkanya dipakai head untuk klasifikasi (`03:781`).

**Q-PD-3.** "Kenapa membekukan layer menghemat memori training?"
- **Jawaban:** Parameter beku tidak punya gradien dan *optimizer state*. AdamW menyimpan dua nilai per parameter yang dilatih (`02:82`, Ardakani). Secara umum, aktivasi layer beku di bagian bawah juga tidak perlu disimpan karena tidak ada gradien yang dihitung untuknya [Kemungkinan; tidak diukur terpisah di penelitian ini].

**Q-PD-4.** "Beda latensi dan throughput?"
- **Jawaban:** Latensi = waktu satu data (ms, batch 1). Throughput = data per detik dengan batch besar. Throughput diukur di kode tetapi tidak dilaporkan di buku (`03:1245`).

**Q-PD-5.** "Self-attention itu apa, dalam satu kalimat?"
- **Jawaban:** Setiap token membandingkan *query*-nya dengan *key* semua token, lalu menjumlahkan *value* dengan bobot hasil perbandingan itu, sehingga artinya diperbarui menurut kata-kata di sekitarnya (`02:54`).

**Q-PD-6.** "Apa bedanya fine-tuning dengan melatih model dari nol?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Fine-tuning mulai dari bobot yang sudah dipralatih pada teks besar, lalu dilatih lagi dengan data berlabel. Penelitian ini tidak melatih dari nol.

**Q-PD-7.** "Apakah model Anda overfit?"
- **Kemungkinan ditanya:** Sedang
- **Jawaban:** Tanda overfit terlihat pada DistilBERT level semua, yang skor validasinya turun setelah epoch 2. Karena model diambil dari epoch terbaik di validasi, yang dipakai adalah epoch 2. Macro-F1 uji hanya 0,004–0,35 poin di bawah validasi (`04:247`).

## 17. Pribadi & proses

**Q-PP-1.** "Bagian mana yang Anda kerjakan sendiri?"
- **Kemungkinan ditanya:** Sangat tinggi
- **Maksud tersembunyi:** keaslian dan pemahaman.
- **Jawaban:** **Harus kamu isi sendiri dengan jujur.** Saya tidak bisa menuliskannya untukmu. Kalau kamu memakai alat AI untuk menulis atau membuat kode, katakan dengan terbuka dan ikuti aturan deklarasi FIF (lihat catatan memori "isu deklarasi Generative AI"). Tunjukkan bahwa kamu paham setiap keputusan: kenapa split dikelompokkan, kenapa dua fase, kenapa TOST.
- **Jangan bilang:** apa pun yang tidak benar tentang proses kerjamu.

**Q-PP-2.** "Apa yang paling sulit, dan apa yang akan Anda ubah kalau mengulang?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban yang didukung data:** Yang sulit adalah kebocoran di eksperimen awal (4,45% baris uji, `03:1146`) sehingga split harus diulang. Kalau mengulang: simpan bobot model, latih lebih dari 3 epoch untuk RoBERTa, uji model yang hanya membaca parent, dan samakan ukuran head early vs late (`05:29–33`).

**Q-PP-3.** "Training-nya berapa lama dan di perangkat apa?"
- **Kemungkinan ditanya:** Tinggi
- **Jawaban:** 192 run utama memerlukan 149,5 jam di satu GPU NVIDIA RTX 5070 Ti, ditambah 58 run pembanding (`bab4_jumlah_run.csv`).

**Q-PP-4.** "Apakah Anda memakai alat AI seperti ChatGPT atau Claude?"
- **Kemungkinan ditanya:** Tinggi
- **Maksud tersembunyi:** kejujuran dan keaslian.
- **Jawaban:** **Jawab jujur sesuai yang kamu lakukan.** Lembar Orisinalitas di buku berbunyi "bukan hasil Generative AI", jadi pastikan dulu aturan FIF ke pembimbing agar jawabanmu dan pernyataan di buku tidak bertentangan.
- **Jangan bilang:** apa pun yang tidak benar.
