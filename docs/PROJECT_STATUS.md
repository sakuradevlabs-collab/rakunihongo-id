# Status proyek

Diperbarui 28 Desember 2026.

| Bagian | Status | Catatan |
|---|---|---|
| Beranda, Pelajaran, Ulangan, Hasil Belajar, Pengaturan | SELESAI | Tanpa login |
| Bab 1, 5 pola dengan 5 contoh, 5 soal, 5 latihan susun | SEBAGIAN | PERLU_CEK oleh guru. Pola umur (～さい) baru ada di halaman Pola Kalimat |
| Hiragana dan katakana, 222 bunyi dengan latihan | SEBAGIAN | PERLU_CEK oleh guru. Belum ada urutan goresan |
| Percakapan Perkenalan, 8 ucapan, 5 soal, simulasi | SEBAGIAN | PERLU_CEK oleh guru. Belum ada rekaman suara |
| Pola Kalimat Bab 1–25 | SEBAGIAN | PERLU_CEK oleh guru |
| Kartu Hafalan, 24 kata Bab 1 dan 125 kata latihan kana | SEBAGIAN | Belum ada foto. Suara memakai suara Jepang bawaan perangkat, dan tombolnya hanya muncul bila tersedia |
| Terbit di GitHub Pages | TERTUNDA | Menunggu repository. Alurnya sudah ada di `.github/workflows/deploy.yml`, BELUM DIUJI |
| Bab 2 dan seterusnya | TERTUNDA | Setelah Bab 1 diperiksa guru dan dicoba pemula |
| Kanji, mendengar, permainan, ujian, kamus, catatan | TERTUNDA | Tidak ditampilkan di menu sampai berfungsi |
| Akun | TERTUNDA | Tahap akhir. Cara menambahkannya ada di README |

## Keputusan teknis

- Alamat halaman memakai `#/` supaya bisa dibuka langsung di GitHub Pages.
- Mengulang soal atau kartu sebelum waktunya tidak menaikkan tahap ingatan.
- Huruf Latin hanya muncul di pelajaran kana, sebagai keterangan bunyi.
- Suara perangkat hanya untuk kata, bukan kalimat, karena partikel は dalam teks kana bisa dibaca keliru.
