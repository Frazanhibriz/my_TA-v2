// Penyamaran slide cadangan untuk file kirim (slide_prasidang_kirim.pptx).
// TOPIK sejajar dengan urutan QA di data_jawaban.js: judul topik netral, bukan kalimat tanya.
// KATEGORI_LAMPIRAN mengganti nama kategori yang terdengar seperti tanya jawab.
const TOPIK = [
  // 1. Latar belakang
  "Deteksi sarkasme dan biaya komputasi", "Celah penelitian", "Data seimbang dan kondisi asli Reddit",
  "Manfaat untuk konteks Indonesia", "Makna \"pengaruh\" dalam rancangan", "Dugaan awal setiap skenario",
  // 2. Kebaruan
  "Perbandingan dengan Dubey dkk. (2026)", "Skor dibanding penelitian lain di SARC", "Status terbit paper Dubey dkk. (2026)",
  // 3. Teori dasar
  "Transformer dan self-attention", "BERT, RoBERTa, dan DistilBERT", "Knowledge distillation",
  "Tokenizer RoBERTa dan DistilBERT", "Fine-tuning dan training dari nol", "Token pertama untuk head",
  "Pembekuan layer dan memori training", "Latensi dan throughput",
  // 4. Data
  "Prapemrosesan teks", "Keandalan label \"/s\"", "Sisa penanda \"/s\"", "Parent comment dan thread",
  "Sumber data: Khodak dkk. dan Dan Ofer", "Parent comment kosong", "Pasangan comment dan parent comment",
  "Kunci pembanding", "Pemeriksaan label", "Penanda \"\\s\"", "Hitungan URL di EDA dan di buku",
  "Batas input 256 token", "Pembagian data 80/10/10 per kelompok", "Kata penanda dan aturan sederhana",
  "VADER", "Privasi nama akun",
  // 5. Kebocoran
  "Pencegahan teks yang sama antarbagian data", "Akun yang sama di data latih dan uji", "Eksperimen awal",
  "Penguncian rencana dan learning rate", "Teks yang berganti peran", "Aturan sederhana dan data uji",
  "Percobaan skenario kecil (18 run)",
  // 6. Model
  "Head RoBERTa dan DistilBERT", "Pasangan pembanding RoBERTa dan DistilBERT",
  // 7. Fusion
  "Implementasi early dan late fusion", "Early fusion di level 0", "Sumber kenaikan dari parent comment",
  "Parent comment dan ukuran head late fusion", "Contoh parent comment yang membantu",
  "Early fusion pada RoBERTa dan DistilBERT",
  // 8. Pembekuan
  "Embedding dan pembekuannya", "Pembekuan layer bawah", "Arti level pembekuan", "Level 6 pada kedua model",
  "Hitungan parameter yang dilatih", "Penurunan skor level 0", "Pembekuan dan latensi",
  "Dropout pada layer yang dibekukan", "Run pembanding level 0",
  // 9. Training
  "Jumlah epoch training", "Learning rate per konfigurasi", "Learning rate DistilBERT late fusion level 0",
  "Seed fase 1 dan fase 2", "Jumlah run", "Pemilihan epoch terbaik", "AdamW dan jadwal learning rate",
  "Batch, warmup, dan weight decay", "Overfitting",
  // 10. Metrik
  "Macro-F1 sebagai ukuran utama", "Precision dan recall", "Ambang prediksi 0,5",
  // 11. Uji statistik
  "Jumlah uji per skenario", "Lima seed dan t-test", "TOST dan batas 0,5 poin", "Satu pembagian data tanpa k-fold",
  "Arti \"setara\"", "Arti nilai p", "Uji arah sebaliknya pada Skenario 2", "Koreksi Holm", "Besar efek",
  "Bootstrap", "Analisis dengan tiga seed", "Nilai p Wilcoxon", "Uji Friedman",
  // 12. Hasil
  "Rekomendasi konfigurasi", "Kesimpulan level semua dan level 6", "Makna praktis selisih kecil",
  "Hasil yang berbeda dari dugaan", "Comment yang paling terbantu parent", "DistilBERT dan RoBERTa di level 0",
  "Analisis pendukung", "Grafik pengaruh pembekuan layer", "Grafik pengaruh parent comment",
  "Grafik early dan late fusion", "Grafik RoBERTa dan DistilBERT",
  // 13. Biaya
  "Pengukuran latensi", "Biaya late fusion", "Pengukuran memori GPU", "Grafik biaya komputasi",
  "Latensi late fusion saat layer dibekukan",
  // 14. Keterbatasan
  "Keterbatasan utama", "Pemeriksaan dampak tanpa training ulang", "Pengulangan hasil",
  "Pembagian data dengan seed lain", "Akses kode dan data", "Perubahan dari rencana analisis",
  // 15. Pembanding lain
  "Large language model", "LoRA dan BitFit", "Data bahasa Indonesia", "Baseline TF-IDF",
  // 16. Implikasi
  "Saran untuk GPU terbatas", "Generalisasi hasil",
  // 17. Proses
  "Kesulitan dan perbaikan", "Lama training dan perangkat",
  // 18. Validitas
  "Kontribusi penelitian", "Pengendalian faktor pembanding", "Kekuatan setiap kesimpulan", "Dasar perbandingan Skenario 4",
  "Learning rate dan penurunan level 0", "Epoch dan perbandingan model", "Posisi pembekuan terhadap LoRA dan BitFit",
  "Cakupan jawaban rumusan masalah 2", "Pemeriksaan akun yang sama",
  "Dampak teks berganti peran", "Label keliru dan perbandingan berpasangan", "Relevansi data seimbang",
  "Kecukupan lima seed", "Hasil pada batas setara lain", "Pemilihan keluarga uji Holm",
  "Uji tambahan setelah data uji dibuka", "Eksperimen awal dan rancangan penelitian", "Riwayat penyimpanan rencana analisis",
  "Cakupan pengukuran biaya", "Manfaat pembekuan tanpa penurunan latensi",
  // 19. Daftar pustaka
  "Komposisi tahun referensi", "Peran referensi sebelum 2021", "Referensi dari arXiv", "Referensi inti", "Peta 29 referensi", "Cakupan tinjauan pustaka",
  // 20. Pilihan rancangan penelitian
  "Urutan parent comment dan comment pada early fusion", "Satu encoder pada late fusion", "Token type ID pada DistilBERT", "Pasangan kembar dengan label berbeda", "Mode deterministik PyTorch", "Pengukuran biaya tanpa uji statistik", "Parameter RoBERTa late fusion di catatan training", "Comment spam", "Subreddit dan input model", "Dasar pembagian data", "Seed pembagian data", "Bootstrap pada eksplorasi data",
];
const KATEGORI_LAMPIRAN = { 14: "Pembanding lain", 16: "Proses penelitian", 17: "Validitas rancangan dan kesimpulan" };
// POIN_GANTI: poin yang bernada membalas pertanyaan diganti kalimat pernyataan dengan arti yang sama (hanya di file kirim).
// Selain itu, awalan "Betul, ", "Benar, ", dan "Ya, " dibuang otomatis di buat_slide.js.
const POIN_GANTI = {
  "Benar, data yang dipakai seimbang, dan itu batasan penelitian ini.": "Data yang dipakai seimbang, dan itu batasan penelitian ini.",
  "Belum bisa dipastikan.": "Sumber kenaikan ini belum bisa dipastikan.",
  "Tidak bisa dipisahkan, karena late fusion berbeda dua hal: ada parent dan head-nya lebih besar.": "Pengaruh parent dan head tidak bisa dipisahkan, karena late fusion berbeda dua hal sekaligus.",
  "Ada: 1.058 baris uji salah tanpa parent di kelima seed, tetapi benar dengan early fusion.": "1.058 baris uji salah tanpa parent di kelima seed, tetapi benar dengan early fusion.",
  "Tidak sama artinya.": "Arti level 6 berbeda di kedua model.",
  "Bukan karena learning rate.": "Selisih ini tidak disebabkan learning rate.",
  "Itulah gunanya fase 2: seed 45 dan 46 tidak ikut memilih learning rate.": "Pada fase 2, seed 45 dan 46 tidak ikut memilih learning rate.",
  "Sedikit, pada DistilBERT level semua: skor validasinya turun setelah epoch 2.": "Overfit sedikit terlihat pada DistilBERT level semua: skor validasinya turun setelah epoch 2.",
  "Tidak sama persis.": "Setara tidak berarti sama persis.",
  "Belum diuji, karena data hanya dibagi sekali.": "Pembagian dengan seed lain belum diuji, karena data hanya dibagi sekali.",
  "Tidak bisa diklaim.": "Generalisasi ke data lain tidak bisa diklaim.",
  "Betul, artinya beda: RoBERTa membekukan 6 dari 12 layer, DistilBERT hanya embedding.": "Level 6 berarti beda: RoBERTa membekukan 6 dari 12 layer, DistilBERT hanya embedding.",
  "Betul, dan itu batasan yang saya tulis.": "Data seimbang adalah batasan yang ditulis di buku.",
  "Betul, itu ada, dan saya tulis terbuka di Subbab 3.5.3.": "Eksperimen awal ditulis terbuka di Subbab 3.5.3.",
};
module.exports = { TOPIK, KATEGORI_LAMPIRAN, POIN_GANTI };
