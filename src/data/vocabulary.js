// Satu daftar kosakata untuk pelajaran, kartu hafalan, dan nanti kamus. STATUS: PERLU_CEK.
const rows = [
  // [kana, arti, jenis, bab]
  ['わたし', 'saya', 'kata ganti', 1],
  ['～さん', 'sapaan hormat untuk orang lain', 'akhiran', 1],
  ['がくせい', 'pelajar, mahasiswa', 'kata benda', 1],
  ['せんせい', 'guru (untuk orang lain)', 'kata benda', 1],
  ['かいしゃいん', 'karyawan', 'kata benda', 1],
  ['ぎんこういん', 'pegawai bank', 'kata benda', 1],
  ['いしゃ', 'dokter', 'kata benda', 1],
  ['かんごし', 'perawat', 'kata benda', 1],
  ['エンジニア', 'insinyur', 'kata benda', 1],
  ['インドネシアじん', 'orang Indonesia', 'kata benda', 1],
  ['にほんじん', 'orang Jepang', 'kata benda', 1],
  ['にほんご', 'bahasa Jepang', 'kata benda', 1],
  ['だいがく', 'universitas', 'kata benda', 1],
  ['びょういん', 'rumah sakit', 'kata benda', 1],
  ['ともだち', 'teman', 'kata benda', 1],
  ['ほん', 'buku', 'kata benda', 1],
  ['コンピューター', 'komputer', 'kata benda', 1],
  ['はい', 'ya', 'jawaban', 1],
  ['いいえ', 'bukan, tidak', 'jawaban', 1],
];
export const vocabulary = rows.map(([kana, arti, jenis, bab]) => ({ id: `v-${kana}`, kana, arti, jenis, bab }));
export const wordByKana = Object.fromEntries(vocabulary.map(w => [w.kana, w]));
export const wordById = Object.fromEntries(vocabulary.map(w => [w.id, w]));
