'use strict';
// Three-month windows. Stable IDs by row, then by area. Ideas for accompanied play, not screening.
// Kemenkes Buku KIA 2024, UNICEF Parenting (Indoor games), WHO responsive caregiving.
const childGames=(()=>{
 const areas=['Motorik kasar','Motorik halus','Bahasa','Kognitif','Sosial emosional','Kemandirian dan pilihan'];
 const games=[];
 function stage(...items){
    items.forEach((item,i)=>{
        const [title,steps,tool='Tanpa alat']=item.split('|');
        games.push({id:games.length,area:areas[i],title,steps,tool});
    });
 }
 stage('Menoleh ke suara|Saat bayi terjaga dan telentang di alas datar, bicara pelan dari sisi wajahnya. Beri kesempatan menoleh sendiri.',
 'Salam jari|Cuci tangan. Sentuhkan jari ke telapak bayi dan biarkan ia menggenggam lalu melepas. Jangan menarik tangannya.',
 'Suara Bunda|Sebut namanya dengan lembut. Diam sejenak lalu balas suara yang muncul.',
 'Wajah bergerak|Dekatkan wajah saat bayi terjaga. Geser perlahan ke samping sambil memperhatikan tatapannya.',
 'Balas senyum|Tatap bayi sambil tersenyum. Tiru ekspresi kecil yang muncul.',
 'Jeda lagu|Nyanyikan satu baris lalu berhenti. Lanjutkan bila bayi tampak nyaman dan tertarik.');
 stage('Raih di samping|Saat bayi telentang dan terjaga, tawarkan mainan sedikit di samping dalam jangkauan. Biarkan ia bergerak sendiri.|Mainan lembut',
 'Telapak terbuka|Tawarkan mainan ringan ke telapak. Biarkan bayi mencoba memegang dan melepaskan.|Mainan lembut',
 'Percakapan pendek|Tiru ocehan bayi satu kali. Tunggu gilirannya sebelum membalas.',
 'Ke mana bolanya|Gerakkan bola perlahan dari kiri ke kanan di depan bayi. Berhenti ketika ia mengalihkan pandangan.|Bola besar',
 'Cermin wajah|Angkat alis dan senyum saat bertatapan. Tiru ekspresinya bergantian.',
 'Pilih suara|Senandungkan dua melodi bergantian. Ulangi yang membuat bayi tertarik.');
 stage('Bola dekat tangan|Di alas lantai, gulirkan bola perlahan ke arah tangan bayi. Beri kesempatan menyentuhnya.|Bola besar',
 'Pindah tangan|Berikan mainan ringan. Tawarkan tangan terbuka di sisi lain agar ia bebas memindahkannya.|Mainan lembut',
 'Ba dan ma|Ulangi bunyi yang dibuat bayi. Tambahkan satu bunyi sederhana lalu tunggu.',
 'Cilukba|Tutup wajah Ibu dengan tangan sendiri. Buka sambil menyapa, tunggu reaksi bayi.',
 'Salam pagi|Lambaikan tangan sambil menyebut nama bayi. Sambut gerak atau suaranya.',
 'Pilih mainan|Tunjukkan dua mainan. Dekatkan yang dilihat atau diraih bayi.|Mainan lembut');
 stage('Gulir kembali|Duduk bersama di lantai bila anak sudah siap. Gulirkan bola dan ajak ia mendorong balik.|Bola besar',
 'Masuk wadah|Contohkan memasukkan balok besar ke wadah lebar. Biarkan anak mengeluarkannya.|Balok dan wadah',
 'Mana hidung|Tunjuk hidung sendiri sambil menyebut namanya. Tunggu tanggapan anak.',
 'Di balik tangan|Sembunyikan sebagian mainan di balik telapak Ibu. Biarkan anak menemukannya.|Mainan lembut',
 'Tepuk bersama|Tepuk tangan perlahan. Berhenti lalu sambut cara anak meniru.',
 'Bantu berpakaian|Saat memakaikan baju, sebut tangan dan beri waktu anak mengulurkannya.|Baju');
 stage('Kejar bola pelan|Gulirkan bola di lantai kosong. Biarkan anak mengikutinya dengan cara yang ia kuasai.|Bola besar',
 'Menara dua balok|Tumpuk dua balok di lantai. Beri anak kesempatan menjatuhkan dan menyusun kembali.|Balok besar',
 'Baca satu gambar|Tunjuk satu gambar hewan dan sebut namanya. Tiru suaranya bersama.|Buku gambar',
 'Isi dan kosong|Masukkan mainan ke keranjang lalu keluarkan. Sebut isi dan kosong sambil mengulang.|Keranjang dan mainan',
 'Halo boneka|Sapa boneka lalu berikan pada anak. Tunggu cara ia menyapa.|Boneka',
 'Pilih baju|Tunjukkan dua baju. Sebut warna baju yang ditunjuk anak dan gunakan saat berganti.|Baju');
 stage('Gerak dan diam|Bernyanyi sambil menggoyang tubuh. Berhenti saat lagu berhenti, lalu mulai lagi.',
 'Balik halaman|Buka buku karton bersama. Angkat tepi halaman agar anak melanjutkan membalik.|Buku gambar',
 'Suara di rumah|Dengarkan bunyi di sekitar. Sebut sumber bunyi dan tirukan bersama.',
 'Cari pasangan|Letakkan dua pasang kaus kaki di lantai. Tunjukkan satu pasangan lalu ajak mencari sisanya.|Kaus kaki',
 'Peluk boneka|Pura-pura boneka lelah. Tunjukkan cara menenangkan dan tawarkan giliran.|Boneka',
 'Masuk keranjang|Seusai bermain, masukkan satu benda ke keranjang. Minta anak memilih benda berikutnya.|Keranjang dan mainan');
 stage('Tendang perlahan|Bila sudah stabil berdiri, contohkan menyentuh bola dengan kaki di lantai rata. Dampingi dari dekat.|Bola besar',
 'Coret bebas|Contohkan satu garis dengan krayon besar aman sesuai usia. Biarkan anak membuat jejaknya sendiri.|Krayon dan kertas',
 'Kata dan gerak|Ucapkan satu ajakan seperti lambaikan tangan. Contohkan lalu tunggu.',
 'Besar dan kecil|Bandingkan dua bola berbeda ukuran yang aman. Ajak memilih yang lebih besar.|Bola besar',
 'Bergantian memberi|Serahkan mainan sambil berkata giliranmu. Ulurkan tangan dan tunggu tanpa merebut.|Mainan lembut',
 'Lap meja|Contohkan mengusap meja rendah dengan lap bersih tanpa cairan pembersih. Beri anak giliran.|Lap');
 stage('Langkah hewan|Di ruang kosong, contohkan berjalan pelan seperti gajah. Ajak anak memilih gerakan lain.',
 'Jalan balok|Susun tiga balok berderet di lantai. Ajak anak memperpanjang jalan.|Balok besar',
 'Tambah satu kata|Saat anak menyebut benda, tambahkan sifatnya, misalnya bola merah. Tunggu ia merespons.',
 'Di atas atau di bawah|Taruh boneka di atas bantal lalu di bawahnya. Ajak anak menunjukkan tempatnya.|Boneka dan bantal',
 'Teh pura-pura|Pura-pura menuang teh ke cangkir kosong. Tawarkan giliran menjadi tuan rumah.|Cangkir plastik',
 'Pilih buku malam|Tawarkan dua buku. Ajak anak mengambil pilihan dan mengembalikannya setelah dibaca.|Buku gambar');
 stage('Ikuti pemimpin|Berjalan pelan di ruang lapang. Ubah arah lalu biarkan anak memimpin.',
 'Lingkaran bebas|Buat gerak memutar dengan krayon. Ajak anak menambahkan coretan sesuai idenya.|Krayon dan kertas',
 'Tebak kegiatan|Peragakan menyisir atau makan. Ajak anak menyebut atau meniru kegiatan itu.',
 'Rumah warna|Pilih balok satu warna. Ajak anak mengumpulkan balok senada lalu sebut warnanya.|Balok besar',
 'Wajah gembira|Peragakan wajah senang dan sedih. Ajak anak memilih ekspresi lalu ceritakan alasannya.',
 'Rapi setelah makan|Berikan cangkir plastik kosong. Tunjukkan tempat aman untuk meletakkannya setelah makan.|Cangkir plastik');
 stage('Bola ke tujuan|Tunjuk sisi ruangan yang kosong. Ajak anak menggelindingkan bola ke sana.|Bola besar',
 'Susun cangkir|Sediakan cangkir plastik berbeda ukuran. Perlihatkan cara menyarang satu di dalam lainnya.|Cangkir plastik',
 'Lengkapi lagu|Nyanyikan lagu yang dikenal anak. Jeda sebelum kata terakhir dan tunggu ia melanjutkan.',
 'Apa yang berubah|Perlihatkan dua mainan. Sembunyikan satu di belakang Ibu dan tanyakan mana yang hilang.|Mainan lembut',
 'Toko kecil|Bergantian menjadi penjual dan pembeli mainan. Contohkan menyapa dan berterima kasih.|Mainan lembut',
 'Bantu melipat|Bentangkan lap kecil di meja. Temukan dua sudut dan lipat bersama.|Lap');
 stage('Langkah cepat lambat|Tepuk pelan lalu agak cepat. Ajak anak menyesuaikan langkah di lantai yang aman.',
 'Bangun jembatan|Susun dua balok sebagai penyangga. Ajak anak memasang satu balok panjang di atas.|Balok besar',
 'Cerita dua gambar|Pilih dua gambar. Tanyakan apa yang terjadi lebih dahulu dan dengarkan cerita anak.|Buku gambar',
 'Pola bergantian|Susun balok dua warna berselang-seling. Ajak anak memilih warna berikutnya.|Balok besar',
 'Boneka kecewa|Ceritakan boneka kehilangan mainan. Tanyakan bagaimana cara menghiburnya.|Boneka',
 'Pasangkan sandal|Siapkan dua pasang sandal bersih. Ajak anak memasangkan dan menatanya.|Sandal');
 stage('Tari pilihan anak|Pilih dua gerakan sederhana. Lakukan berurutan lalu ganti peran menjadi pemimpin.',
 'Gambar kebun|Buat batang tanaman sederhana. Ajak anak menambah daun atau bunga sesuai idenya.|Krayon dan kertas',
 'Cerita hari ini|Tanyakan kegiatan yang disukai hari ini. Ulangi ceritanya lalu tanyakan apa yang terjadi berikutnya.',
 'Urutan pagi|Peragakan bangun, mandi dan berpakaian secara acak. Ajak anak mengurutkan kembali.',
 'Cari jalan keluar|Peragakan dua boneka yang ingin mainan sama. Ajak anak mencoba cara bergiliran.|Boneka',
 'Siapkan tas|Sebut dua benda aman yang ingin dibawa. Ajak anak memasukkan dan mengecek kembali bersama.|Tas dan buku');
 return games;
})();
