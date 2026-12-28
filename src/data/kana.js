// Hiragana dan katakana per kelompok. STATUS: PERLU_CEK untuk penjelasan dan kata contoh.
// Huruf Latin di sini hanya keterangan bunyi untuk pemula, tidak dipakai di materi lain.
const pairs = text => text.trim().split(/\s+/).map(p => p.split(':'));
const toKatakana = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

const YOON = {
  y1: 'きゃ:kya きゅ:kyu きょ:kyo しゃ:sha しゅ:shu しょ:sho ちゃ:cha ちゅ:chu ちょ:cho',
  y2: 'にゃ:nya にゅ:nyu にょ:nyo ひゃ:hya ひゅ:hyu ひょ:hyo みゃ:mya みゅ:myu みょ:myo りゃ:rya りゅ:ryu りょ:ryo',
  y3: 'ぎゃ:gya ぎゅ:gyu ぎょ:gyo じゃ:ja じゅ:ju じょ:jo びゃ:bya びゅ:byu びょ:byo ぴゃ:pya ぴゅ:pyu ぴょ:pyo',
};

// [id, nama, huruf, catatan hiragana, kata hiragana, catatan katakana, kata katakana]
const rows = [
  ['a', 'あ', 'あ:a い:i う:u え:e お:o', 'Lima bunyi ini menjadi dasar semua kana. Bunyinya mirip a, i, u, e, o dalam bahasa Indonesia, tetapi bibir tidak terlalu maju saat mengucapkan う.', 'あい いえ うえ あおい',
    'Katakana dipakai terutama untuk kata serapan dan nama asing. Bunyinya sama dengan hiragana. Garis ー memanjangkan bunyi di depannya.', ''],
  ['ka', 'か', 'か:ka き:ki く:ku け:ke こ:ko', 'Bunyi k bertemu lima bunyi dasar.', 'かお えき いけ あき',
    'カ dan キ mirip か dan き, jadi biasanya cepat diingat.', 'ケーキ ココア キウイ'],
  ['sa', 'さ', 'さ:sa し:shi す:su せ:se そ:so', 'し dibaca shi, bukan si. き punya dua garis mendatar, さ hanya satu.', 'あさ いす かさ すし',
    'Garis pendek シ berjajar di sisi kiri, dan garis panjangnya ditarik dari bawah ke atas.', 'アイス スキー ソース'],
  ['ta', 'た', 'た:ta ち:chi つ:tsu て:te と:to', 'ち dibaca chi dan つ dibaca tsu. Lengkung ち dan さ menghadap arah yang berlawanan.', 'て くつ たかい ちかてつ',
    'Garis pendek ツ berjajar di sisi atas, dan garis panjangnya ditarik dari atas ke bawah. Bandingkan dengan シ.', 'テスト タクシー セーター'],
  ['na', 'な', 'な:na に:ni ぬ:nu ね:ne の:no', 'ぬ dan ね berakhir dengan lingkaran kecil.', 'なつ いぬ ねこ さかな',
    'ヌ mirip ス, tetapi garis pendeknya memotong garis miring.', 'テニス ネクタイ ノート'],
  ['ha', 'は', 'は:ha ひ:hi ふ:fu へ:he ほ:ho', 'Sebagai partikel, は dibaca seperti わ dan へ dibaca seperti え. ほ punya satu garis mendatar lebih banyak daripada は.', 'はな ひと ふね ほし',
    'へ dan ヘ hampir sama bentuknya. Kenali dari kata di sekitarnya.', 'ナイフ コーヒー ヒーター'],
  ['ma', 'ま', 'ま:ma み:mi む:mu め:me も:mo', 'め mirip ぬ, tetapi tidak punya lingkaran kecil di ujungnya.', 'うみ みみ むし もも',
    'マ mirip ア. Garis kedua マ pendek dan tidak turun panjang ke kiri.', 'ハム メモ トマト マスク'],
  ['ya', 'や', 'や:ya ゆ:yu よ:yo', 'Kelompok ini hanya punya tiga huruf.', 'やま ゆき よこ やさい',
    'ユ mirip コ, tetapi garis bawah ユ melewati garis tegaknya.', 'タイヤ ユーモア'],
  ['ra', 'ら', 'ら:ra り:ri る:ru れ:re ろ:ro', 'Bunyinya di antara r dan l, dengan sentuhan lidah yang ringan. る berakhir dengan lingkaran kecil, ろ tidak.', 'そら とり はる くるま',
    'ル terdiri dari dua garis, sedangkan レ hanya satu.', 'ホテル カメラ ミルク'],
  ['wa', 'わ', 'わ:wa を:o ん:n', 'を dibaca sama seperti お dan dipakai sebagai partikel. ん tidak pernah mengawali kata Jepang asli.', 'わたし ほん にほん みかん',
    'Garis panjang ン ditarik dari bawah ke atas, sedangkan ソ dari atas ke bawah. ヲ jarang dipakai.', 'ワイン ラーメン レストラン'],
  ['ga', 'が', 'が:ga ぎ:gi ぐ:gu げ:ge ご:go', 'Dua garis kecil di kanan atas mengubah bunyi k menjadi g.', 'かぎ ごみ めがね ごはん',
    'Dua garis kecil bekerja sama seperti pada hiragana.', 'ガラス ゲーム グラム'],
  ['za', 'ざ', 'ざ:za じ:ji ず:zu ぜ:ze ぞ:zo', 'Dua garis kecil mengubah bunyi s menjadi z. し berubah menjadi じ, dibaca ji.', 'みず かぜ ちず ひざ',
    'ジ berasal dari シ, jadi dibaca ji.', 'サイズ チーズ ラジオ ゼロ'],
  ['da', 'だ', 'だ:da ぢ:ji づ:zu で:de ど:do', 'Dua garis kecil mengubah bunyi t menjadi d. ぢ dan づ berbunyi sama dengan じ dan ず, dan jarang dipakai.', 'まど でんわ くだもの だいがく',
    'ヂ dan ヅ sangat jarang. Kata serapan memakai ジ dan ズ.', 'ドア サラダ ダンス デザート'],
  ['ba', 'ば', 'ば:ba び:bi ぶ:bu べ:be ぼ:bo', 'Dua garis kecil mengubah bunyi h menjadi b.', 'かばん ぼうし たべもの',
    'Dua garis kecil mengubah bunyi h menjadi b.', 'バス テレビ バナナ テーブル'],
  ['pa', 'ぱ', 'ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po', 'Lingkaran kecil mengubah bunyi h menjadi p.', 'さんぽ えんぴつ てんぷら しんぱい',
    'Lingkaran kecil mengubah bunyi h menjadi p.', 'パン ペン ピアノ スーパー'],
  ['y1', 'きゃ', YOON.y1, 'や, ゆ, よ yang ditulis kecil menyatu dengan huruf di depannya menjadi satu bunyi.', 'きょう おちゃ しゃしん',
    'ャ, ュ, ョ kecil menyatu dengan huruf di depannya.', 'シャツ キャベツ チョコレート'],
  ['y2', 'にゃ', YOON.y2, 'Aturannya sama: dua huruf, satu bunyi.', 'ひゃく りょこう', 'Aturannya sama: dua huruf, satu bunyi.', 'ニュース'],
  ['y3', 'ぎゃ', YOON.y3, 'Gabungan ini memakai huruf yang diberi tanda dua garis atau lingkaran.', 'びょういん じしょ ぎゅうにゅう', 'Gabungan ini memakai huruf yang diberi tanda.', 'ジュース'],
];

// Pasangan yang sering tertukar, dipakai lebih dulu sebagai pilihan pengecoh.
const LOOKALIKE = ['きさち', 'ぬめ', 'ねれわ', 'るろ', 'はほ', 'いり', 'あお', 'シツ', 'ソン', 'ウワフ', 'クタケ', 'コユ', 'アマ', 'ヌス', 'チテ', 'ルレ', 'ナメ', 'ラフ'];

const special = {
  hiragana: {
    id: 'khusus', name: 'っ dan bunyi panjang',
    note: 'っ kecil berarti berhenti sejenak sebelum bunyi berikutnya. Huruf あ, い, う, え, お sesudah bunyi yang sama membuat bunyi itu lebih panjang. う sesudah bunyi o biasanya dibaca sebagai o panjang. Panjang pendeknya bunyi dapat mengubah arti.',
    items: [['きて', 'kite', 'kitte', 'kiite'], ['きって', 'kitte', 'kite', 'kiite'], ['ざっし', 'zasshi', 'zashi', 'zaashi'], ['おばさん', 'obasan', 'obāsan', 'obbasan'], ['おばあさん', 'obāsan', 'obasan', 'obassan'], ['がっこう', 'gakkō', 'gakō', 'gakko']],
    words: 'きって ざっし がっこう おばさん おばあさん',
  },
  katakana: {
    id: 'khusus', name: 'ッ, ー, dan bunyi asing',
    note: 'ッ kecil berarti berhenti sejenak dan ー memanjangkan bunyi. Huruf vokal kecil seperti ィ dan ェ menulis bunyi yang tidak ada dalam bahasa Jepang asli. Nama シティ, アンディ, dan デウィ di Bab 1 memakai bunyi ini.',
    items: [['ティ', 'ti', 'chi', 'te'], ['ディ', 'di', 'ji', 'de'], ['ウィ', 'wi', 'ui', 'we'], ['ファ', 'fa', 'fu', 'ha'], ['フォ', 'fo', 'fu', 'ho'], ['チェ', 'che', 'chi', 'cho'], ['ベッド', 'beddo', 'bedo', 'bēdo'], ['コップ', 'koppu', 'kopu', 'kōpu']],
    words: 'ベッド コップ サッカー カフェ フォーク パーティー',
  },
};

const split = s => s ? s.split(' ') : [];
function build(script) {
  const katakana = script === 'katakana';
  const groups = rows.map(([id, first, items, noteH, wordsH, noteK, wordsK]) => ({
    id, name: katakana ? toKatakana(first) : first, note: katakana ? noteK : noteH, words: split(katakana ? wordsK : wordsH),
    items: pairs(items).map(([h, reading]) => ({ id: katakana ? toKatakana(h) : h, reading, hiragana: h })),
  }));
  const s = special[script];
  groups.push({ ...s, words: split(s.words), items: s.items.map(([id, reading, ...others]) => ({ id, reading, others })) });
  return { id: script, name: katakana ? 'Katakana' : 'Hiragana', groups };
}
export const scripts = { hiragana: build('hiragana'), katakana: build('katakana') };
export const kanaById = Object.fromEntries(Object.values(scripts).flatMap(s => s.groups.flatMap((g, order) => g.items.map(i => [i.id, { ...i, script: s.id, group: g.id, order }]))));

// Suara satu huruf memakai katakana, supaya は tidak dibacakan sebagai partikel "wa".
export const speakable = item => item.others ? item.id : toKatakana(item.id).replace('ヲ', 'オ');


const looksLike = (a, b) => LOOKALIKE.some(set => set.includes(a) && set.includes(b));

// mode: 'baca' (huruf ke bunyi) atau 'pilih' (bunyi atau hiragana ke huruf). Pilihan pertama adalah kunci.
export function kanaQuestion(id, mode, shuffle) {
  const item = kanaById[id];
  if (item.others) return { id, mode: 'baca', options: [item.reading, ...item.others] };
  const pool = shuffle(Object.values(kanaById).filter(k =>
    k.script === item.script && !k.others && k.order <= item.order && k.id.length === item.id.length && k.reading !== item.reading));
  // Yang mirip lebih dulu, lalu yang sekelompok, lalu yang sudah dipelajari.
  const rank = k => looksLike(k.id, id) ? 0 : k.group === item.group ? 1 : 2;
  pool.sort((a, b) => rank(a) - rank(b));
  const chosen = [];
  for (const k of pool) if (chosen.length < 3 && !chosen.some(c => c.reading === k.reading)) chosen.push(k);
  return { id, mode, options: [item, ...chosen].map(k => mode === 'baca' ? k.reading : k.id) };
}
