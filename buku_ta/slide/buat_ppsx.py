"""Membuat versi PowerPoint Show (.ppsx) dari file .pptx: isi sama persis, hanya jenis dokumennya
diganti sehingga file langsung terbuka sebagai slideshow. Pakai: python3 buat_ppsx.py masuk.pptx keluar.ppsx"""
import sys, zipfile
LAMA = "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"
BARU = "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml"
masuk, keluar = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(masuk) as zin, zipfile.ZipFile(keluar, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == "[Content_Types].xml":
            teks = data.decode("utf-8")
            if teks.count(LAMA) != 1:
                raise SystemExit("jenis dokumen presentasi tidak ditemukan")
            data = teks.replace(LAMA, BARU).encode("utf-8")
        zout.writestr(item, data)
print("Tersimpan:", keluar)
