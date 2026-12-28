// Mencegah dua pilihan jawaban yang sama-sama bisa dianggap benar.
const SAME = [
  'guru pengajar dosen', 'karyawan pegawai staf', 'pelajar mahasiswa siswa murid', 'berpikir memikirkan pemikiran pendapat', 'barang benda', 'toko warung kedai',
  'akhir selesai berakhir', 'mulai permulaan dimulai memulai', 'cepat awal bergegas', 'memakai mengenakan menggunakan', 'mendalami meneliti mengasah penelitian',
  'berkata berbicara mengatakan bercerita bilang', 'menguji mencoba ujian tes', 'gedung bangunan', 'besar luas', 'kecil sempit', 'pergi berangkat keluar', 'kawan teman sahabat',
  'mengerti paham tahu mengetahui', 'melihat menonton', 'cantik indah bersih', 'segera langsung sebentar', 'sangat sekali amat', 'aula ruangan gedung', 'dunia bumi', 'langit udara',
  'bagus baik enak', 'belajar berlatih berusaha', 'arah cara', 'kaki betis', 'rumah tinggal', 'koran kabar', 'makanan masakan hidangan', 'pusing sakit', 'nyaman tenang', 'mobil kendaraan', 'orang anggota',
];
const groupOf = {};
SAME.forEach((line, i) => line.split(' ').forEach(w => (groupOf[w] ??= []).push(`#${i}`)));
const words = text => (text.toLowerCase().match(/[a-z]{3,}/g) ?? []).flatMap(w => [w, ...(groupOf[w] ?? [])]);
export const tooClose = (a, b) => { const set = new Set(words(a)); return words(b).some(w => set.has(w)); };

// Mengambil n pengecoh yang artinya tidak tumpang tindih dengan kunci maupun satu sama lain.
export function pickDistinct(key, pool, n, { text, face }) {
  const out = [key];
  for (const x of pool) {
    if (out.length > n) break;
    if (out.every(o => o !== x && face(o) !== face(x) && !tooClose(text(o), text(x)))) out.push(x);
  }
  return out;
}
