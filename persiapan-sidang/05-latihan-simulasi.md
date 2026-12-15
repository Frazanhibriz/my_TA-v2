# 05 — Latihan Simulasi Sidang (20 menit)

Cara latihan: pasang timer, jawab setiap pertanyaan dengan suara keras maksimal 60 detik, tanpa melihat buku. Setelah selesai, cocokkan dengan `02-bank-pertanyaan.md`. Urutannya naik dari pemanasan ke yang paling menekan, seperti sesi sidang yang makin dalam.

---

**1.** Ceritakan penelitian Anda dalam satu menit: masalahnya apa, apa yang Anda bandingkan, dan apa temuan utamanya.

**2.** Anda menulis bahwa membekukan sampai level 6 "setara" dengan melatih semua layer. Pada DistilBERT, level 6 itu sebenarnya membekukan apa? Lalu apa yang sebenarnya dihemat?

**3.** Skor terbaik Anda 79,38, sedangkan paper lain di SARC melaporkan sampai 95. Kenapa penguji harus percaya bahwa model Anda tidak lemah?

**4.** Bagaimana Anda membuktikan, dari kode, bahwa parent comment yang sama tidak muncul di data latih dan data uji? Lalu, akun yang sama muncul di keduanya. Apa artinya untuk skor Anda?

**5.** Anda hanya memakai lima seed. Jelaskan kenapa keputusan "lebih baik" dan "setara" Anda bisa dipercaya, dan kenapa batas setaranya 0,5 poin, bukan 0,3 atau 1,0.

**6.** Di Lampiran A, RoBERTa hampir selalu mencapai skor terbaik di epoch 3, sedangkan di Bab 3 Anda menulis level semua "sudah datar". Mana yang benar, dan apa akibatnya bagi kesimpulan RoBERTa vs DistilBERT?

**7.** Early fusion turun di level 0, tetapi late fusion tidak. Late fusion Anda punya head empat kali lebih besar dan cara membaca yang berbeda. Faktor mana yang menyebabkan perbedaannya? Kalau tidak tahu, kenapa tidak diuji?

**8.** Parent comment menaikkan skor 0,70 sampai 1,40 poin. Bagaimana Anda tahu kenaikan itu karena model memahami hubungan comment dan parent, bukan karena parent sendiri sudah membocorkan labelnya?

**9.** Anda mengaku pernah melihat skor data uji dari eksperimen awal sebelum menyusun rancangan ini. Kenapa hasil Anda bukan hasil "mencari-cari sampai bagus"?

**10.** Kalau besok ada perusahaan yang ingin memakai hasil Anda untuk moderasi komentar berbahasa Indonesia dengan proporsi sarkasme 1%, apa yang boleh dan tidak boleh mereka ambil dari penelitian ini?

---

**Bonus (kalau waktu tersisa):**
- Apa arti nilai p 0,03? (Jebakan: bukan "97% yakin".)
- Bagian mana dari penelitian ini yang Anda kerjakan sendiri, dan bagaimana Anda memakai alat bantu?
