// Kata contoh untuk belajar membaca kana. Hanya dipakai di halaman kana. STATUS: PERLU_CEK.
export const kanaWords = `
わたし saya|ほん buku|だいがく universitas|びょういん rumah sakit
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
  return { id: `k-${kana}`, kana, arti, jenis: sifat ? 'kata sifat' : 'kata benda' };
});
export const kanaWord = Object.fromEntries(kanaWords.map(w => [w.kana, w]));
