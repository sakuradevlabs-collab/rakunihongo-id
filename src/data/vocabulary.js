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
  ['はじめまして', 'salam kenal (saat pertama bertemu)', 'ungkapan', 1],
  ['～から きました', 'datang dari ～', 'ungkapan', 1],
  ['そうですか', 'oh, begitu', 'ungkapan', 1],
  ['どうぞ よろしく おねがいします', 'mohon bantuannya, senang berkenalan', 'ungkapan', 1],
  ['こちらこそ', 'saya juga; justru saya', 'ungkapan', 1],
];
// Kata contoh untuk belajar membaca kana.
const kanaWords = `
あい cinta|いえ rumah|うえ atas|あおい biru*|かお wajah|えき stasiun|いけ kolam|あき musim gugur
あさ pagi|いす kursi|かさ payung|すし sushi|て tangan|くつ sepatu|たかい tinggi, mahal*|ちかてつ kereta bawah tanah
なつ musim panas|いぬ anjing|ねこ kucing|さかな ikan|はな bunga|ひと orang|ふね kapal|ほし bintang
うみ laut|みみ telinga|むし serangga|もも buah persik|やま gunung|ゆき salju|よこ samping|やさい sayur
そら langit|とり burung|はる musim semi|くるま mobil|にほん Jepang|みかん jeruk mandarin
かぎ kunci|ごみ sampah|めがね kacamata|ごはん nasi, makanan|みず air|かぜ angin|ちず peta|ひざ lutut
まど jendela|でんわ telepon|くだもの buah|かばん tas|ぼうし topi|たべもの makanan
さんぽ jalan-jalan santai|えんぴつ pensil|てんぷら tempura|しんぱい khawatir, rasa cemas
きょう hari ini|おちゃ teh|しゃしん foto|ひゃく seratus|りょこう perjalanan wisata|じしょ kamus|ぎゅうにゅう susu sapi
きって prangko|ざっし majalah|がっこう sekolah|おばさん bibi|おばあさん nenek
ケーキ kue|ココア cokelat panas|キウイ kiwi|アイス es krim|スキー ski|ソース saus|テスト ujian|タクシー taksi|セーター sweter
テニス tenis|ネクタイ dasi|ノート buku catatan|ナイフ pisau|コーヒー kopi|ヒーター pemanas
ハム ham|メモ catatan singkat|トマト tomat|マスク masker|タイヤ ban|ユーモア humor|ホテル hotel|カメラ kamera|ミルク susu
ワイン minuman anggur|ラーメン ramen|レストラン restoran|ガラス kaca|ゲーム gim|グラム gram
サイズ ukuran|チーズ keju|ラジオ radio|ゼロ nol|ドア pintu|サラダ salad|ダンス tari|デザート hidangan penutup
バス bus|テレビ televisi|バナナ pisang|テーブル meja|パン roti|ペン pulpen|ピアノ piano|スーパー supermarket
シャツ kemeja|キャベツ kubis|チョコレート cokelat|ニュース berita|ジュース jus
ベッド tempat tidur|コップ gelas|サッカー sepak bola|カフェ kafe|フォーク garpu|パーティー pesta
`.trim().split(/[|\n]/).map(entry => {
  const [, kana, arti, sifat] = entry.match(/^(\S+) (.+?)(\*?)$/);
  return [kana, arti, sifat ? 'kata sifat' : 'kata benda', 0]; // bab 0 = kata latihan kana
});
export const vocabulary = [...rows, ...kanaWords].map(([kana, arti, jenis, bab]) => ({ id: `v-${kana}`, kana, arti, jenis, bab }));
export const wordByKana = Object.fromEntries(vocabulary.map(w => [w.kana, w]));
export const wordById = Object.fromEntries(vocabulary.map(w => [w.id, w]));
