// Materi Bab 1. Semua contoh dan soal dibuat sendiri (bukan salinan buku).
// STATUS: PERLU_CEK, belum diperiksa guru bahasa Jepang.
// Teks Jepang hanya kana dengan spasi antarfrasa (wakachigaki).
// Rumus, arti, fungsi, dan catatan tiap pola diambil dari data/patterns lewat id yang sama.
const ex = (jp, id_) => ({ jp, id_ });
const qz = (id, q, jp, lang, options, why) => ({ id, q, jp, lang, options, answer: 0, why }); // kunci selalu pilihan pertama; urutan diacak saat tampil
const ar = (id, meaning, chips, answer, why) => ({ id, meaning, chips: chips.split('|'), answer, why });

export const bab1 = {
  number: 1,
  title: 'はじめまして',
  subtitle: 'Memperkenalkan diri',
  status: 'PERLU_CEK',
  patterns: [
    {
      id: 'b1p1', cell: 'は',
      explain: [
        'Dipakai untuk menyatakan bahwa KB1 adalah KB2. Partikel は menandai topik, yaitu hal yang sedang dibicarakan. Sebagai partikel, は dibaca seperti わ.',
        'です ditaruh di akhir kalimat dan membuatnya sopan.',
      ],
      vocab: ['わたし', 'がくせい', 'かいしゃいん', 'せんせい', 'いしゃ', 'ぎんこういん', 'けんきゅうしゃ', 'インドネシア', 'にほん', '～じん', '～さん'],
      examples: [
        ex('わたしは がくせいです。', 'Saya pelajar.'),
        ex('わたしは アンディです。', 'Saya Andi.'),
        ex('シティさんは かいしゃいんです。', 'Siti seorang karyawan.'),
        ex('たなかさんは せんせいです。', 'Pak Tanaka seorang guru.'),
        ex('ブディさんは インドネシアじんです。', 'Budi orang Indonesia.'),
      ],
      quiz: [
        qz('b1p1-c1', 'Apa arti kalimat ini?', 'わたしは かいしゃいんです。', 'id', ['Saya karyawan.', 'Saya pelajar.', 'Kamu karyawan.'], 'わたし berarti saya dan かいしゃいん berarti karyawan.'),
        qz('b1p1-c2', 'Partikel mana yang mengisi bagian kosong?', 'デウィさん ＿ がくせいです。', 'ja', ['は', 'の', 'か'], 'デウィさん adalah topiknya, jadi ditandai は.'),
        qz('b1p1-c3', 'Namamu Sinta. Mana perkenalan diri yang tepat?', '', 'ja', ['わたしは シンタです。', 'わたしは シンタさんです。', 'シンタは わたしさんです。'], 'さん adalah sapaan hormat untuk orang lain, jadi tidak dipakai untuk nama sendiri.'),
        qz('b1p1-c4', 'Di kalimat ini, partikel は dibaca seperti apa?', 'やまださんは いしゃです。', 'ja', ['わ', 'ば', 'ぱ'], 'Sebagai penanda topik, は dibaca seperti わ.'),
        qz('b1p1-c5', 'Siapa yang dibicarakan, dan apa pekerjaannya?', 'ラマさんは ぎんこういんです。', 'id', ['Rama, pegawai bank.', 'Rama, dokter.', 'Seorang pegawai bank bernama Sinta.'], 'ラマさん ada sebelum は, jadi dialah topiknya. ぎんこういん berarti pegawai bank.'),
      ],
      arrange: [
        ar('b1p1-a1', 'Saya orang Indonesia.', 'わたし|は|インドネシアじん|です', 'わたしは インドネシアじんです。', 'Topik + は, lalu keterangan + です.'),
        ar('b1p1-a2', 'Siti seorang dokter.', 'シティさん|は|いしゃ|です', 'シティさんは いしゃです。', 'シティさん adalah topik, いしゃ keterangannya.'),
        ar('b1p1-a3', 'Pak Tanaka orang Jepang.', 'たなかさん|は|にほんじん|です', 'たなかさんは にほんじんです。', 'です selalu di akhir kalimat.'),
        ar('b1p1-a4', 'Andi seorang peneliti.', 'アンディさん|は|けんきゅうしゃ|です', 'アンディさんは けんきゅうしゃです。', 'は langsung mengikuti topik.'),
        ar('b1p1-a5', 'Bu Yamada seorang guru.', 'やまださん|は|せんせい|です', 'やまださんは せんせいです。', 'せんせい dipakai untuk menyebut guru orang lain.'),
      ],
    },
    {
      id: 'b1p2', cell: 'じゃ', mark: ['じゃ', 'では'],
      explain: [
        'Bentuk negatif dari です, artinya bukan. じゃ ありません biasa dipakai saat bercakap.',
        'では ありません lebih resmi dan sering dipakai dalam tulisan.',
      ],
      vocab: ['けんきゅうしゃ', 'いしゃ', 'がくせい', 'かいしゃいん', 'ぎんこういん', 'にほん', '～じん'],
      examples: [
        ex('わたしは いしゃじゃ ありません。', 'Saya bukan dokter.'),
        ex('アンディさんは かいしゃいんじゃ ありません。', 'Andi bukan karyawan.'),
        ex('シティさんは にほんじんじゃ ありません。', 'Siti bukan orang Jepang.'),
        ex('やまださんは ぎんこういんじゃ ありません。', 'Bu Yamada bukan pegawai bank.'),
        ex('わたしは がくせいでは ありません。', 'Saya bukan pelajar. (lebih resmi)'),
      ],
      quiz: [
        qz('b1p2-c1', 'Apa arti kalimat ini?', 'ブディさんは けんきゅうしゃじゃ ありません。', 'id', ['Budi bukan peneliti.', 'Budi seorang peneliti.', 'Apakah Budi peneliti?'], 'じゃ ありません berarti bukan.'),
        qz('b1p2-c2', 'Mana bentuk negatif dari kalimat ini?', 'わたしは がくせいです。', 'ja', ['わたしは がくせいじゃ ありません。', 'わたしは がくせいですか。', 'わたしも がくせいです。'], 'Untuk bentuk negatif, です diganti じゃ ありません. か membuat pertanyaan dan も berarti juga.'),
        qz('b1p2-c3', 'Mana yang lebih resmi dan cocok untuk tulisan?', '', 'ja', ['では ありません', 'じゃ ありません', 'です'], 'では ありません lebih resmi. じゃ ありません bentuk percakapan, dan です bukan bentuk negatif.'),
        qz('b1p2-c4', 'Apa pekerjaan Dewi?', 'デウィさんは けんきゅうしゃです。いしゃじゃ ありません。', 'id', ['Peneliti.', 'Dokter.', 'Pegawai bank.'], 'Kalimat pertama menyebut けんきゅうしゃ (peneliti). Kalimat kedua menyangkal いしゃ (dokter).'),
        qz('b1p2-c5', 'Lengkapi: Rama bukan orang Jepang.', 'ラマさんは にほんじん ＿ ありません。', 'ja', ['じゃ', 'です', 'か'], 'Untuk menyangkal kata benda dipakai じゃ ありません.'),
      ],
      arrange: [
        ar('b1p2-a1', 'Saya bukan karyawan.', 'わたし|は|かいしゃいん|じゃ|ありません', 'わたしは かいしゃいんじゃ ありません。', 'Topik + は + kata benda + じゃ ありません.'),
        ar('b1p2-a2', 'Dewi bukan guru.', 'デウィさん|は|せんせい|じゃ|ありません', 'デウィさんは せんせいじゃ ありません。', 'じゃ ありません menempati posisi です.'),
        ar('b1p2-a3', 'Pak Tanaka bukan dokter.', 'たなかさん|は|いしゃ|じゃ|ありません', 'たなかさんは いしゃじゃ ありません。', 'Kata benda yang disangkal ada tepat sebelum じゃ.'),
        ar('b1p2-a4', 'Siti bukan pelajar. (bentuk resmi)', 'シティさん|は|がくせい|では|ありません', 'シティさんは がくせいでは ありません。', 'Bentuk resmi memakai では.'),
        ar('b1p2-a5', 'Andi bukan orang Jepang.', 'アンディさん|は|にほんじん|じゃ|ありません', 'アンディさんは にほんじんじゃ ありません。', 'Urutannya sama dengan kalimat です, hanya bagian akhirnya berubah.'),
      ],
    },
    {
      id: 'b1p3', cell: 'か',
      explain: [
        'Tambahkan か di akhir kalimat untuk membuat pertanyaan. Urutan katanya tidak berubah.',
        'Jawab dengan はい (ya) atau いいえ (bukan, tidak). Dalam tulisan Jepang, pertanyaan dengan か cukup diakhiri 。',
      ],
      vocab: ['はい', 'いいえ', 'がくせい', 'いしゃ', 'せんせい', 'けんきゅうしゃ'],
      examples: [
        ex('アンディさんは がくせいですか。', 'Apakah Andi pelajar?'),
        ex('シティさんは いしゃですか。はい、いしゃです。', 'Apakah Siti dokter? Ya, dokter.'),
        ex('たなかさんは けんきゅうしゃですか。いいえ、けんきゅうしゃじゃ ありません。', 'Apakah Pak Tanaka peneliti? Bukan, bukan peneliti.'),
        ex('デウィさんは インドネシアじんですか。', 'Apakah Dewi orang Indonesia?'),
        ex('やまださんは せんせいですか。はい、せんせいです。', 'Apakah Bu Yamada guru? Ya, guru.'),
      ],
      quiz: [
        qz('b1p3-c1', 'Apa arti kalimat ini?', 'ラマさんは かいしゃいんですか。', 'id', ['Apakah Rama karyawan?', 'Rama karyawan.', 'Rama bukan karyawan.'], 'か di akhir membuatnya menjadi pertanyaan.'),
        qz('b1p3-c2', 'Huruf mana yang membuat kalimat ini menjadi pertanyaan?', 'シンタさんは がくせいです ＿。', 'ja', ['か', 'の', 'も'], 'か adalah partikel tanya. の menghubungkan kata benda dan も berarti juga.'),
        qz('b1p3-c3', 'Tanaka memang seorang guru. Mana jawaban yang tepat?', 'たなかさんは せんせいですか。', 'ja', ['はい、せんせいです。', 'いいえ、せんせいじゃ ありません。', 'はい、せんせいじゃ ありません。'], 'Jawaban membenarkan, jadi はい diikuti bentuk です.'),
        qz('b1p3-c4', 'Andi bukan dokter. Mana jawaban yang tepat?', 'アンディさんは いしゃですか。', 'ja', ['いいえ、いしゃじゃ ありません。', 'はい、いしゃです。', 'いいえ、いしゃです。'], 'いいえ diikuti bentuk negatif, じゃ ありません.'),
        qz('b1p3-c5', 'Apa yang berubah saat kalimat です dijadikan pertanyaan?', '', 'id', ['Hanya menambah か di akhir.', 'Urutan katanya dibalik.', 'です diganti か.'], 'です tetap ada dan か ditambahkan sesudahnya.'),
      ],
      arrange: [
        ar('b1p3-a1', 'Apakah Budi pelajar?', 'ブディさん|は|がくせい|です|か', 'ブディさんは がくせいですか。', 'か paling akhir, setelah です.'),
        ar('b1p3-a2', 'Apakah Siti orang Jepang?', 'シティさん|は|にほんじん|です|か', 'シティさんは にほんじんですか。', 'Urutannya sama dengan kalimat berita, ditambah か.'),
        ar('b1p3-a3', 'Apakah Pak Tanaka dokter?', 'たなかさん|は|いしゃ|です|か', 'たなかさんは いしゃですか。', 'Topik tetap di depan.'),
        ar('b1p3-a4', 'Apakah Dewi pegawai bank?', 'デウィさん|は|ぎんこういん|です|か', 'デウィさんは ぎんこういんですか。', 'か mengikuti です.'),
        ar('b1p3-a5', 'Bukan, bukan peneliti.', 'いいえ、|けんきゅうしゃ|じゃ|ありません', 'いいえ、けんきゅうしゃじゃ ありません。', 'いいえ di awal, lalu bentuk negatif.'),
      ],
    },
    {
      id: 'b1p4', cell: 'も',
      explain: [
        'も berarti juga. Ia menggantikan は saat keterangan yang sama berlaku untuk topik lain.',
        'Jangan menumpuk keduanya: はも dan もは tidak dipakai.',
      ],
      vocab: ['がくせい', 'いしゃ', 'かいしゃいん', 'せんせい', 'けんきゅうしゃ', 'ぎんこういん'],
      examples: [
        ex('アンディさんは がくせいです。シティさんも がくせいです。', 'Andi pelajar. Siti juga pelajar.'),
        ex('たなかさんは にほんじんです。やまださんも にほんじんです。', 'Pak Tanaka orang Jepang. Bu Yamada juga orang Jepang.'),
        ex('わたしは インドネシアじんです。デウィさんも インドネシアじんです。', 'Saya orang Indonesia. Dewi juga orang Indonesia.'),
        ex('ブディさんは かいしゃいんじゃ ありません。わたしも かいしゃいんじゃ ありません。', 'Budi bukan karyawan. Saya juga bukan.'),
        ex('ラマさんも けんきゅうしゃですか。', 'Apakah Rama juga peneliti?'),
      ],
      quiz: [
        qz('b1p4-c1', 'Apa arti も di kalimat ini?', 'わたしも がくせいです。', 'id', ['juga', 'bukan', 'milik'], 'も berarti juga: saya juga pelajar.'),
        qz('b1p4-c2', 'Partikel mana yang tepat untuk kalimat kedua?', 'シティさんは いしゃです。ラマさん ＿ いしゃです。', 'ja', ['も', 'の', 'か'], 'Keterangan Rama sama dengan Siti (dokter), jadi pakai も.'),
        qz('b1p4-c3', 'Partikel mana yang tepat untuk Budi?', 'アンディさんは かいしゃいんです。ブディさん ＿ がくせいです。', 'ja', ['は', 'も', 'の'], 'Keterangan Budi berbeda dari Andi, jadi tidak memakai も.'),
        qz('b1p4-c4', 'Mana cara yang benar untuk mengatakan "saya juga"?', '', 'ja', ['わたしも', 'わたしはも', 'わたしもは'], 'も menggantikan は, bukan ditambahkan padanya.'),
        qz('b1p4-c5', 'Apa yang bisa disimpulkan?', 'やまださんは せんせいじゃ ありません。たなかさんも せんせいじゃ ありません。', 'id', ['Keduanya bukan guru.', 'Hanya Yamada yang bukan guru.', 'Tanaka seorang guru.'], 'も juga berlaku pada kalimat negatif.'),
      ],
      arrange: [
        ar('b1p4-a1', 'Dewi juga pelajar.', 'デウィさん|も|がくせい|です', 'デウィさんも がくせいです。', 'も berada di tempat は.'),
        ar('b1p4-a2', 'Saya juga karyawan.', 'わたし|も|かいしゃいん|です', 'わたしも かいしゃいんです。', 'も langsung mengikuti わたし.'),
        ar('b1p4-a3', 'Pak Tanaka juga dokter.', 'たなかさん|も|いしゃ|です', 'たなかさんも いしゃです。', 'Yang "juga" adalah Pak Tanaka, jadi も mengikutinya.'),
        ar('b1p4-a4', 'Apakah Siti juga orang Indonesia?', 'シティさん|も|インドネシアじん|です|か', 'シティさんも インドネシアじんですか。', 'も untuk "juga", か untuk bertanya.'),
        ar('b1p4-a5', 'Budi juga bukan pegawai bank.', 'ブディさん|も|ぎんこういん|じゃ|ありません', 'ブディさんも ぎんこういんじゃ ありません。', 'も bisa dipakai dalam kalimat negatif.'),
      ],
    },
    {
      id: 'b1p5', cell: 'の',
      explain: [
        'の menghubungkan dua kata benda. KB1 menjelaskan KB2: milik siapa, bagian dari mana, atau tentang apa.',
        'Urutannya terbalik dari bahasa Indonesia. "Mahasiswa Universitas Sakura" menjadi さくらだいがくの がくせい.',
      ],
      vocab: ['だいがく', 'びょういん', 'にほんご', 'ともだち', 'ほん', 'がくせい', 'けんきゅうしゃ', 'しゃいん'],
      examples: [
        ex('わたしは さくらだいがくの がくせいです。', 'Saya mahasiswa Universitas Sakura.'),
        ex('たなかさんは にほんごの せんせいです。', 'Pak Tanaka guru bahasa Jepang.'),
        ex('シティさんは アンディさんの ともだちです。', 'Siti teman Andi.'),
        ex('やまださんは さくらびょういんの いしゃです。', 'Bu Yamada dokter di Rumah Sakit Sakura.'),
        ex('ラマさんは さくらでんきの しゃいんです。', 'Rama pegawai Sakura Denki.'),
      ],
      quiz: [
        qz('b1p5-c1', 'Apa arti frasa ini?', 'にほんごの ほん', 'id', ['Buku bahasa Jepang.', 'Bahasa Jepang di dalam buku.', 'Buku milik orang Jepang.'], 'KB1 (にほんご) menjelaskan KB2 (ほん). Orang Jepang adalah にほんじん.'),
        qz('b1p5-c2', 'Mana yang berarti "teman saya"?', '', 'ja', ['わたしの ともだち', 'ともだちの わたし', 'わたしは ともだち'], 'Pemiliknya disebut dulu: わたし + の + ともだち.'),
        qz('b1p5-c3', 'Siapa yang dokter?', 'シティさんの ともだちは いしゃです。', 'id', ['Teman Siti.', 'Siti.', 'Dua-duanya.'], 'Topiknya シティさんの ともだち (teman Siti), bukan Siti sendiri.'),
        qz('b1p5-c4', 'Lengkapi: Dewi mahasiswi Universitas Sakura.', 'デウィさんは さくらだいがく ＿ がくせいです。', 'ja', ['の', 'は', 'も'], 'の menghubungkan universitas dengan mahasiswinya.'),
        qz('b1p5-c5', 'Pak Tanaka guru di mana?', 'たなかさんは さくらだいがくの せんせいです。', 'id', ['Di Universitas Sakura.', 'Di Rumah Sakit Sakura.', 'Tidak disebutkan.'], 'さくらだいがく berarti Universitas Sakura.'),
      ],
      arrange: [
        ar('b1p5-a1', 'Andi mahasiswa Universitas Sakura.', 'アンディさん|は|さくらだいがく|の|がくせい|です', 'アンディさんは さくらだいがくの がくせいです。', 'Universitas disebut dulu, baru mahasiswanya.'),
        ar('b1p5-a2', 'Pak Tanaka guru bahasa Jepang.', 'たなかさん|は|にほんご|の|せんせい|です', 'たなかさんは にほんごの せんせいです。', 'にほんご menjelaskan jenis せんせい.'),
        ar('b1p5-a3', 'Siti peneliti di Rumah Sakit Sakura.', 'シティさん|は|さくらびょういん|の|けんきゅうしゃ|です', 'シティさんは さくらびょういんの けんきゅうしゃです。', 'Tempat kerja + の + pekerjaan.'),
        ar('b1p5-a4', 'Buku bahasa Jepang milik saya', 'わたし|の|にほんご|の|ほん', 'わたしの にほんごの ほん', 'Pemilik dulu, lalu jenis buku, lalu bukunya.'),
        ar('b1p5-a5', 'Apakah Dewi dokter di Rumah Sakit Sakura?', 'デウィさん|は|さくらびょういん|の|いしゃ|です|か', 'デウィさんは さくらびょういんの いしゃですか。', 'Susun kalimat beritanya dulu, lalu tambahkan か.'),
      ],
    },
  ],
};
