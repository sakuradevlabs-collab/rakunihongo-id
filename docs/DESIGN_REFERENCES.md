# Referensi desain: latar Fuji dan sakura

Yang diambil hanya cara menyusun dan ukurannya. Tidak ada gambar atau kode yang disalin.

| Referensi | Yang dipakai di situs |
|---|---|
| Foto contoh dari pemilik proyek (pratinjau Unsplash+, berlisensi) | Susunan: sakura di kiri depan, Fuji di kanan, danau di bawah. Fotonya tidak dipakai |
| Hokusai, [Reflection in Lake at Misaka](https://www.metmuseum.org/art/collection/search/54868), The Met | Gunung digeser ke kanan dan bayangannya terlihat di danau |
| [Firewatch](https://www.firewatchgame.com/), dibahas di [Motion UI Kit](https://motionuikit.io/blog/parallax-website-examples) | Pemandangan dibagi beberapa lapisan dengan kecepatan gerak berbeda |
| [Claymorphism, Smashing Magazine](https://www.smashingmagazine.com/2022/03/claymorphism-css-ui-design-trend/) | Dua bayangan dalam dan satu bayangan luar |
| [Resep claymorphism, Superdesign](https://superdesign.dev/styles/claymorphism) | Bayangan berwarna, cahaya dari atas, tombol turun 2px saat ditekan, garis fokus tetap terlihat |
| [Core tabs, Duolingo](https://blog.duolingo.com/core-tabs-redesign/) | Hiasan besar hanya di beranda; halaman belajar memakai lembar polos supaya mudah dibaca |

Pustaka: GSAP (kelopak dan geseran latar), Motion (kartu, balok kana, lembar halaman), Lenis (gulir halus). Lisensi GSAP: https://gsap.com/standard-license
Latar sekarang memakai gambar pagoda, Gunung Fuji, dan sakura dari pemilik proyek (`src/assets/scene/pagoda.webp`, potongan HP `pagoda-hp.webp`). Warna malam dibuat dengan CSS dari gambar yang sama. Latar gambar sendiri yang lama ada di riwayat git (commit 8cedeb3).
