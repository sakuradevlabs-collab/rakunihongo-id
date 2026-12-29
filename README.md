# RAKUNIHONGO.ID

Web belajar bahasa Jepang untuk pemula, dijelaskan dalam bahasa Indonesia: https://sakuradevlabs-collab.github.io/rakunihongo-id/ React + Vite, tanpa server dan tanpa login.

```
npm install
npm run dev      # buka di komputer sendiri
npm test         # periksa materi dan logika
npm run build    # hasil siap terbit di dist/
```

## Isi folder

| Folder | Isi |
|---|---|
| `src/data` | Materi: `kana.js` (hiragana dan katakana), `conversations` (percakapan), `lessons` (pelajaran lengkap), `patterns` (pola Bab 1–50), `vocabulary.txt` (kosakata Bab 1–50, satu daftar untuk pelajaran dan kartu), `kanji` (kanji N5 dan N4), `strokes` (urutan goresan KanjiVG, CC BY-SA 3.0), `exam` (bacaan dan penyusun ujian latihan), `wordQuiz.js` dan `similar.js` (pembuat soal kata), `kanaWords.js` (kata latihan membaca kana) |
| `src/domain` | Aturan belajar: ulangan berjarak, putaran soal, bentuk data progres |
| `src/services/progress` | Tempat progres disimpan |
| `src/pages`, `src/components` | Tampilan |

## Menambah bab

1. Tulis polanya di `src/data/patterns`, lalu soalnya di `src/data/lessons/latihan-*.txt`. Format soal dijelaskan di atas `parseLatihan.js`, format percakapan di `parsePercakapan.js`.
2. Tambahkan kata baru ke `src/data/vocabulary.txt` di bawah babnya. Format dan kode jenis kata ada di `parseVocabulary.js`.
3. Jalankan `npm test`. Tes menolak jumlah contoh atau soal yang kurang, kanji atau romaji di contoh, dan susunan kata yang tidak cocok dengan jawabannya.

## Menerbitkan

`.github/workflows/tes.yml` menjalankan tes setiap ada perubahan. Situs baru terbit setelah alur "Terbitkan ke GitHub Pages" dijalankan sendiri dari tab Actions, dengan sumber Pages diatur ke GitHub Actions.

Pemilik proyek memutuskan penerbitan tidak menunggu daftar ini (29 Desember 2026). Yang belum dicentang tetap perlu diselesaikan:

- [ ] Guru bahasa Jepang memeriksa materi yang berstatus PERLU_CEK di `docs/PROJECT_STATUS.md`
- [x] Gambar pagoda dan karakter chibi boleh dipakai untuk umum, menurut pemilik proyek (29 Desember 2026)
- [ ] Izin 3A Corporation untuk daftar kosakata per bab sudah ada, atau daftarnya diganti
- [ ] 3–5 pemula sudah mencoba situs, termasuk latihan mendengar di HP dan laptop

## Pemasangan di HP dan laptop

Situs hasil build bisa dipasang dari browser. Nama dan warnanya ada di `public/manifest.webmanifest`, ikonnya di `public/ikon`, dan aturan mode tanpa internet di `tools/sw.template.js`. Ini hanya jalan di alamat https atau localhost, jadi coba dengan `npm run build && npm run preview`.

## Menambah akun nanti

Halaman tidak pernah menyentuh penyimpanan secara langsung. Semuanya lewat `progressRepository` di `src/services/progress/index.js`. Untuk akun, buat repository baru dengan `load`, `save`, dan `subscribe` yang sama, lalu pilih repository itu saat pengguna login. Setiap catatan menyimpan waktu perubahan (`at`), sehingga progres browser dan progres akun bisa digabung.
