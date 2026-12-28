# Status proyek

Diperbarui 28 Desember 2026.

| Bagian | Status | Catatan |
|---|---|---|
| Beranda, Pelajaran, Ulangan, Hasil Belajar, Pengaturan | SELESAI | Tanpa login |
| Pelajaran Bab 1–25: 146 pola, masing-masing 5 contoh, 5 soal, 5 latihan susun | SEBAGIAN | PERLU_CEK oleh guru. Latihan susun menerima urutan frasa lain yang juga benar |
| Hiragana dan katakana, 222 bunyi dengan latihan | SEBAGIAN | PERLU_CEK oleh guru. Belum ada urutan goresan |
| 9 percakapan, masing-masing 8 ucapan, 5 soal, simulasi dari dua sisi | SEBAGIAN | PERLU_CEK oleh guru. Belum ada rekaman suara |
| Pola Kalimat Bab 1–25 | SEBAGIAN | PERLU_CEK oleh guru |
| Kosakata Bab 1–50 dengan kartu hafalan per bab dan pencarian | SEBAGIAN | Kata per bab mengikuti PDF daftar kata yang diberikan pemilik proyek, artinya ditulis sendiri, PERLU_CEK. Sebelum situs dibuka untuk umum, tanyakan izin 3A Corporation untuk memuat daftar kata selengkap ini. Belum ada foto. Suara memakai suara Jepang bawaan perangkat |
| Karakter chibi sakura di beranda, halaman daftar, dan halaman selesai | SEBAGIAN | Gambar dari pemilik proyek. Asal dan hak pakainya PERLU_CEK sebelum situs dibuka untuk umum |
| Latar pagoda, Gunung Fuji, dan sakura, siang dan malam; lembar materi di tengah layar | SEBAGIAN | Gambar dari pemilik proyek, asal dan hak pakainya PERLU_CEK sebelum situs dibuka untuk umum. Gerak mati bila perangkat meminta gerak dikurangi. Lihat DESIGN_REFERENCES.md |
| Terbit di GitHub Pages | TERTUNDA | Menunggu repository. Alurnya sudah ada di `.github/workflows/deploy.yml`, BELUM DIUJI |
| Pola dan pelajaran Bab 26–50 | TERTUNDA | Kosakatanya sudah ada |
| Kanji, mendengar, permainan, ujian, kamus, catatan | TERTUNDA | Tidak ditampilkan di menu sampai berfungsi |
| Akun | TERTUNDA | Tahap akhir. Cara menambahkannya ada di README |

## Keputusan teknis

- Alamat halaman memakai `#/` supaya bisa dibuka langsung di GitHub Pages.
- Mengulang soal atau kartu sebelum waktunya tidak menaikkan tahap ingatan.
- Huruf Latin hanya muncul di pelajaran kana, sebagai keterangan bunyi.
- Kalimat di situs tidak diakhiri titik (。 dan .). Kalimat berurutan ditulis di baris sendiri: `\n` di file .js, ` // ` di file pola .txt. Dijaga oleh tes di `tests/content.test.js`.
- Suara perangkat hanya untuk kata, bukan kalimat, karena partikel は dalam teks kana bisa dibaca keliru.
