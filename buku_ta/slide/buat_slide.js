// Slide prasidang TA, slide 1-11. Semua angka diambil dari buku_ta/buku (sumber dicatat di catatan pembicara).
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const path = require("path");
const { applyTheme } = require(process.env.SKILL_DIR + "/scripts/apply_theme.js");

const ROOT = "/Users/hibrizi/Project/TA";
const GBR = ROOT + "/buku_ta/buku/gambar/";
const OUT = process.argv[2];

const THEME = {
  name: "TA Sarkasme",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "222222", lt1: "FFFFFF", dk2: "2B3A55", lt2: "EEF1F6",
    accent1: "2B3A55", accent2: "4A6A9A", accent3: "C98A5E", accent4: "A6A6A6",
    accent5: "7D8FB0", accent6: "595959", hlink: "4A6A9A", folHlink: "7D8FB0",
  },
};
const HEX = { navy: "2B3A55", biru: "4A6A9A", oranye: "C98A5E", abu: "A6A6A6", tint: "EEF1F6", teks: "222222", redup: "595959", putih: "FFFFFF" };

async function ikon(Comp, warna, ukuran = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + warna, size: String(ukuran) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
  pres.author = "Falah Razan Hibrizi";
  pres.title = "Prasidang Tugas Akhir";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---------- layout ----------
  pres.defineSlideMaster({
    title: "GELAP",
    background: { color: C.text2 },
    objects: [],
  });
  pres.defineSlideMaster({
    title: "ISI",
    background: { color: C.background1 },
    margin: [0.4, 0.6, 0.5, 0.6],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.32, w: 12.1, h: 0.75, fontFace: "Cambria", fontSize: 32, bold: true, color: C.text2, valign: "middle", margin: 0 }, text: "" } },
      { text: { text: "Falah Razan Hibrizi  ·  Prasidang Tugas Akhir", options: { x: 0.6, y: 7.05, w: 6, h: 0.3, fontSize: 10, color: C.accent6, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.05, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
  });

  const I = {
    komen: await ikon(fa.FaCommentDots, HEX.putih), balas: await ikon(fa.FaReply, HEX.putih), chip: await ikon(fa.FaMicrochip, HEX.putih),
    cari: await ikon(fa.FaSearch, HEX.putih), data: await ikon(fa.FaDatabase, HEX.putih), robot: await ikon(fa.FaRobot, HEX.putih),
    jam: await ikon(fa.FaClock, HEX.putih), gpu: await ikon(fa.FaServer, HEX.putih), cek: await ikon(fa.FaCheck, HEX.putih),
    awas: await ikon(fa.FaExclamation, HEX.putih), bintang: await ikon(fa.FaTrophy, HEX.putih), petir: await ikon(fa.FaBolt, HEX.putih),
    dompet: await ikon(fa.FaWallet, HEX.putih), lampu: await ikon(fa.FaLightbulb, HEX.putih), salju: await ikon(fa.FaSnowflake, HEX.putih),
    panah: await ikon(fa.FaArrowRight, HEX.abu),
  };

  // lingkaran berikon: motif berulang di seluruh slide
  const bulat = (s, x, y, d, warna, img, nama) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: warna }, line: { color: warna }, objectName: nama + " lingkaran" });
    s.addImage({ data: img, x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5, altText: nama, objectName: nama + " ikon" });
  };
  const angka = (s, x, y, d, warna, teks, nama) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: warna }, line: { color: warna }, objectName: nama });
    s.addText(teks, { x, y, w: d, h: d, align: "center", valign: "middle", fontFace: "Cambria", bold: true, fontSize: d * 26, color: HEX.putih, margin: 0, isTextBox: true, objectName: nama + " angka" });
  };
  const kartu = (s, x, y, w, h, nama, warna = HEX.tint) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: warna }, line: { color: warna }, objectName: nama });
  const sumber = (s, teks) =>
    s.addText(teks, { x: 6.9, y: 7.05, w: 5.2, h: 0.3, fontSize: 10, italic: true, color: HEX.redup, align: "right", margin: 0, isTextBox: true, objectName: "sumber" });
  const poin = (arr, ukuran = 14, warna = HEX.teks) =>
    arr.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, fontSize: ukuran, color: warna, paraSpaceAfter: 6, breakLine: i < arr.length - 1 } }));

  // ================= 1. Judul =================
  pres.addSection({ title: "Materi" });
  let s = pres.addSlide({ masterName: "GELAP", sectionTitle: "Materi" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 0.6, w: 1.25, h: 1.45, rectRadius: 0.1, fill: { color: HEX.putih }, line: { color: HEX.putih }, objectName: "latar logo" });
  s.addImage({ path: GBR + "Tel-U-Logo.png", x: 0.88, y: 0.7, w: 0.89, h: 1.086, altText: "Logo Telkom University", objectName: "logo" });
  s.addText("PRASIDANG TUGAS AKHIR", { x: 2.25, y: 0.95, w: 8, h: 0.4, fontSize: 16, bold: true, color: HEX.oranye, charSpacing: 4, margin: 0, isTextBox: true });
  s.addText("Sarjana Informatika · Fakultas Informatika · Telkom University", { x: 2.25, y: 1.35, w: 9, h: 0.4, fontSize: 14, color: "CADCFC", margin: 0, isTextBox: true });
  s.addText("Pengaruh Pembekuan Layer dan Parent Comment terhadap Performa dan Biaya Komputasi RoBERTa dan DistilBERT untuk Deteksi Sarkasme",
    { x: 0.7, y: 2.45, w: 11.9, h: 1.9, fontFace: "Cambria", fontSize: 34, bold: true, color: HEX.putih, valign: "top", margin: 0, isTextBox: true, objectName: "judul" });
  s.addText("The Impact of Layer Freezing and Parent Comments on the Performance and Computational Cost of RoBERTa and DistilBERT for Sarcasm Detection",
    { x: 0.7, y: 4.4, w: 11.9, h: 0.7, fontSize: 15, italic: true, color: "CADCFC", valign: "top", margin: 0, isTextBox: true });
  s.addText([
    { text: "Falah Razan Hibrizi", options: { fontSize: 22, bold: true, color: HEX.putih, breakLine: true } },
    { text: "NIM 103012300245", options: { fontSize: 16, color: "CADCFC", breakLine: true } },
    { text: "Pembimbing: Agung Toto Wibowo, S.T., M.T., Ph.D.", options: { fontSize: 16, color: "CADCFC" } },
  ], { x: 0.7, y: 5.55, w: 8, h: 1.2, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 4 });
  s.addText("11 Desember 2026", { x: 9.6, y: 6.3, w: 3.0, h: 0.4, fontSize: 16, color: "CADCFC", align: "right", margin: 0, isTextBox: true });
  s.addNotes(
`[±20 detik]
Selamat pagi/siang, Bapak dan Ibu penguji. Saya Falah Razan Hibrizi, NIM 103012300245, dengan pembimbing Bapak Agung Toto Wibowo. Judul tugas akhir saya adalah Pengaruh Pembekuan Layer dan Parent Comment terhadap Performa dan Biaya Komputasi RoBERTa dan DistilBERT untuk Deteksi Sarkasme.`);

  // ================= 2. Latar belakang =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Latar Belakang dan Celah Penelitian", { placeholder: "title" });
  const lb = [
    [I.komen, "Sarkasme mengecoh", "“Oh sure, because spending hours in traffic just to get to work is everyone's idea of a perfect morning” terdengar senang, padahal penulisnya kesal (Zhang dkk., 2025)."],
    [I.balas, "Butuh konteks", "Di Reddit, komentar yang dibalas (parent comment) bisa menjadi konteks, tetapi manfaatnya tidak selalu sama di penelitian sebelumnya."],
    [I.chip, "Biayanya besar", "Fine-tuning penuh BERT/RoBERTa mahal, dan parent comment menambah panjang input atau jumlah teks yang dibaca."],
  ];
  lb.forEach(([img, judul, isi], k) => {
    const x = 0.6 + k * 4.1;
    kartu(s, x, 1.35, 3.85, 2.75, "kartu " + judul);
    bulat(s, x + 0.25, 1.55, 0.6, HEX.navy, img, judul);
    s.addText(judul, { x: x + 1.0, y: 1.55, w: 2.7, h: 0.6, fontFace: "Cambria", fontSize: 18, bold: true, color: HEX.navy, valign: "middle", margin: 0, isTextBox: true });
    s.addText(isi, { x: x + 0.25, y: 2.3, w: 3.4, h: 1.7, fontSize: 14, color: HEX.teks, valign: "top", margin: 0, isTextBox: true });
  });
  bulat(s, 0.6, 4.45, 0.6, HEX.oranye, I.cari, "celah");
  s.addText("Celah penelitian", { x: 1.35, y: 4.45, w: 5, h: 0.6, fontFace: "Cambria", fontSize: 18, bold: true, color: HEX.navy, valign: "middle", margin: 0, isTextBox: true });
  s.addText(poin([
    "Dubey dkk. (2025, 2026): RoBERTa vs DistilBERT beserta biayanya, tetapi subset 7.370 data dan tanpa pembekuan layer",
    "Kumar dan Anand (2020): konteks digabung vs dibaca terpisah, tetapi 4.400 data dan tanpa uji statistik",
    "Belum ada penelitian deteksi sarkasme yang ditinjau yang menguji pembekuan layer",
  ]), { x: 0.6, y: 5.15, w: 7.3, h: 1.75, valign: "top", margin: 0, isTextBox: true });
  kartu(s, 8.25, 4.45, 4.45, 2.4, "kotak penelitian ini", HEX.navy);
  s.addText([
    { text: "Penelitian ini", options: { fontFace: "Cambria", fontSize: 18, bold: true, color: HEX.putih, breakLine: true } },
    { text: "Membandingkan ketiganya sekaligus pada data yang sama: 24 konfigurasi, 1.000.864 pasangan, 5 seed, dan uji statistik termasuk uji kesetaraan.", options: { fontSize: 14, color: HEX.putih } },
  ], { x: 8.5, y: 4.6, w: 4.0, h: 2.1, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6 });
  sumber(s, "Sumber: Subbab 1.1, Tabel 2.1");
  s.addNotes(
`[±1 menit 30 detik]
Sarkasme adalah ucapan yang maksudnya berlawanan dengan arti harfiahnya. Contoh dari Zhang dkk.: kalimat ini terdengar senang, padahal penulisnya kesal karena macet, sehingga analisis sentimen bisa salah membaca maksudnya.
Sarkasme sulit dikenali dari teks saja, karena tidak ada nada suara dan maknanya sering bergantung pada konteks. Di Reddit, konteks yang tersedia adalah komentar yang dibalas, yaitu parent comment. Namun hasil penelitian sebelumnya tidak selalu sama: ada yang skornya naik dengan konteks, ada juga yang terbaik tanpa konteks.
Masalah kedua adalah biaya. Fine-tuning penuh model seperti RoBERTa mahal, dan parent comment menambah biaya lagi.
Celahnya: Dubey dkk. sudah membandingkan RoBERTa dan DistilBERT beserta biayanya, tetapi pada subset 7.370 data dan tanpa pembekuan layer. Kumar dan Anand membandingkan cara menggabungkan konteks, tetapi pada 4.400 data dan tanpa menyebutkan uji statistik. Dari penelitian yang saya tinjau, belum ada yang menguji pembekuan layer.
Jadi penelitian ini tidak mengusulkan model baru, tetapi membandingkan ketiga pilihan itu sekaligus pada data yang sama, dengan lima seed dan uji statistik.
(Sumber: Subbab 1.1 dan Tabel 2.1)`);

  // ================= 3. Rumusan masalah =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Rumusan Masalah dan Batasan", { placeholder: "title" });
  const rm = [
    ["Pembekuan layer", "Bagaimana pengaruh jumlah layer yang dibekukan (level semua, 6, 3, dan 0) terhadap macro-F1 dan biaya training?"],
    ["Parent comment", "Bagaimana pengaruh penambahan parent comment terhadap macro-F1 dan biaya komputasi?"],
    ["Early vs late fusion", "Bagaimana perbandingan kedua cara menggabungkan parent comment dari sisi macro-F1 dan biaya?"],
    ["RoBERTa vs DistilBERT", "Bagaimana perbandingan macro-F1 dan biaya keduanya pada jumlah parameter yang dilatih sama?"],
  ];
  rm.forEach(([judul, isi], k) => {
    const x = 0.6 + (k % 2) * 6.15, y = 1.3 + Math.floor(k / 2) * 1.75;
    kartu(s, x, y, 5.95, 1.55, "kartu rumusan " + (k + 1));
    angka(s, x + 0.25, y + 0.42, 0.7, k % 2 ? HEX.biru : HEX.navy, String(k + 1), "nomor rumusan " + (k + 1));
    s.addText([
      { text: judul, options: { fontFace: "Cambria", fontSize: 17, bold: true, color: HEX.navy, breakLine: true } },
      { text: isi, options: { fontSize: 14, color: HEX.teks } },
    ], { x: x + 1.15, y: y + 0.12, w: 4.6, h: 1.32, valign: "middle", margin: 0, isTextBox: true, paraSpaceAfter: 3 });
  });
  s.addText([
    { text: "Setiap perbandingan diputuskan dengan uji statistik: ", options: { fontSize: 14, color: HEX.teks } },
    { text: "lebih baik", options: { fontSize: 14, bold: true, color: HEX.navy } },
    { text: ", ", options: { fontSize: 14, color: HEX.teks } },
    { text: "setara", options: { fontSize: 14, bold: true, color: HEX.biru } },
    { text: " (selisih di bawah 0,5 poin), atau ", options: { fontSize: 14, color: HEX.teks } },
    { text: "tidak dapat disimpulkan", options: { fontSize: 14, bold: true, color: HEX.oranye } },
  ], { x: 0.6, y: 4.85, w: 12.1, h: 0.45, valign: "middle", margin: 0, isTextBox: true });
  const bt = [
    [I.data, "Data", "SARC berbahasa Inggris, label seimbang (Kaggle)"],
    [I.robot, "Model", "roberta-base dan distilbert-base-cased"],
    [I.jam, "Training", "3 epoch, 2 kandidat learning rate, 5 seed"],
    [I.gpu, "Biaya", "Diukur di satu GPU RTX 5070 Ti"],
  ];
  bt.forEach(([img, judul, isi], k) => {
    const x = 0.6 + k * 3.05;
    bulat(s, x, 5.6, 0.55, HEX.abu, img, "batasan " + judul);
    s.addText([
      { text: judul, options: { fontSize: 14, bold: true, color: HEX.navy, breakLine: true } },
      { text: isi, options: { fontSize: 14, color: HEX.teks } },
    ], { x: x + 0.7, y: 5.5, w: 2.25, h: 1.3, valign: "top", margin: 0, isTextBox: true });
  });
  sumber(s, "Sumber: Subbab 1.2, 1.3, 1.4");
  s.addNotes(
`[±1 menit 15 detik]
Dari latar belakang tadi ada empat rumusan masalah.
Pertama, bagaimana pengaruh jumlah layer yang dibekukan, dari semua layer dilatih sampai hanya head yang dilatih, terhadap macro-F1 dan biaya training.
Kedua, bagaimana pengaruh menambahkan parent comment.
Ketiga, bagaimana perbandingan early fusion dan late fusion, yaitu dua cara menggabungkan parent comment.
Keempat, bagaimana perbandingan RoBERTa dan DistilBERT pada jumlah parameter yang dilatih sama.
Setiap perbandingan tidak hanya dilihat dari selisih rata-ratanya, tetapi diputuskan dengan uji statistik menjadi lebih baik, setara jika selisihnya di bawah 0,5 poin, atau tidak dapat disimpulkan.
Batasannya: data SARC berbahasa Inggris yang seimbang dari Kaggle, model roberta-base dan distilbert-base-cased, 3 epoch dengan dua kandidat learning rate dan lima seed, dan biaya diukur di satu GPU RTX 5070 Ti.
(Sumber: Subbab 1.2 sampai 1.4)`);

  // ================= 4. Data =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Data: Self-Annotated Reddit Corpus (SARC)", { placeholder: "title" });
  kartu(s, 0.6, 1.3, 4.3, 3.0, "contoh pasangan");
  s.addText("Contoh pasangan dari data", { x: 0.85, y: 1.45, w: 3.9, h: 0.35, fontSize: 14, bold: true, color: HEX.redup, margin: 0, isTextBox: true });
  s.addText([
    { text: "Parent comment", options: { fontSize: 12, bold: true, color: HEX.biru, breakLine: true } },
    { text: "“What is surprisingly NOT scientifically proven?”", options: { fontSize: 15, color: HEX.teks, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "Comment (membalas parent)", options: { fontSize: 12, bold: true, color: HEX.oranye, breakLine: true } },
    { text: "“Gravity is just a theory!”", options: { fontSize: 15, color: HEX.teks, breakLine: true } },
  ], { x: 0.85, y: 1.85, w: 3.9, h: 1.75, valign: "top", margin: 0, isTextBox: true });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.85, y: 3.65, w: 1.7, h: 0.42, rectRadius: 0.08, fill: { color: HEX.oranye }, line: { color: HEX.oranye }, objectName: "label sarkas" });
  s.addText("Label: sarkas", { x: 0.85, y: 3.65, w: 1.7, h: 0.42, fontSize: 14, bold: true, color: HEX.putih, align: "center", valign: "middle", margin: 0, isTextBox: true });
  s.addText("Label diberikan penulisnya sendiri lewat tanda “/s”, lalu tanda itu dihapus dari teks. Pada sampel Khodak dkk., 1,0% label sarkas dan 2,0% label bukan sarkas keliru.",
    { x: 0.6, y: 4.55, w: 4.3, h: 1.6, fontSize: 14, color: HEX.teks, valign: "top", margin: 0, isTextBox: true });
  const alur = [
    ["1.010.826", "pasangan mentah", "50% sarkas, berkas Kaggle"],
    ["1.000.864", "setelah dibersihkan", "9.962 baris dibuang (0,99%), termasuk 8.599 potongan sisa “/s”"],
  ];
  alur.forEach(([n, lbl, ket], k) => {
    const x = 5.35 + k * 3.85;
    kartu(s, x, 1.3, 3.35, 2.25, "tahap " + lbl);
    s.addText(n, { x: x + 0.2, y: 1.45, w: 2.95, h: 0.75, fontFace: "Cambria", fontSize: 34, bold: true, color: HEX.navy, margin: 0, isTextBox: true });
    s.addText([{ text: lbl, options: { fontSize: 15, bold: true, color: HEX.teks, breakLine: true } }, { text: ket, options: { fontSize: 13, color: HEX.redup } }],
      { x: x + 0.2, y: 2.2, w: 2.95, h: 1.25, valign: "top", margin: 0, isTextBox: true });
  });
  s.addImage({ data: I.panah, x: 8.78, y: 2.2, w: 0.35, h: 0.35, altText: "panah", objectName: "panah 1" });
  s.addText("Dibagi per kelompok teks, sehingga teks yang sama tidak masuk ke dua bagian", { x: 5.35, y: 3.8, w: 7.35, h: 0.4, fontSize: 14, bold: true, color: HEX.navy, margin: 0, isTextBox: true });
  const split = [["800.788", "latih (80%)", HEX.navy], ["100.103", "validasi (10%)", HEX.biru], ["99.973", "uji (10%)", HEX.oranye]];
  split.forEach(([n, lbl, w], k) => {
    const x = 5.35 + k * 2.5;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 4.35, w: 2.3, h: 1.35, rectRadius: 0.08, fill: { color: w }, line: { color: w }, objectName: "bagian " + lbl });
    s.addText([{ text: n, options: { fontFace: "Cambria", fontSize: 26, bold: true, color: HEX.putih, breakLine: true } }, { text: lbl, options: { fontSize: 14, color: HEX.putih } }],
      { x, y: 4.35, w: 2.3, h: 1.35, align: "center", valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("Input model hanya teks comment dan parent comment, paling panjang 256 token.", { x: 5.35, y: 5.95, w: 7.35, h: 0.4, fontSize: 14, color: HEX.teks, margin: 0, isTextBox: true });
  sumber(s, "Sumber: Subbab 3.2.1, 3.3.1, 3.3.2, Tabel 3.2, 3.11, 3.13");
  s.addNotes(
`[±1 menit 15 detik]
Data yang dipakai adalah SARC dari Kaggle. Setiap baris berisi pasangan comment dan parent comment. Contohnya, comment "Gravity is just a theory!" yang membalas "What is surprisingly NOT scientifically proven?" berlabel sarkas.
Labelnya tidak dibuat oleh orang lain, tetapi oleh penulisnya sendiri lewat tanda "/s" di akhir comment, lalu tanda itu dihapus. Karena otomatis, label bisa keliru: pada sampel Khodak dkk., 1,0% label sarkas dan 2,0% label bukan sarkas keliru.
Data mentahnya 1.010.826 pasangan. Setelah dibersihkan tersisa 1.000.864 pasangan. Yang dibuang 9.962 baris, terbanyak 8.599 potongan kalimat yang kehilangan "/s", misalnya "You forgot the".
Data dibagi 80, 10, 10 per kelompok teks: baris yang comment atau parent comment-nya sama selalu masuk ke bagian yang sama, supaya teks yang sama tidak ada di data latih sekaligus data uji.
(Sumber: Subbab 3.2.1, 3.3.1, 3.3.2, Tabel 3.2, 3.11, 3.13. Rincian buang: 55 comment kosong, 9 teks kosong, 142 label bertentangan, 1.157 duplikat, 8.599 sisa "/s".)`);

  // ================= 5. Rancangan percobaan =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Rancangan Percobaan", { placeholder: "title" });
  const grup = [
    ["2 model", ["RoBERTa (12 layer)", "DistilBERT (6 layer)"], HEX.navy],
    ["3 input", ["comment saja", "early fusion", "late fusion"], HEX.biru],
    ["4 level pembekuan", ["semua layer dilatih", "6 layer teratas", "3 layer teratas", "0 (hanya head)"], HEX.oranye],
  ];
  let gx = 0.6;
  const lebar = [2.6, 2.6, 3.0];
  grup.forEach(([judul, isi, w], k) => {
    s.addText(judul, { x: gx, y: 1.25, w: lebar[k], h: 0.35, fontSize: 14, bold: true, color: w, margin: 0, isTextBox: true });
    isi.forEach((t, j) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: gx, y: 1.65 + j * 0.42, w: lebar[k], h: 0.36, rectRadius: 0.06, fill: { color: HEX.tint }, line: { color: HEX.tint }, objectName: judul + " " + t });
      s.addText(t, { x: gx + 0.12, y: 1.65 + j * 0.42, w: lebar[k] - 0.2, h: 0.36, fontSize: 14, color: HEX.teks, valign: "middle", margin: 0, isTextBox: true });
    });
    gx += lebar[k];
    if (k < 2) { s.addText("×", { x: gx, y: 1.7, w: 0.5, h: 0.5, fontSize: 28, bold: true, color: HEX.abu, align: "center", margin: 0, isTextBox: true }); gx += 0.5; }
  });
  s.addText([{ text: "= 24", options: { fontFace: "Cambria", fontSize: 40, bold: true, color: HEX.navy, breakLine: true } }, { text: "konfigurasi × 5 seed", options: { fontSize: 14, color: HEX.teks } }],
    { x: 10.0, y: 1.45, w: 2.7, h: 1.3, align: "center", valign: "middle", margin: 0, isTextBox: true });

  // diagram early dan late fusion
  const kotak = (x, y, w, h, teks, warna, nama, ukuran = 13, teksWarna = HEX.putih) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: warna }, line: { color: warna }, objectName: nama });
    s.addText(teks, { x, y, w, h, fontSize: ukuran, color: teksWarna, align: "center", valign: "middle", margin: 0, isTextBox: true });
  };
  const garis = (x1, y1, x2, y2, nama) => s.addShape(pres.shapes.LINE, { x: x1, y: Math.min(y1, y2), w: x2 - x1, h: Math.max(Math.abs(y2 - y1), 0.001), flipV: y2 < y1, line: { color: HEX.redup, width: 1.25, endArrowType: "triangle" }, objectName: nama });
  kartu(s, 0.6, 3.6, 7.3, 3.25, "kartu diagram");
  s.addText("Early fusion", { x: 0.8, y: 3.7, w: 3, h: 0.35, fontSize: 14, bold: true, color: HEX.navy, margin: 0, isTextBox: true });
  kotak(0.8, 4.1, 2.3, 0.55, "parent + comment\n(satu input)", HEX.abu, "early input", 12, HEX.teks);
  garis(3.1, 4.375, 3.5, 4.375, "early panah 1");
  kotak(3.5, 4.1, 1.6, 0.55, "Encoder", HEX.navy, "early encoder");
  garis(5.1, 4.375, 5.5, 4.375, "early panah 2");
  kotak(5.5, 4.1, 1.0, 0.55, "Head", HEX.oranye, "early head");
  garis(6.5, 4.375, 6.85, 4.375, "early panah 3");
  s.addText("sarkas?", { x: 6.85, y: 4.1, w: 0.95, h: 0.55, fontSize: 13, color: HEX.teks, valign: "middle", margin: 0, isTextBox: true });
  s.addText("Late fusion", { x: 0.8, y: 4.95, w: 3, h: 0.35, fontSize: 14, bold: true, color: HEX.navy, margin: 0, isTextBox: true });
  kotak(0.8, 5.35, 1.3, 0.5, "parent", HEX.abu, "late parent", 12, HEX.teks);
  kotak(0.8, 6.05, 1.3, 0.5, "comment", HEX.abu, "late comment", 12, HEX.teks);
  garis(2.1, 5.6, 2.45, 5.6, "late panah p"); garis(2.1, 6.3, 2.45, 6.3, "late panah c");
  kotak(2.45, 5.35, 1.3, 0.5, "Encoder", HEX.navy, "late encoder p");
  kotak(2.45, 6.05, 1.3, 0.5, "Encoder", HEX.navy, "late encoder c");
  garis(3.75, 5.6, 4.1, 5.85, "late panah p2"); garis(3.75, 6.3, 4.1, 6.05, "late panah c2");
  kotak(4.1, 5.6, 1.55, 0.7, "gabung\n4 vektor", HEX.biru, "late gabung", 12);
  garis(5.65, 5.95, 6.0, 5.95, "late panah 3");
  kotak(6.0, 5.65, 1.0, 0.6, "Head", HEX.oranye, "late head");
  s.addText("Encoder yang sama dijalankan dua kali; head late fusion lebih besar (2,36 juta vs 0,59 juta parameter).",
    { x: 0.8, y: 6.55, w: 7.0, h: 0.3, fontSize: 11, italic: true, color: HEX.redup, margin: 0, isTextBox: true });

  kartu(s, 8.15, 3.6, 4.55, 1.45, "kartu training");
  s.addText([
    { text: "Training dua fase", options: { fontSize: 15, bold: true, color: HEX.navy, breakLine: true } },
    { text: "Fase 1: 2 kandidat learning rate × 3 seed, pilih di data validasi. Fase 2: +2 seed. Total 192 run, 120 run dipakai.", options: { fontSize: 13, color: HEX.teks } },
  ], { x: 8.35, y: 3.7, w: 4.2, h: 1.3, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 3 });
  kartu(s, 8.15, 5.2, 4.55, 1.65, "kartu keputusan");
  s.addText([
    { text: "Keputusan uji (51 perbandingan)", options: { fontSize: 15, bold: true, color: HEX.navy, breakLine: true } },
    { text: "Lebih baik: ", options: { fontSize: 13, bold: true, color: HEX.navy } },
    { text: "paired t-test + Holm p < 0,05 dan bootstrap 95% tidak memuat 0", options: { fontSize: 13, color: HEX.teks, breakLine: true } },
    { text: "Setara: ", options: { fontSize: 13, bold: true, color: HEX.biru } },
    { text: "TOST ±0,5 poin + Holm p < 0,05", options: { fontSize: 13, color: HEX.teks } },
  ], { x: 8.35, y: 5.3, w: 4.2, h: 1.5, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 3 });
  sumber(s, "Sumber: Subbab 3.4, 3.5.1, 3.5.2, 3.5.4");
  s.addNotes(
`[±2 menit]
Percobaannya adalah kombinasi 2 model, 3 strategi input, dan 4 level pembekuan, sehingga ada 24 konfigurasi, dan setiap konfigurasi dilatih dengan lima seed.
Level pembekuan menyatakan berapa layer teratas yang tetap dilatih: semua, 6, 3, atau 0, yang berarti hanya head. Layer bawah dibekukan. Pada DistilBERT yang hanya punya 6 layer, level 6 berarti semua layer dilatih dan hanya embedding yang dibekukan.
Early fusion menggabungkan parent comment dan comment menjadi satu input. Late fusion membaca keduanya terpisah dengan encoder yang sama, lalu menggabungkan empat vektor: kedua representasi, selisih mutlaknya, dan hasil kalinya. Akibatnya head late fusion lebih besar, 2,36 juta parameter dibanding 0,59 juta, dan ini saya catat sebagai keterbatasan.
Training dua fase: fase 1 mencoba dua kandidat learning rate dengan tiga seed dan memilih yang lebih baik di data validasi, lalu fase 2 menambah dua seed. Totalnya 192 run, dan 120 run dipakai untuk hasil akhir.
Ada 51 perbandingan. A lebih baik jika p t-test setelah koreksi Holm di bawah 0,05 dan rentang bootstrap tidak memuat nol. A setara dengan B jika TOST dengan batas 0,5 poin, setelah Holm, di bawah 0,05. Batas 0,5 poin saya tentukan sendiri sebelum data uji dibuka.
(Sumber: Subbab 3.4, 3.5.1, 3.5.2, dan 3.5.4)`);

  // ================= 6. Hasil umum =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Hasil: Macro-F1 Data Uji 24 Konfigurasi", { placeholder: "title" });
  s.addImage({ path: GBR + "skor_uji.png", x: 0.6, y: 1.25, w: 7.7, h: 7.7 * 1514 / 2077, altText: "Grafik macro-F1 data uji 24 konfigurasi", objectName: "grafik skor uji" });
  const st = [
    ["79,38", "tertinggi: RoBERTa early fusion level semua", HEX.navy],
    ["76,01–79,38", "rentang skor level semua, 6, dan 3", HEX.biru],
    ["64,73–68,35", "level 0 (hanya head dilatih), turun jauh", HEX.oranye],
  ];
  st.forEach(([n, lbl, w], k) => {
    const y = 1.35 + k * 1.55;
    kartu(s, 8.65, y, 4.05, 1.35, "statistik " + k);
    s.addText(n, { x: 8.85, y: y + 0.1, w: 3.7, h: 0.7, fontFace: "Cambria", fontSize: 30, bold: true, color: w, margin: 0, isTextBox: true });
    s.addText(lbl, { x: 8.85, y: y + 0.8, w: 3.7, h: 0.45, fontSize: 14, color: HEX.teks, margin: 0, isTextBox: true });
  });
  s.addText("Rata-rata lima seed; simpangan baku antarseed hanya 0,03–0,13 poin.", { x: 8.65, y: 6.05, w: 4.05, h: 0.7, fontSize: 13, italic: true, color: HEX.redup, valign: "top", margin: 0, isTextBox: true });
  sumber(s, "Sumber: Gambar 4.1, Subbab 4.2.1");
  s.addNotes(
`[±1 menit 15 detik]
Grafik ini menunjukkan rata-rata macro-F1 data uji dari lima seed untuk 24 konfigurasi, bagian atas RoBERTa dan bagian bawah DistilBERT.
Skor tertinggi 79,38 pada RoBERTa early fusion level semua. Pada level semua, 6, dan 3, skornya berkisar 76,01 sampai 79,38, jadi berdekatan. Yang jelas berbeda adalah level 0, batang abu-abu, yang hanya mencapai 64,73 sampai 68,35.
Simpangan baku antarseed hanya 0,03 sampai 0,13 poin, sehingga selisih kecil pun perlu diuji, bukan cukup dilihat dari grafik. Hasil uji per rumusan masalah ada di dua slide berikutnya.
(Sumber: Gambar 4.1, Subbab 4.2.1; simpangan baku dari Subbab 3.5.4)`);

  // ================= 7. RM1 dan RM2 =================
  const panel = (s, x, no, warna, judul, stats, pts, nama) => {
    kartu(s, x, 1.25, 5.95, 5.25, "panel " + nama);
    angka(s, x + 0.25, 1.42, 0.6, warna, no, "nomor " + nama);
    s.addText(judul, { x: x + 1.0, y: 1.42, w: 4.8, h: 0.6, fontFace: "Cambria", fontSize: 20, bold: true, color: HEX.navy, valign: "middle", margin: 0, isTextBox: true });
    stats.forEach(([n, lbl], k) => {
      const sx = x + 0.25 + k * 2.85;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx, y: 2.2, w: 2.65, h: 1.75, rectRadius: 0.08, fill: { color: HEX.putih }, line: { color: HEX.putih }, objectName: nama + " angka " + k });
      s.addText(n, { x: sx + 0.12, y: 2.3, w: 2.45, h: 0.65, fontFace: "Cambria", fontSize: 24, bold: true, color: warna, margin: 0, isTextBox: true });
      s.addText(lbl, { x: sx + 0.12, y: 2.95, w: 2.45, h: 0.95, fontSize: 13, color: HEX.teks, valign: "top", margin: 0, isTextBox: true });
    });
    s.addText(poin(pts, 15), { x: x + 0.25, y: 4.15, w: 5.5, h: 2.25, valign: "top", margin: 0, isTextBox: true });
  };
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Pembekuan Layer dan Parent Comment", { placeholder: "title" });
  panel(s, 0.6, "1", HEX.navy, "Pembekuan layer", [
    ["−0,03 s.d. 0,16", "poin, selisih level semua dan level 6: setara (batas 0,5)"],
    ["35,0–40,1%", "waktu training RoBERTa lebih singkat di level 6; memori GPU −47,1 s.d. −48,1%"],
  ], [
    "RoBERTa comment saja dan late fusion: level semua juga lebih baik, tetapi hanya 0,13 dan 0,16 poin",
    "DistilBERT level 6 hanya membekukan embedding: waktu training turun 7,4–11,4%",
    "Level 3 turun 0,25–0,64 poin; level 0 turun 8,13–14,21 poin",
    "Latensi hampir tetap (−5,0% s.d. +10,2%)",
  ], "rumusan 1");
  panel(s, 6.75, "2", HEX.biru, "Parent comment", [
    ["+0,70–1,40", "poin pada level semua, 6, dan 3, kedua model dan kedua fusion"],
    ["+2,8–4,3%", "waktu training early fusion; late fusion +67,1–100,7%"],
  ], [
    "Level 0: early fusion justru turun 2,05 (RoBERTa) dan 3,62 poin (DistilBERT)",
    "Latensi late fusion naik 72,9–105,9%",
    "Kenaikan late fusion juga mencakup head yang lebih besar",
  ], "rumusan 2");
  sumber(s, "Sumber: Subbab 4.3.1, 4.3.2, 5.1");
  s.addNotes(
`[±2 menit 15 detik]
Rumusan masalah pertama, pembekuan layer. Level 6 setara dengan level semua: selisihnya hanya −0,03 sampai 0,16 poin, di bawah batas 0,5 poin. Pada RoBERTa comment saja dan late fusion, level semua juga dinyatakan lebih baik, tetapi selisihnya hanya 0,13 dan 0,16 poin, jadi lebih tepat dibaca sebagai selisih kecil. Selain itu, arah selisih ini bisa berbalik jika learning rate diganti.
Dari sisi biaya, RoBERTa level 6 mempersingkat training 35,0 sampai 40,1% dan memori GPU 47,1 sampai 48,1%. Pada DistilBERT, level 6 hanya membekukan embedding, jadi hematnya hanya 7,4 sampai 11,4%. Membekukan lebih banyak menurunkan skor: level 3 turun 0,25 sampai 0,64 poin, dan level 0 turun 8 sampai 14 poin. Latensi hampir tidak berubah, karena layer yang dibekukan tetap dijalankan saat model dipakai.
Rumusan masalah kedua, parent comment. Pada level semua, 6, dan 3, parent comment menaikkan skor 0,70 sampai 1,40 poin di kedua model dan kedua fusion. Tetapi di level 0, early fusion justru turun. Biaya early fusion hampir tidak bertambah, sedangkan late fusion menambah waktu training 67 sampai 101% dan latensi 73 sampai 106%. Kenaikan late fusion juga tercampur dengan head yang lebih besar.
(Sumber: Subbab 4.3.1, 4.3.2, dan Kesimpulan 5.1)`);

  // ================= 8. RM3 dan RM4 =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Early vs Late Fusion dan RoBERTa vs DistilBERT", { placeholder: "title" });
  panel(s, 0.6, "3", HEX.navy, "Early vs late fusion", [
    ["0,28–0,52", "poin, early lebih baik pada RoBERTa level semua, 6, dan 3"],
    ["1,63–1,94×", "waktu training late fusion dibanding early; latensi 1,75–2,07×"],
  ], [
    "DistilBERT: setara di level semua dan 6; late lebih tinggi 0,32 poin di level 3",
    "Level 0: late lebih baik 2,40 (RoBERTa) dan 3,47 poin (DistilBERT)",
    "Early fusion lebih murah di semua model dan level",
  ], "rumusan 3");
  panel(s, 6.75, "4", HEX.biru, "RoBERTa vs DistilBERT", [
    ["+1,43–2,07", "poin, RoBERTa lebih baik di level 6 dan 3 (level semua: 1,60–2,06)"],
    ["97,39–98,18%", "skor DistilBERT terhadap RoBERTa, dengan latensi sekitar setengahnya"],
  ], [
    "Contoh: early fusion level semua, 8,08 ms (DistilBERT) vs 16,15 ms (RoBERTa)",
    "Level 0 tidak searah: DistilBERT lebih baik pada comment saja dan late fusion",
    "Selisih tidak hanya karena jumlah layer: data pralatih, tokenizer, dan head juga berbeda",
  ], "rumusan 4");
  sumber(s, "Sumber: Subbab 4.3.3, 4.3.4, 5.1");
  s.addNotes(
`[±2 menit]
Rumusan masalah ketiga, early dan late fusion. Hasilnya bergantung pada model dan level. Pada RoBERTa level semua, 6, dan 3, early fusion lebih baik 0,28 sampai 0,52 poin. Pada DistilBERT, keduanya setara di level semua dan 6, dan late fusion lebih tinggi 0,32 poin di level 3. Di level 0, late fusion lebih baik pada kedua model, 2,40 dan 3,47 poin. Dari sisi biaya, early fusion selalu lebih murah: late fusion butuh waktu training 1,63 sampai 1,94 kali dan latensi 1,75 sampai 2,07 kali.
Rumusan masalah keempat, RoBERTa dan DistilBERT. RoBERTa lebih baik 1,43 sampai 2,07 poin pada level 6 dan 3, dan uji tambahan di level semua memberi arah yang sama. Tetapi skor DistilBERT sudah 97,39 sampai 98,18% skor RoBERTa, dengan latensi sekitar setengahnya, misalnya 8,08 ms dibanding 16,15 ms. Di level 0 hasilnya tidak searah. Selisih kedua model juga tidak hanya berasal dari jumlah layer, karena data pralatih, tokenizer, dan head-nya berbeda.
(Sumber: Subbab 4.3.3, 4.3.4, dan Kesimpulan 5.1)`);

  // ================= 9. Keandalan dan keterbatasan =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Keandalan Hasil dan Keterbatasan", { placeholder: "title" });
  const daftar = (x, judul, warna, img, isi, nama) => {
    bulat(s, x, 1.3, 0.6, warna, img, nama);
    s.addText(judul, { x: x + 0.75, y: 1.3, w: 5, h: 0.6, fontFace: "Cambria", fontSize: 20, bold: true, color: HEX.navy, valign: "middle", margin: 0, isTextBox: true });
    isi.forEach(([a, b], k) => {
      const y = 2.1 + k * (judul.startsWith("Diperiksa") ? 1.15 : 0.78);
      const h = judul.startsWith("Diperiksa") ? 1.0 : 0.66;
      kartu(s, x, y, 5.95, h, nama + " " + k);
      s.addText([{ text: a, options: { bold: true, color: HEX.navy, fontSize: 14 } }, { text: " " + b, options: { color: HEX.teks, fontSize: 14 } }],
        { x: x + 0.2, y, w: 5.6, h, valign: "middle", margin: 0, isTextBox: true });
    });
  };
  daftar(0.6, "Diperiksa ulang", HEX.navy, I.cek, [
    ["Learning rate diganti:", "arah perbandingan yang tidak setara tetap sama"],
    ["Sisa penanda “/s” dikeluarkan:", "63 dari 64 keputusan uji sama"],
    ["Baris uji yang dipertanyakan dikeluarkan:", "arah tetap, kecuali 3 perbandingan yang memang setara"],
    ["Koreksi uji diperketat:", "keputusan lebih baik 42 → 38, yang hilang selisihnya ≤ 0,28 poin"],
  ], "periksa");
  daftar(6.75, "Keterbatasan", HEX.oranye, I.awas, [
    ["Label otomatis:", "1,0% dan 2,0% keliru pada sampel Khodak dkk."],
    ["Akun:", "92,73% comment uji ditulis akun yang juga ada di data latih"],
    ["Sisa “/s” dan “\\s”:", "baru ditemukan setelah training (318 dan 7 baris uji)"],
    ["Training:", "hanya 3 epoch, kandidat learning rate terbatas, satu GPU"],
    ["Late fusion:", "head lebih besar, pengaruhnya tercampur"],
    ["Setara:", "artinya selisih < 0,5 poin, bukan identik"],
  ], "batas");
  sumber(s, "Sumber: Subbab 3.2.1, 3.3.2, 4.3.5, 5.1");
  s.addNotes(
`[±1 menit 15 detik]
Hasil tadi saya periksa ulang dari beberapa sisi. Jika learning rate diganti, arah perbandingan yang tidak setara tetap sama. Jika 318 baris sisa penanda "/s" dikeluarkan dari data uji, 63 dari 64 keputusan uji tetap sama. Jika baris uji yang dipertanyakan dikeluarkan, misalnya comment dari akun yang juga ada di data latih atau input yang terpotong, arah perbandingan tetap sama kecuali tiga perbandingan yang memang diputuskan setara. Jika koreksi diperketat, keputusan lebih baik berkurang dari 42 menjadi 38, dan yang hilang selisihnya paling besar 0,28 poin.
Keterbatasannya saya sampaikan apa adanya. Label otomatis bisa keliru. 92,73% comment uji ditulis oleh akun yang juga ada di data latih, karena data dibagi per kelompok teks, bukan per akun. Sisa penanda "/s" (318 baris uji) dan penanda terbalik "\\s" (7 baris uji) baru ditemukan setelah training. Training hanya 3 epoch dengan kandidat learning rate terbatas di satu GPU. Head late fusion lebih besar sehingga pengaruhnya tercampur. Dan kata setara berarti selisihnya di bawah 0,5 poin, bukan sama persis.
(Sumber: Subbab 3.2.1, 3.3.2, 4.3.5, dan 5.1)`);

  // ================= 10. Kesimpulan dan saran =================
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Materi" });
  s.addText("Kesimpulan dan Saran", { placeholder: "title" });
  s.addText("Pilihan konfigurasi bergantung pada kebutuhan", { x: 0.6, y: 1.25, w: 7.2, h: 0.4, fontSize: 16, bold: true, color: HEX.redup, margin: 0, isTextBox: true });
  const rek = [
    [I.bintang, HEX.navy, "Skor tertinggi", "RoBERTa early fusion level 6: 79,35, setara dengan level semua (79,38), dengan waktu training 40,0% lebih singkat"],
    [I.petir, HEX.biru, "Latensi rendah", "DistilBERT early fusion level semua: 77,32 dengan latensi 8,08 ms (RoBERTa 16,15 ms)"],
    [I.dompet, HEX.oranye, "Biaya training sangat terbatas", "Level 0 menghemat waktu training 57,1–66,3%, tetapi skor turun 8–14 poin"],
  ];
  rek.forEach(([img, w, judul, isi], k) => {
    const y = 1.8 + k * 1.7;
    kartu(s, 0.6, y, 7.2, 1.5, "rekomendasi " + judul);
    bulat(s, 0.85, y + 0.42, 0.66, w, img, judul);
    s.addText([{ text: judul, options: { fontFace: "Cambria", fontSize: 17, bold: true, color: HEX.navy, breakLine: true } }, { text: isi, options: { fontSize: 14, color: HEX.teks } }],
      { x: 1.75, y: y + 0.1, w: 5.85, h: 1.3, valign: "middle", margin: 0, isTextBox: true, paraSpaceAfter: 3 });
  });
  kartu(s, 8.15, 1.25, 4.55, 5.65, "kartu saran", HEX.navy);
  bulat(s, 8.4, 1.45, 0.6, HEX.oranye, I.lampu, "saran");
  s.addText("Saran penelitian lanjut", { x: 9.15, y: 1.45, w: 3.4, h: 0.6, fontFace: "Cambria", fontSize: 18, bold: true, color: HEX.putih, valign: "middle", margin: 0, isTextBox: true });
  s.addText(poin([
    "Simpan bobot model untuk memeriksa penyebab turunnya level 0",
    "Samakan ukuran head early dan late fusion",
    "Bagi data per akun",
    "Latih lebih dari 3 epoch dengan lebih banyak kandidat learning rate",
    "Bandingkan dengan LoRA, BitFit, dan adapter",
    "Perbaiki pembersihan sisa “/s” dan “\\s”, lalu latih ulang",
  ], 14, HEX.putih), { x: 8.4, y: 2.25, w: 4.1, h: 4.5, valign: "top", margin: 0, isTextBox: true });
  sumber(s, "Sumber: Subbab 5.1, 5.2");
  s.addNotes(
`[±1 menit 15 detik]
Kesimpulannya, pilihan konfigurasi bergantung pada kebutuhan.
Jika skor tertinggi yang diutamakan, RoBERTa early fusion memberi skor tertinggi, dan karena level 6 setara dengan level semua, level 6 lebih menguntungkan: 79,35 dengan waktu training 40,0% lebih singkat.
Jika latensi lebih penting, DistilBERT early fusion level semua memberi 77,32 dengan latensi 8,08 ms, sekitar setengah RoBERTa.
Level 0 hanya layak jika biaya training benar-benar menjadi batasan utama, karena hemat 57 sampai 66% waktu training tetapi skornya turun 8 sampai 14 poin.
Untuk penelitian lanjut, saya menyarankan menyimpan bobot model untuk memeriksa penyebab turunnya level 0, menyamakan ukuran head early dan late fusion, membagi data per akun, melatih lebih lama dengan lebih banyak learning rate, membandingkan dengan LoRA dan BitFit, serta memperbaiki pembersihan sisa penanda "/s".
(Sumber: Subbab 5.1 dan 5.2)`);

  // ================= 11. Terima kasih =================
  s = pres.addSlide({ masterName: "GELAP", sectionTitle: "Materi" });
  s.addText("Terima Kasih", { x: 0.7, y: 2.3, w: 11.9, h: 1.3, fontFace: "Cambria", fontSize: 54, bold: true, color: HEX.putih, margin: 0, isTextBox: true });
  s.addText("Mohon masukan dan pertanyaan dari Bapak dan Ibu penguji", { x: 0.7, y: 3.65, w: 11.9, h: 0.6, fontSize: 20, color: "CADCFC", margin: 0, isTextBox: true });
  s.addText([
    { text: "Falah Razan Hibrizi", options: { fontSize: 18, bold: true, color: HEX.putih, breakLine: true } },
    { text: "NIM 103012300245 · Sarjana Informatika · Telkom University", options: { fontSize: 14, color: "CADCFC" } },
  ], { x: 0.7, y: 5.6, w: 9, h: 0.9, valign: "top", margin: 0, isTextBox: true });
  s.addNotes(`[±10 detik]
Demikian presentasi saya. Terima kasih, Bapak dan Ibu. Saya siap menerima masukan dan pertanyaan.`);

  // =====================================================================
  // ================= Slide jawaban pertanyaan (setelah Terima Kasih) ====
  // =====================================================================
  const { KATEGORI, QA } = require(path.join(__dirname, "data_jawaban.js"));
  const WARNA_LVL = { t: "B03A2E", s: HEX.oranye, r: HEX.abu };
  const NAMA_LVL = { t: "tinggi", s: "sedang", r: "rendah" };
  const N_MATERI = 11, NO_INDEKS = 12, NO_KAT0 = 13;
  const perKat = KATEGORI.map((_, k) => QA.filter((q) => q.kat === k));
  const noJawab = []; // nomor slide setiap jawaban, urut kategori
  let nomor = NO_KAT0 + KATEGORI.length;
  perKat.forEach((daftar) => daftar.forEach((q) => { q.no = nomor++; noJawab.push(q); }));
  const noKat = (k) => NO_KAT0 + k;

  pres.defineSlideMaster({
    title: "JAWAB",
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.62, w: 12.1, h: 0.95, fontFace: "Cambria", fontSize: 24, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { text: { text: "Falah Razan Hibrizi  ·  Jawaban pertanyaan", options: { x: 0.6, y: 7.05, w: 6, h: 0.3, fontSize: 10, color: C.accent6, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.05, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
  });
  const tombol = (s, x, y, w, teks, ke, nama) =>
    s.addText([{ text: teks, options: { hyperlink: { slide: ke, tooltip: teks }, color: HEX.navy, bold: true, fontSize: 12 } }],
      { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, x, y, w, h: 0.34, fill: { color: HEX.tint }, line: { color: HEX.tint }, align: "center", valign: "middle", margin: 0, objectName: nama });

  // ---------- indeks utama ----------
  pres.addSection({ title: "Jawaban pertanyaan" });
  s = pres.addSlide({ masterName: "ISI", sectionTitle: "Jawaban pertanyaan" });
  s.addText("Daftar Pertanyaan", { placeholder: "title" });
  s.addText("Klik kategori untuk melihat pertanyaannya. Setiap jawaban punya tombol kembali.", { x: 0.6, y: 1.12, w: 12.1, h: 0.35, fontSize: 14, color: HEX.redup, align: "center", margin: 0, isTextBox: true });
  KATEGORI.forEach((nama, k) => {
    const kol = k % 4, brs = Math.floor(k / 4);
    const x = 0.6 + kol * 3.075, y = 1.65 + brs * 1.02;
    const n = perKat[k].length, nt = perKat[k].filter((q) => q.lvl === "t").length;
    s.addText([
      { text: `${k + 1}. ${nama}`, options: { hyperlink: { slide: noKat(k), tooltip: nama }, bold: true, color: HEX.navy, fontSize: 14, breakLine: true } },
      { text: `${n} pertanyaan · ${nt} sering ditanya`, options: { hyperlink: { slide: noKat(k), tooltip: nama }, color: HEX.redup, fontSize: 12 } },
    ], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, x, y, w: 2.9, h: 0.88, fill: { color: HEX.tint }, line: { color: HEX.tint }, valign: "middle", margin: [4, 10, 4, 10], objectName: "kategori " + (k + 1) });
  });
  s.addNotes("Indeks jawaban. Klik kategori yang paling dekat dengan pertanyaan penguji, lalu klik pertanyaannya.");

  // ---------- indeks per kategori ----------
  KATEGORI.forEach((nama, k) => {
    s = pres.addSlide({ masterName: "ISI", sectionTitle: "Jawaban pertanyaan" });
    s.addText(`${k + 1}. ${nama}`, { placeholder: "title" });
    tombol(s, 11.15, 0.12, 1.55, "⌂ Indeks", NO_INDEKS, "tombol indeks");
    const daftar = perKat[k];
    const tinggi = daftar.length > 9 ? 0.44 : 0.52;
    daftar.forEach((q, j) => {
      const y = 1.3 + j * (tinggi + 0.04);
      s.addShape(pres.shapes.OVAL, { x: 0.6, y: y + (tinggi - 0.2) / 2, w: 0.2, h: 0.2, fill: { color: WARNA_LVL[q.lvl] }, line: { color: WARNA_LVL[q.lvl] }, objectName: "tanda " + q.no });
      s.addText([{ text: q.q, options: { hyperlink: { slide: q.no, tooltip: "Buka jawaban" }, color: HEX.teks, fontSize: 14 } }],
        { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.05, x: 0.95, y, w: 11.75, h: tinggi, fill: { color: HEX.tint }, line: { color: HEX.tint }, valign: "middle", margin: [2, 10, 2, 10], objectName: "pertanyaan " + q.no });
    });
    s.addText([
      { text: "● ", options: { color: WARNA_LVL.t } }, { text: "sering ditanya   ", options: { color: HEX.redup } },
      { text: "● ", options: { color: WARNA_LVL.s } }, { text: "sedang   ", options: { color: HEX.redup } },
      { text: "● ", options: { color: WARNA_LVL.r } }, { text: "jarang", options: { color: HEX.redup } },
    ], { x: 6.9, y: 7.05, w: 4.9, h: 0.3, fontSize: 10, align: "right", margin: 0, isTextBox: true });
    s.addNotes(`Kategori ${k + 1}: ${nama}. Klik pertanyaan untuk membuka jawabannya.`);
  });

  // ---------- slide jawaban ----------
  const ASPEK = { "selisih_pembekuan.png": 1728 / 1304, "selisih_parent.png": 1717 / 1616, "selisih_fusion.png": 1665 / 928, "selisih_model.png": 1798 / 1241,
    "biaya.png": 2077 / 2042, "subkelompok_parent.png": 2140 / 970, "kurva_epoch.png": 2017 / 728, "skor_uji.png": 2077 / 1514 };
  noJawab.forEach((q) => {
    s = pres.addSlide({ masterName: "JAWAB", sectionTitle: "Jawaban pertanyaan" });
    s.addText([{ text: `${q.kat + 1}. ${KATEGORI[q.kat]}`, options: { hyperlink: { slide: noKat(q.kat), tooltip: "Kembali ke kategori" }, color: HEX.redup, fontSize: 12, bold: true } },
      { text: `   ·   kemungkinan ditanya: ${NAMA_LVL[q.lvl]}`, options: { color: WARNA_LVL[q.lvl], fontSize: 12 } }],
      { x: 0.6, y: 0.17, w: 8.5, h: 0.3, margin: 0, isTextBox: true, objectName: "kategori" });
    tombol(s, 9.55, 0.12, 1.5, "← Kategori", noKat(q.kat), "tombol kategori");
    tombol(s, 11.2, 0.12, 1.5, "⌂ Indeks", NO_INDEKS, "tombol indeks");
    s.addText(q.q, { placeholder: "title" });

    const adaJujur = !!q.jujur;
    const bawah = adaJujur ? 5.95 : 6.85;
    const gambar = q.bukti.gambar;
    const lebarKiri = gambar ? 5.0 : 6.55;
    const xKanan = 0.6 + lebarKiri + 0.3, lebarKanan = 12.7 - xKanan;
    const atas = 1.75;

    if (q.isiSendiri) {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: atas, w: lebarKiri, h: bawah - atas, rectRadius: 0.08, fill: { color: "FBEFE6" }, line: { color: HEX.oranye, width: 1.5 }, objectName: "isi sendiri" });
    }
    const pad = q.isiSendiri ? 0.2 : 0;
    s.addText("Jawaban", { x: 0.6 + pad, y: atas + pad / 2, w: lebarKiri - 2 * pad, h: 0.35, fontSize: 13, bold: true, color: HEX.redup, margin: 0, isTextBox: true });
    s.addText(poin(q.poin, 15), { x: 0.6 + pad, y: atas + 0.42 + pad / 2, w: lebarKiri - 2 * pad, h: bawah - atas - 0.45 - pad, valign: "top", margin: [0, 6, 0, 0], isTextBox: true, objectName: "poin jawaban" });

    kartu(s, xKanan, atas, lebarKanan, bawah - atas, "kartu bukti");
    s.addText("Bukti", { x: xKanan + 0.2, y: atas + 0.1, w: lebarKanan - 0.4, h: 0.32, fontSize: 13, bold: true, color: HEX.redup, margin: 0, isTextBox: true });
    const ix = xKanan + 0.2, iy = atas + 0.5, iw = lebarKanan - 0.4, ih = bawah - atas - 0.65;
    const b = q.bukti;
    if (b.angka) {
      const tinggiBaris = Math.min(1.3, ih / b.angka.length);
      b.angka.forEach(([n, lbl], j) => {
        const y = iy + j * tinggiBaris;
        s.addText(n, { x: ix, y, w: iw, h: 0.55, fontFace: "Cambria", fontSize: 26, bold: true, color: j === 0 ? HEX.navy : HEX.biru, margin: 0, isTextBox: true });
        if (lbl) s.addText(lbl, { x: ix, y: y + 0.55, w: iw, h: tinggiBaris - 0.6, fontSize: 13, color: HEX.teks, valign: "top", margin: 0, isTextBox: true });
      });
    } else if (b.tabel) {
      const nk = b.tabel.kol.length;
      const baris = [b.tabel.kol.map((t) => ({ text: t, options: { bold: true, color: HEX.putih, fill: { color: HEX.navy } } })),
        ...b.tabel.baris.map((r) => r.map((t) => ({ text: t, options: { color: HEX.teks, fill: { color: HEX.putih } } })))];
      const lebarKol = nk === 2 ? [iw * 0.62, iw * 0.38] : [iw * 0.42, iw * 0.29, iw * 0.29];
      s.addTable(baris, { x: ix, y: iy, w: iw, colW: lebarKol, fontSize: 13, border: { type: "solid", pt: 0.75, color: "D5DAE3" }, margin: [3, 5, 3, 5], valign: "middle" });
    } else if (gambar) {
      const r = ASPEK[gambar];
      let w = iw, h = iw / r;
      if (h > ih) { h = ih; w = ih * r; }
      s.addImage({ path: GBR + gambar, x: ix + (iw - w) / 2, y: iy, w, h, altText: "Grafik dari buku: " + gambar, objectName: "grafik bukti" });
    } else if (b.kutip) {
      s.addText(b.kutip, { x: ix, y: iy, w: iw, h: ih, fontSize: 15, italic: true, color: HEX.teks, valign: "top", margin: 0, isTextBox: true });
    }

    if (adaJujur) {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 6.1, w: 12.1, h: 0.78, rectRadius: 0.08, fill: { color: "FBEFE6" }, line: { color: "FBEFE6" }, objectName: "kotak catatan jujur" });
      s.addShape(pres.shapes.OVAL, { x: 0.75, y: 6.26, w: 0.46, h: 0.46, fill: { color: HEX.oranye }, line: { color: HEX.oranye }, objectName: "lingkaran catatan jujur" });
      s.addImage({ data: I.awas, x: 0.86, y: 6.37, w: 0.24, h: 0.24, altText: "catatan", objectName: "ikon catatan" });
      s.addText([{ text: "Catatan jujur: ", options: { bold: true, color: HEX.navy } }, { text: q.jujur, options: { color: HEX.teks } }],
        { x: 1.4, y: 6.1, w: 11.15, h: 0.78, fontSize: 13, valign: "middle", margin: 0, isTextBox: true, objectName: "catatan jujur" });
    }
    sumber(s, "Sumber: " + q.sumber);
    s.addNotes(q.notes + "\n\n(Sumber: " + q.sumber + ")");
  });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("Tersimpan:", OUT);
})();
