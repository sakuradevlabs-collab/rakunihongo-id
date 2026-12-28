// Percakapan buatan sendiri. STATUS: PERLU_CEK. Hanya memakai pola Bab 1 dan ungkapan yang dijelaskan di sini.
const quiz = (id, q, jp, lang, options, why) => ({ id, q, jp, lang, options, answer: 0, why });
const T = 'たなか';
const D = 'デウィ';

export const perkenalan = {
  id: 'kaiwa-perkenalan',
  slug: 'perkenalan',
  title: 'Perkenalan',
  jpTitle: 'はじめまして',
  status: 'PERLU_CEK',
  context: 'Dewi baru datang ke acara pertukaran bahasa. Di sana ia bertemu Tanaka untuk pertama kali.',
  roles: { [D]: 'Dewi', [T]: 'Tanaka' },
  lines: [
    { who: T, jp: 'はじめまして。たなかです。', arti: 'Salam kenal. Saya Tanaka.',
      wrong: ['おやすみなさい。たなかです。', 'はじめまして。たなかさんです。'], why: 'はじめまして dipakai saat pertama bertemu. おやすみなさい berarti selamat tidur, dan さん tidak dipakai untuk nama sendiri.' },
    { who: D, jp: 'はじめまして。デウィです。インドネシアから きました。', arti: 'Salam kenal. Saya Dewi. Saya datang dari Indonesia.',
      wrong: ['はじめまして。デウィさんです。インドネシアから きました。', 'はい、たなかです。'], why: 'Balas dengan はじめまして juga, lalu sebutkan namamu tanpa さん.' },
    { who: T, jp: 'デウィさんは がくせいですか。', arti: 'Apakah Dewi mahasiswa?',
      wrong: ['デウィさんは がくせいです。', 'わたしは がくせいですか。'], why: 'Tanaka ingin bertanya tentang Dewi, jadi topiknya デウィさん dan kalimatnya diakhiri か.' },
    { who: D, jp: 'はい、さくらだいがくの がくせいです。たなかさんも がくせいですか。', arti: 'Ya, saya mahasiswa Universitas Sakura. Apakah Pak Tanaka juga mahasiswa?',
      wrong: ['いいえ、さくらだいがくの がくせいです。たなかさんも がくせいですか。', 'はい、がくせいじゃ ありません。'], why: 'Dewi memang mahasiswa, jadi はい diikuti bentuk です. も dipakai karena ia menanyakan hal yang sama tentang Tanaka.' },
    { who: T, jp: 'いいえ、がくせいじゃ ありません。かいしゃいんです。', arti: 'Bukan, saya bukan mahasiswa. Saya karyawan.',
      wrong: ['はい、がくせいじゃ ありません。かいしゃいんです。', 'いいえ、がくせいです。かいしゃいんです。'], why: 'Tanaka menyangkal, jadi いいえ diikuti じゃ ありません.' },
    { who: D, jp: 'そうですか。', arti: 'Oh, begitu.',
      wrong: ['こちらこそ。', 'いいえ、そうです。'], why: 'そうですか menunjukkan bahwa kamu menyimak informasi baru. こちらこそ dipakai untuk membalas salam atau terima kasih.' },
    { who: T, jp: 'どうぞ よろしく おねがいします。', arti: 'Senang berkenalan, mohon bantuannya.',
      wrong: ['いいえ、よろしく。', 'おやすみなさい。'], why: 'Perkenalan biasanya ditutup dengan どうぞ よろしく おねがいします.' },
    { who: D, jp: 'こちらこそ、どうぞ よろしく おねがいします。', arti: 'Saya juga, senang berkenalan.',
      wrong: ['いいえ、どうぞ よろしくじゃ ありません。', 'そうですか。はじめまして。'], why: 'こちらこそ berarti "saya juga" dan membuat balasan terdengar ramah.' },
  ],
  expressions: [
    ['はじめまして', 'Diucapkan sekali saja, saat pertama kali bertemu seseorang.'],
    ['～から きました', 'Menyebut asal, misalnya negara atau kota. Untuk sekarang, hafalkan sebagai satu ungkapan.'],
    ['そうですか', 'Diucapkan dengan nada turun, artinya "oh, begitu". Dengan nada naik, terdengar seperti bertanya "benarkah?".'],
    ['どうぞ よろしく おねがいします', 'Penutup perkenalan yang sopan. Tidak ada padanan yang persis dalam bahasa Indonesia.'],
    ['こちらこそ よろしく おねがいします', 'こちらこそ dipakai untuk membalas, artinya "saya juga" atau "justru saya".'],
  ],
  quiz: [
    quiz('kp-c1', 'Dari mana asal Dewi?', '', 'id', ['Indonesia.', 'Jepang.', 'Tidak disebutkan.'], 'Dewi mengatakan インドネシアから きました.'),
    quiz('kp-c2', 'Apa pekerjaan Tanaka?', '', 'id', ['Karyawan.', 'Mahasiswa.', 'Guru.'], 'Tanaka mengatakan がくせいじゃ ありません, lalu かいしゃいんです.'),
    quiz('kp-c3', 'Mengapa Dewi memakai も di kalimat ini?', 'たなかさんも がくせいですか。', 'id', ['Karena Dewi sendiri juga mahasiswa.', 'Karena Tanaka bukan mahasiswa.', 'Karena kalimatnya pertanyaan.'], 'も berarti juga. Dewi baru saja menyebut dirinya mahasiswa.'),
    quiz('kp-c4', 'Tanaka mengucapkan kalimat ini. Mana balasan yang tepat?', 'どうぞ よろしく おねがいします。', 'ja', ['こちらこそ、どうぞ よろしく おねがいします。', 'いいえ、がくせいじゃ ありません。', 'インドネシアから きました。'], 'こちらこそ membalas salam itu dengan ramah.'),
    quiz('kp-c5', 'Kapan はじめまして diucapkan?', '', 'id', ['Saat pertama kali bertemu.', 'Setiap kali bertemu.', 'Saat berpamitan.'], 'Pada pertemuan berikutnya, pakai salam lain seperti こんにちは.'),
  ],
};
