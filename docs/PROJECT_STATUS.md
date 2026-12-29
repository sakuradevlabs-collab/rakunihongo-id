# Status proyek

Diperbarui 29 Desember 2026.

| Bagian | Status | Catatan |
|---|---|---|
| Beranda, Pelajaran, Ulangan, Hasil Belajar, Pengaturan | SELESAI | Tanpa login |
| Pelajaran Bab 1–50: 252 pola, masing-masing 5 contoh, 5 soal, 5 latihan susun | SEBAGIAN | PERLU_CEK oleh guru. Latihan susun menerima urutan frasa lain yang juga benar |
| Hiragana dan katakana, 222 bunyi dengan latihan | SEBAGIAN | PERLU_CEK oleh guru. Urutan goresan ada untuk semua huruf dasar, bertanda, dan huruf kecil |
| Kanji: 80 untuk N5 dan 166 untuk N4, dengan arti, onyomi, kunyomi, contoh kata, urutan goresan, latihan, ulangan, dan simpanan | SEBAGIAN | Arti ditulis sendiri, PERLU_CEK. Bacaan dan jumlah goresan sudah dicocokkan dengan KANJIDIC. Pembagian N5/N4 mengikuti daftar tidak resmi Jonathan Waller, bukan daftar resmi JLPT |
| 5 permainan: pasangkan kata, kartu memori kana, kuis cepat, tantangan kanji, susun kalimat | SELESAI | Hasil terbaik disimpan per pilihan |
| Ujian latihan N5 dan N4: 36 soal, waktu, tandai soal, hasil per bagian, pembahasan, riwayat | SEBAGIAN | 14 bacaan orisinal PERLU_CEK. Belum ada bagian mendengar di ujian. Bukan nilai resmi JLPT |
| 9 percakapan, masing-masing 8 ucapan, 5 soal, simulasi dari dua sisi | SEBAGIAN | PERLU_CEK oleh guru. Belum ada rekaman suara |
| Pola Kalimat Bab 1–50 | SEBAGIAN | PERLU_CEK oleh guru |
| Kosakata Bab 1–50 dengan kartu hafalan per bab dan pencarian | SEBAGIAN | Kata per bab mengikuti PDF daftar kata yang diberikan pemilik proyek, artinya ditulis sendiri, PERLU_CEK. Sebelum situs dibuka untuk umum, tanyakan izin 3A Corporation untuk memuat daftar kata selengkap ini. Belum ada foto. Suara memakai suara Jepang bawaan perangkat |
| Karakter chibi sakura di beranda, halaman daftar, dan halaman selesai | SEBAGIAN | Gambar dari pemilik proyek, yang menyatakan boleh dipakai untuk umum (29 Desember 2026). Asal gambarnya belum dicatat |
| Latar pagoda, Gunung Fuji, dan sakura, siang dan malam; lembar materi di tengah layar | SEBAGIAN | Gambar dari pemilik proyek, yang menyatakan boleh dipakai untuk umum (29 Desember 2026). Asal gambarnya belum dicatat. Gerak mati bila perangkat meminta gerak dikurangi. Lihat DESIGN_REFERENCES.md |
| Terbit di GitHub Pages | SELESAI | https://sakuradevlabs-collab.github.io/rakunihongo-id/ sejak 29 Desember 2026. Perubahan baru tampil setelah alur `.github/workflows/deploy.yml` dijalankan sendiri. Daftar yang masih perlu diselesaikan ada di README |
| Kamus dua arah: kana, kanji, bentuk kamus, contoh kalimat, saringan tingkat dan jenis kata | SEBAGIAN | Isi dari kosakata Bab 1–50, PERLU_CEK. Kanji hanya untuk kata yang memakai 246 kanji belajar, contoh hanya untuk kata yang muncul di pola kalimat |
| Materi tersimpan (kata, kanji, pola, percakapan) dan Catatan Saya | SELESAI | Disimpan di browser dan ikut dalam file progres |
| Mendengar: kata dan kalimat per 5 bab, 9 percakapan dengan soal, putar pelan, ulangi | SEBAGIAN | Memakai suara Jepang bawaan perangkat, bukan rekaman. Diuji dengan suara tiruan, BELUM didengarkan langsung di HP dan laptop. Tanpa suara Jepang, halaman menampilkan cara memasangnya. Rekaman penutur asli TERTUNDA |
| Pasang di HP dan laptop (PWA), tetap terbuka tanpa internet | SEBAGIAN | Lolos syarat pemasangan Chrome dan diuji tanpa internet di alamat aslinya. BELUM dipasang di HP sungguhan. Suara Jepang bisa tetap perlu internet |
| Akun | TERTUNDA | Tahap akhir. Cara menambahkannya ada di README |

## Pemeriksaan akhir versi 1.0.0 (29 Desember 2026)

- 935 halaman dibuka otomatis di lebar 360 px: tidak ada galat, tautan putus, atau isi yang melebar keluar layar. Halaman arti kata diperiksa sebagian (setiap kata ke-12).
- 22 halaman diperiksa dengan axe-core di tema terang dan gelap: tidak ada pelanggaran WCAG A/AA yang terdeteksi otomatis.
- Belum dilakukan: uji di HP sungguhan, uji pembaca layar, dan pemeriksaan materi oleh guru.

## Keputusan teknis

- Alamat halaman memakai `#/` supaya bisa dibuka langsung di GitHub Pages.
- Mengulang soal atau kartu sebelum waktunya tidak menaikkan tahap ingatan.
- Huruf Latin hanya muncul di pelajaran kana, sebagai keterangan bunyi.
- Kalimat di situs tidak diakhiri titik (。 dan .). Kalimat berurutan ditulis di baris sendiri: `\n` di file .js, ` // ` di file pola .txt. Dijaga oleh tes di `tests/content.test.js`.
- Sebelum dibacakan, partikel は dan へ diganti わ dan え hanya untuk mesin suara (`src/domain/speech.js`), karena teks kana bisa dibaca sesuai hurufnya. Tulisan di layar tidak berubah.

- `tools/pwa.js` membuat `dist/sw.js` saat build, berisi daftar semua berkas. Versi baru dipakai setelah semua tab dan aplikasi ditutup, supaya halaman yang sedang terbuka tidak kehilangan berkasnya.

## Data pihak ketiga

- `src/data/strokes/*.txt` berasal dari KanjiVG (© Ulrich Apel, CC BY-SA 3.0). Kredit tampil di setiap halaman yang memakainya. Berkas turunannya tetap berlisensi sama. Buat ulang dengan `tools/ambil-goresan.mjs`.
- KANJIDIC (EDRDG, CC BY-SA 4.0) dipakai untuk mencocokkan bacaan dan jumlah goresan kanji. Kredit ada di halaman Kanji.
