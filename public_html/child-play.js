'use strict';
// Three-month windows. Stable IDs by row, then by area. Ideas for accompanied play, not screening.
// Kemenkes Buku KIA 2024, UNICEF Parenting (Indoor games), WHO responsive caregiving.
const childGames=(()=>{
 const areas=['Motorik kasar','Motorik halus','Bahasa','Kognitif','Sosial emosional','Kemandirian dan pilihan'];
 const games=[];
 function stage(...items){
    items.forEach((item,i)=>{
        const [title,steps,tool='Tanpa alat']=item.split('|');
        games.push({id:games.length,area:areas[i],band:games.length<72?Math.floor(games.length/6):Math.floor((games.length-72)/24),title,steps,tool});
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
 // 0 months. Keep IDs stable for saved favorites.
 stage("Tendang bebas|Biarkan kaki bergerak bebas saat telentang. Balas tendangan dengan senyum.",
 "Jemari terbuka|Amati saat kepalan terbuka. Tunjukkan telapak tangan Ibu di dekatnya.",
 "Cerita ganti baju|Sebut bagian tubuh yang sedang dipakaikan baju dengan suara lembut.|Baju",
 "Garis gelap|Perlihatkan gambar garis kontras yang dipegang orang tua. Tunggu tatapannya.|Buku gambar",
 "Tatap tenang|Saat bayi nyaman dalam dekapan, tatap dan tunggu ia membalas.",
 "Ikuti pandanganku|Perhatikan arah pandangan bayi lalu ceritakan yang dilihatnya.");
 stage("Sapa dari tengah|Saat bayi terjaga di alas datar, sejajarkan wajah di tengah dan tunggu ia menatap.",
 "Ujung jari|Sentuh lembut ujung jemarinya bergantian dengan tangan bersih.",
 "Nada namaku|Sebut nama bayi dengan nada naik lalu turun. Beri jeda.",
 "Kenali alis|Angkat alis perlahan lalu diam agar bayi mengamati perubahan.",
 "Wajah keluarga|Minta satu orang terdekat menyapa bergantian dengan Ibu.",
 "Cukup dulu|Ketika bayi memalingkan wajah, hentikan sapaan dan beri waktu tenang.");
 stage("Ikuti bahu|Geser wajah dari tengah menuju bahu bayi perlahan. Ikuti batas geraknya.",
 "Tangan bertemu|Saat kedua tangannya bertemu, beri waktu untuk merasakan sentuhan itu.",
 "Senandung vokal|Nyanyikan bunyi a lalu u dengan bibir terlihat jelas.",
 "Suara kembali|Ulangi bunyi lembut yang sama setelah beberapa detik hening.",
 "Halo setelah bangun|Sapa bayi perlahan setelah bangun. Beri waktu sebelum mengajak bermain.",
 "Pilih irama|Coba bicara biasa lalu bernyanyi pelan. Ikuti respons yang nyaman.");
 stage("Gerak berirama|Senandungkan lagu mengikuti gerak lengan bayi tanpa menggerakkannya.",
 "Sentuh lengan baju|Biarkan jari bayi merasakan lengan baju katun yang sedang Ibu pakai.|Baju",
 "Cerita jendela|Ceritakan cahaya pagi di kamar tanpa mengarahkan bayi ke matahari.",
 "Dua sisi buku|Perlihatkan dua gambar sederhana satu per satu. Amati mana yang menarik perhatian.|Buku gambar",
 "Senyum lewat lagu|Selipkan senyum di akhir setiap baris lagu dan tunggu tanggapan.",
 "Jeda sentuhan|Usap lengan bayi sebentar lalu berhenti. Amati apakah ia tetap rileks.");
 // 3 months. Keep IDs stable for saved favorites.
 stage("Kaki menyapa|Letakkan telapak tangan terbuka dekat kaki bayi telentang. Tunggu sentuhan tanpa menekan.",
 "Usap tekstur|Tawarkan bagian halus dan bertekstur pada mainan bayi utuh.|Mainan lembut",
 "Bibir bulat|Bulatkan bibir sambil mengucapkan o. Tunggu ocehannya.",
 "Bunyi saat disentuh|Pegang mainan kain berdesir lembut. Biarkan bayi menyentuh dan mendengar hasilnya.|Buku kain",
 "Sapaan keluarga|Sebut nama orang yang mendekat dan ajak ia tersenyum pada bayi.",
 "Jeda membaca|Tahan halaman selama bayi tertarik. Beralih saat ia siap.|Buku kain");
 stage("Mainan di tengah|Tawarkan mainan ringan dekat tengah dada agar kedua tangan bebas meraih.|Mainan lembut",
 "Dua tangan satu bola|Tahan bola ringan agar kedua tangan bayi dapat menyentuh sisinya.|Bola besar",
 "Nama benda|Saat bayi meraih mainan, sebut namanya pendek dan jelas.|Mainan lembut",
 "Naik dan turun|Geser mainan naik turun perlahan di depan wajah tanpa menyentuh bayi.|Mainan lembut",
 "Tawa pelan|Tertawalah kecil setelah bayi bersuara. Tunggu reaksinya.",
 "Pilih sisi|Tawarkan tangan kanan dan kiri Ibu. Ikuti sisi yang ia sentuh.");
 stage("Lihat kakiku|Saat bayi mengangkat kaki sendiri, sebut kakinya dan ajak melihat.",
 "Kenali ibu jari|Tunjukkan ibu jari Ibu bergerak di dekat jemari bayi. Tunggu sentuhan.",
 "Nyanyian tangan|Sebut tangan dan kaki dalam lagu saat berganti pakaian.",
 "Wajah di samping buku|Munculkan wajah dari samping buku yang Ibu pegang.|Buku gambar",
 "Muka heran|Buka mata sedikit lebih lebar lalu kembali tersenyum.",
 "Main atau tenang|Berhenti mengajak bicara sebentar. Tunggu tanda ingin lanjut.");
 stage("Gerak diagonal|Gerakkan mainan perlahan dari sisi bahu menuju tengah tubuh bayi yang terjaga.|Mainan lembut",
 "Gapai halaman|Pegang buku kain di dekat bayi agar ia bisa meraba tepi halaman.|Buku kain",
 "Jawab gumaman|Tanggapi gumaman dengan kalimat pendek lalu beri giliran bayi.",
 "Jari berjalan|Gerakkan dua jari perlahan di atas alas dalam pandangan bayi.",
 "Tangan menyapa|Gerakkan tangan perlahan sambil menyapa saat bertemu kembali.",
 "Arah favorit|Letakkan mainan di tengah lalu ikuti arah raihan bayi.|Mainan lembut");
 // 6 months. Keep IDs stable for saved favorites.
 stage("Bermain sejajar|Berbaring sejajar di lantai saat bayi terjaga. Ajak ia menoleh ke arah Ibu.",
 "Ketuk alas|Contohkan menepuk alas dengan telapak terbuka. Tunggu bayi mencoba.",
 "Nama saat mandi|Sebut bagian tubuh saat mengeringkan bayi setelah mandi.",
 "Bola berhenti|Gulirkan bola pelan hingga berhenti di tangan Ibu. Amati pandangan bayi.|Bola besar",
 "Salam boneka|Gerakkan tangan boneka menyapa bayi lalu tunggu tanggapannya.|Boneka",
 "Ambil sendiri|Letakkan mainan aman dalam jangkauan. Tunggu bayi mengambil atas inisiatifnya.|Mainan lembut");
 stage("Meraih bergantian|Tawarkan mainan dekat tangan kanan lalu kiri tanpa menarik lengan.|Mainan lembut",
 "Remas lembut|Perlihatkan cara meremas mainan empuk lalu lepaskan ke tangan bayi.|Mainan lembut",
 "Suara kucing|Tunjuk gambar kucing dan tirukan suaranya dengan lembut.|Buku gambar",
 "Ketuk dan diam|Ketuk cangkir plastik perlahan dengan jari. Tunggu lalu ulangi.|Cangkir plastik",
 "Balas tepukan|Saat bayi menepuk alas, tirukan ritmenya lalu beri jeda.",
 "Ganti lagu|Tawarkan nyanyian baru saat minat mereda. Ikuti tanda bayi ingin berhenti.");
 stage("Dorong bersama|Pegang bola ringan di depan bayi. Biarkan ia mendorong dengan kedua tangan.|Bola besar",
 "Buka buku kain|Tekuk satu halaman dan biarkan bayi menariknya terbuka.|Buku kain",
 "Lagu bersambung|Bernyanyi lalu sisakan jeda bagi suara bayi di tengah lagu.",
 "Separuh boneka|Tunjukkan kepala boneka dari balik siku Ibu lalu perlihatkan seluruhnya.|Boneka",
 "Nyanyi berdua|Ajak anggota keluarga menyanyikan baris berikutnya bergantian.",
 "Tentukan halaman|Biarkan bayi memegang halaman yang disukai dan ceritakan gambarnya.|Buku kain");
 stage("Lingkar kecil|Tata mainan dekat bayi di lantai. Biarkan ia memilih arah gerak sendiri.|Mainan lembut",
 "Pegang dua sisi|Tawarkan cangkir plastik ringan kosong untuk dipegang di kedua sisinya.|Cangkir plastik",
 "Bunyi panjang pendek|Ucapkan satu suku kata pendek lalu panjang sambil menatap bayi.",
 "Lihat yang jatuh|Lepas mainan empuk dari ketinggian rendah ke alas di samping bayi.|Mainan lembut",
 "Wajah di buku|Tunjuk foto wajah tersenyum lalu tiru bersama bayi.|Buku gambar",
 "Selesai bermain|Saat bayi melepas mainan, tunggu sebelum menawarkan lagi.|Mainan lembut");
 // 9 months. Keep IDs stable for saved favorites.
 stage("Terowongan lengan|Buat lengkungan lengan di lantai. Ajak bayi yang sudah merangkak mendekat tanpa menghalangi jalannya.",
 "Bongkar susunan|Susun dua balok empuk lalu biarkan bayi memisahkannya.|Balok besar",
 "Mana bola|Sebut bola saat terlihat jelas. Tunggu lirikan atau gerakan bayi.|Bola besar",
 "Bola di balik badan|Gulirkan bola perlahan ke belakang tubuh Ibu lalu munculkan di sisi lain.|Bola besar",
 "Tos lembut|Tawarkan telapak terbuka setinggi dada dan tunggu sentuhannya.",
 "Pilih lagu lewat gerak|Peragakan dua gerakan lagu. Nyanyikan yang menarik perhatiannya.");
 stage("Raih bantal duduk|Saat bayi duduk mandiri di lantai, tawarkan mainan di samping dekat lutut.|Mainan lembut",
 "Bunyi dua balok|Contohkan menyentuhkan dua balok ringan pelan di depan tubuh.|Balok besar",
 "Dadah bersama|Ucapkan dadah sambil melambaikan tangan saat keluarga pergi.",
 "Wadah terbalik|Balik cangkir kosong lalu tunjukkan cara menegakkannya.|Cangkir plastik",
 "Terima kasih|Saat bayi menyodorkan mainan, terima sebentar lalu kembalikan sambil tersenyum.|Mainan lembut",
 "Lepas kaus kaki|Longgarkan kaus kaki saat duduk bersama dan biarkan bayi menariknya.|Kaus kaki");
 stage("Ikuti langkah tangan|Gerakkan telapak tangan menyusuri lantai di depan bayi. Ikuti kecepatannya.",
 "Tarik dari keranjang|Biarkan ujung mainan terlihat di keranjang terbuka. Tunggu bayi menariknya.|Keranjang dan mainan",
 "Ceritakan bunyi|Tirukan suara kendaraan yang terdengar dari rumah lalu sebut namanya.",
 "Pindah tempat|Pindahkan boneka dari pangkuan ke lantai sambil tetap terlihat. Tanyakan letaknya.|Boneka",
 "Kenali keluarga|Lihat foto bersama dan sebut nama orang yang dikenal.|Buku foto",
 "Ambil buku|Letakkan dua buku dekat bayi. Baca buku yang disentuhnya.|Buku gambar");
 stage("Peluk bola|Pegang bola ringan dekat badan bayi yang duduk stabil. Tunggu ia merangkulnya.|Bola besar",
 "Ketuk halaman|Tunjuk gambar besar dan beri bayi waktu menyentuhnya dengan jari.|Buku gambar",
 "Lagu suku kata|Gunakan bunyi ocehan bayi sebagai bagian lagu pendek.",
 "Halaman kesayangan|Baca buku yang dikenal dan berhenti sebelum gambar favorit muncul.|Buku gambar",
 "Boneka mengantuk|Contohkan menepuk punggung boneka dengan lembut.|Boneka",
 "Simpan satu benda|Tunjukkan keranjang terbuka dan bantu bayi melepaskan mainan ke dalamnya.|Keranjang dan mainan");
 // 12 months. Keep IDs stable for saved favorites.
 stage("Antar boneka|Ajak anak membawa boneka mendekat dengan cara bergerak yang ia kuasai.|Boneka",
 "Cangkir bertumpuk|Tunjukkan cara menarik dua cangkir plastik yang disarangkan longgar.|Cangkir plastik",
 "Sapa namaku|Panggil nama dari dekat dan balas saat anak menoleh.",
 "Benda yang bergulir|Dorong bola lalu balok. Ajak anak melihat perbedaannya.|Bola dan balok",
 "Saling tepuk|Tepuk lutut sendiri lalu tunggu anak membalas gerakan.",
 "Tangan bersih|Usai mencuci tangan, biarkan anak ikut mengeringkan telapak.|Handuk");
 stage("Balon imajinasi|Contohkan mengangkat tangan seperti balon naik lalu menurunkannya.",
 "Lepas balok|Tawarkan balok ringan untuk dilepas ke telapak tangan Ibu.|Balok besar",
 "Tiru ayam|Tunjukkan gambar ayam dan tirukan kokoknya.|Buku gambar",
 "Cari boneka|Sembunyikan boneka sebagian di belakang keranjang lalu ajak mencari.|Boneka dan keranjang",
 "Telepon tangan|Letakkan telapak di telinga dan pura-pura menyapa anak.",
 "Masukkan kaki|Tawarkan celana saat anak duduk dan tunggu ia menggerakkan kaki.|Baju");
 stage("Goyang duduk|Duduk bersama di lantai dan goyangkan bahu mengikuti lagu.",
 "Halaman kain|Lipat sudut buku kain dan ajak anak membukanya.|Buku kain",
 "Kaki mana|Sentuh kaki sendiri sambil menyebut kaki. Tunggu gerak anak.",
 "Dua wadah|Pindahkan balok dari satu wadah ke wadah lain bersama.|Balok dan wadah",
 "Berbagi buku|Tawarkan buku kepada anak lalu minta ditunjukkan gambarnya.|Buku gambar",
 "Simpan buku|Tunjukkan rak rendah yang stabil dan bantu anak meletakkan buku.|Buku gambar");
 stage("Dorong kotak|Dorong kotak kosong ringan sambil duduk di lantai. Ajak anak meniru.|Kardus",
 "Sendok mengetuk|Contohkan mengetuk mangkuk plastik dengan sendok bayi saat duduk.|Peralatan makan bayi",
 "Lagi atau selesai|Gunakan gerakan tangan saat menawarkan satu putaran lagu lagi.",
 "Tutup terbuka|Buka tutup lebar yang ringan dan longgar. Biarkan anak melihat isi wadah.|Wadah plastik",
 "Lambai cermin|Lambaikan tangan pada pantulan bersama di cermin aman terpasang kuat.|Cermin",
 "Pilih giliran|Tawarkan bermain bola atau bertepuk tangan. Ikuti pilihan anak.|Bola besar");
 // 15 months. Keep IDs stable for saved favorites.
 stage("Langkah menuju pelukan|Buka tangan dekat anak yang mulai berjalan. Biarkan ia menentukan jarak.",
 "Jari penunjuk|Tunjuk gambar bulat lalu telusuri tepinya bersama.|Buku gambar",
 "Mana sepatu|Tanyakan letak sepatu saat bersiap keluar. Tunjuk sambil menyebut namanya.|Sepatu",
 "Cangkir bersembunyi|Letakkan cangkir kecil di dalam cangkir lebih besar dan ajak mengeluarkannya.|Cangkir plastik",
 "Peluk pilihan|Tawarkan pelukan atau tos dan hormati pilihan anak.",
 "Baju kotor|Tunjukkan keranjang dan ajak anak memasukkan bajunya sendiri.|Baju dan keranjang");
 stage("Sentuh lutut|Contohkan menyentuh lutut sambil duduk lalu mengangkat tangan.",
 "Tumpuk lap|Berikan dua lap kecil bersih untuk ditumpuk di lantai.|Lap",
 "Kereta suara|Gerakkan tangan seperti roda sambil mengulang bunyi kereta.",
 "Satu lagi|Berikan satu balok lalu tambah satu sambil menghitung perlahan.|Balok besar",
 "Beri makan boneka|Gunakan sendok kosong untuk bermain menyuapi boneka bergantian.|Boneka dan sendok",
 "Ambil handuk|Sediakan handuk kecil dalam jangkauan setelah cuci tangan.|Handuk");
 stage("Bola di lorong|Gulirkan bola melewati celah kaki Ibu yang duduk di lantai.|Bola besar",
 "Buka keranjang|Angkat kain kecil dari atas keranjang bersama untuk melihat isinya.|Keranjang dan lap",
 "Satu kata favorit|Ulangi kata yang sering diucapkan anak dalam kalimat singkat.",
 "Di dalam tas|Masukkan buku ke tas terbuka tanpa tali dan minta anak menemukannya.|Tas dan buku",
 "Sambut tamu|Peragakan menyambut boneka yang datang berkunjung.|Boneka",
 "Rapikan sandal|Ajak anak menaruh satu sandal di samping pasangannya.|Sandal");
 stage("Bangun menara rendah|Letakkan balok di dua sisi dekat anak agar ia berputar saat menyusunnya.|Balok besar",
 "Sendok kosong|Pindahkan sendok bayi dari mangkuk ke cangkir saat duduk.|Peralatan makan bayi",
 "Buku hewan|Minta anak memilih satu gambar untuk ditirukan suaranya.|Buku gambar",
 "Jejak suara|Ketuk wadah di sisi tubuh Ibu dan tunggu anak mencari sumber bunyinya.|Wadah plastik",
 "Teman menari|Tiru satu gerakan anak dan beri kesempatan ia memimpin.",
 "Pilih tempat duduk|Tawarkan dua tempat di alas lantai untuk membaca bersama.");
 // 18 months. Keep IDs stable for saved favorites.
 stage("Bola ke keranjang|Letakkan keranjang di lantai dekat anak. Ajak menjatuhkan bola ke dalamnya.|Bola dan keranjang",
 "Bongkar jembatan|Buat jembatan dari tiga balok lalu minta anak melepas bagian atas.|Balok besar",
 "Bunyi hujan|Ketukkan jari di paha sambil mengucap tik tik. Tunggu tiruannya.",
 "Dua warna|Letakkan dua balok berbeda warna. Sebut warna yang dipilih anak.|Balok besar",
 "Ganti penari|Bergerak selama satu bait lalu beri anak kesempatan menari sendiri.",
 "Bawa lap|Minta anak membawa lap bersih ke meja rendah lalu letakkan bersama.|Lap");
 stage("Sayap burung|Rentangkan tangan lalu kepakkan sambil berdiri stabil atau duduk.",
 "Dorong garis|Geser satu balok mengikuti garis lantai bersama anak.|Balok besar",
 "Nama orang|Tunjuk anggota keluarga di foto lalu beri jeda sebelum menyebut nama.|Buku foto",
 "Tempat boneka|Tawarkan kotak dan cangkir. Coba bersama mana yang muat untuk boneka.|Boneka dan wadah",
 "Sapa tetangga|Bermain pura-pura mengetuk pintu dan saling menyapa.",
 "Buka sandal|Saat anak duduk, longgarkan sandal dan biarkan ia melepasnya.|Sandal");
 stage("Langkah samping|Contohkan satu langkah menyamping di lantai kosong sambil menawarkan tangan.",
 "Buku bolak balik|Tunjukkan cara kembali satu halaman untuk menemukan gambar sebelumnya.|Buku gambar",
 "Panggil boneka|Beri boneka nama pendek dan ajak memanggilnya bersama.|Boneka",
 "Cari gambar sama|Tunjukkan gambar benda yang juga ada di ruangan lalu cari bersama.|Buku gambar",
 "Bola berkeliling|Duduk bertiga dan gulirkan bola ke orang yang dipanggil.|Bola besar",
 "Pilih mainan keluar|Ajak memilih satu mainan untuk dibawa jalan bersama.|Mainan lembut");
 stage("Sentuh bahu|Sentuh bahu bergantian mengikuti irama lagu pendek.",
 "Tarik kaus|Masukkan sebagian kaus kecil ke kotak lebar lalu biarkan anak menariknya.|Baju dan kardus",
 "Kata gerak|Gerakkan bola sambil mengucap jalan dan berhenti saat mengucap diam.|Bola besar",
 "Kosong atau penuh|Isi wadah dengan balok lalu bandingkan dengan wadah kosong.|Balok dan wadah",
 "Temani boneka|Letakkan boneka di samping anak dan ajak membacakan cerita.|Boneka dan buku",
 "Simpan cangkir|Tunjuk rak rendah tempat cangkir plastik dan biarkan anak meletakkannya.|Cangkir plastik");
 // 21 months. Keep IDs stable for saved favorites.
 stage("Keliling pulau|Letakkan satu bantal di lantai dan berjalan mengitarinya bersama.|Bantal",
 "Tiga menara|Buat tiga tumpukan rendah dan biarkan anak menambah satu balok.|Balok besar",
 "Lagu nama|Masukkan nama anggota keluarga ke lagu yang dikenal.",
 "Bayangan tangan|Gerakkan tangan di dinding bercahaya alami. Amati bayangannya mengikuti gerak.",
 "Boneka jatuh|Dudukkan kembali boneka yang terguling dan tanyakan cara membantu.|Boneka",
 "Lap tangan sendiri|Berikan handuk kecil setelah mencuci tangan dan tunggu anak mengeringkannya.|Handuk");
 stage("Tangkap dekat|Gelindingkan bola perlahan ke arah kedua tangan anak yang duduk.|Bola besar",
 "Coretan hujan|Buat garis pendek dari atas ke bawah. Biarkan anak membuat hujannya.|Krayon dan kertas",
 "Benda hilang|Sembunyikan boneka di belakang tubuh dan contohkan pertanyaan di mana boneka.|Boneka",
 "Baris panjang|Buat satu deret dua balok dan satu deret empat. Bandingkan panjangnya.|Balok besar",
 "Salam rahasia|Ciptakan salam dua gerakan sederhana bersama anak.",
 "Pilih urutan|Ajak memilih merapikan balok atau buku lebih dahulu.|Balok dan buku");
 stage("Naik seperti pohon|Mulai dengan tangan di lutut lalu rentangkan tinggi seperti pohon.",
 "Tutup pasangan|Sandingkan dua wadah dan tutup besar yang longgar. Coba cocokkan.|Wadah plastik",
 "Pilihan kata|Tawarkan dua buku dengan menyebut judulnya. Terima jawaban dengan kata atau tunjuk.|Buku gambar",
 "Pilih yang lembut|Raba boneka dan cangkir plastik lalu sebut perbedaannya.|Boneka dan cangkir",
 "Dua pemain drum|Tepuk paha bergantian seolah sedang bermain drum bersama.",
 "Pakai topi|Berikan topi tanpa tali sambil duduk. Tunjukkan bagian depannya.|Topi");
 stage("Langkah ke suara|Berdirilah di dekat anak dan ajak ia berjalan ke arah tepukan.",
 "Jemari piano|Ketuk ujung jari bergantian di meja rendah seperti bermain piano.",
 "Suara mesin|Gerakkan balok seperti mobil lalu beri kesempatan anak mengisi suaranya.|Balok besar",
 "Sebelum keluar|Susun sandal dan topi. Tanyakan benda mana yang dipakai di kepala.|Topi dan sandal",
 "Baca ekspresi|Tunjuk wajah tokoh cerita dan tirukan perasaannya.|Buku gambar",
 "Tempat tidur boneka|Ajak menata kotak terbuka sebagai tempat istirahat boneka.|Boneka dan kardus");
 // 24 months. Keep IDs stable for saved favorites.
 stage("Bola ke gerbang|Susun dua kotak berjauhan dan ajak menggulirkan bola di antaranya.|Bola dan kardus",
 "Jejak mobil|Gambar jalan lebar dan gerakkan balok menyusurinya.|Balok dan kertas",
 "Lihat di luar|Tunjuk benda dari dalam rumah dan ajak anak menyebut warna atau geraknya.",
 "Satu untuk satu|Letakkan satu balok di setiap cangkir lebar. Periksa bersama mana yang kosong.|Balok dan cangkir",
 "Undang teman|Gunakan boneka untuk berlatih mengajak teman bermain.|Boneka",
 "Kotak buku|Ajak menaruh buku dengan sampul menghadap depan di kotak rendah.|Buku dan kardus");
 stage("Cermin tubuh|Hadap anak lalu tirukan gerakan seluruh tubuhnya bergantian.",
 "Gambar titik|Buat beberapa titik besar dengan krayon lalu hubungkan perlahan.|Krayon dan kertas",
 "Pertanyaan siapa|Buka halaman bergambar keluarga dan tanyakan siapa yang sedang makan.|Buku gambar",
 "Apakah muat|Coba susun dua buku ke dalam kotak berbeda ukuran.|Buku dan kardus",
 "Menunggu bola|Hitung sampai tiga bersama sebelum bergiliran menggulirkan bola.|Bola besar",
 "Pilih pakaian rumah|Tawarkan dua kaus dan biarkan anak memilih lalu mencari bagian leher.|Baju");
 stage("Langkah raksasa|Bandingkan langkah panjang dan pendek bersama di ruang lapang.",
 "Susun buku|Urutkan tiga buku tipis dari lebar ke sempit bersama.|Buku gambar",
 "Pesan pendek|Ajak anak menyampaikan salam sederhana kepada anggota keluarga di dekatnya.",
 "Tempat benda|Sebut nama kamar lalu minta anak menunjukkan benda yang biasa ada di sana.",
 "Jeda tenang|Berpura-pura lelah setelah menari. Pilih duduk atau meminta pelukan.",
 "Kembali ke tempatnya|Minta anak menunjukkan tempat mainan setelah kegiatan selesai.|Mainan lembut");
 stage("Kereta keluarga|Berjalan beriringan tanpa saling menarik. Berhenti di stasiun khayalan.",
 "Kain gulung|Contohkan menggulung lap kecil lalu membukanya kembali.|Lap",
 "Kata berlawanan|Peragakan tangan terbuka dan tertutup sambil mengucapkan lawannya.",
 "Suara misteri|Tepuk tangan atau ketuk lutut di balik punggung. Tanyakan bunyi mana yang terdengar.",
 "Saling membantu|Minta bantuan menyusun balok lalu tawarkan bantuan untuk giliran anak.|Balok besar",
 "Persiapan mandi|Ajak anak mengambil handuk dan baju di ruangan kering bersama Ibu.|Handuk dan baju");
 // 27 months. Keep IDs stable for saved favorites.
 stage("Tari hujan|Gerakkan jari seperti gerimis lalu ayunkan lengan seperti hujan deras.",
 "Jendela rumah|Susun balok membentuk kotak kosong di tengah lalu tunjuk lubangnya.|Balok besar",
 "Cerita dari suara|Tirukan suara hewan lalu tanyakan apa yang sedang dilakukan hewan itu.",
 "Pilih yang berbeda|Letakkan dua balok sewarna dan satu berbeda. Ajak mencari yang unik.|Balok besar",
 "Tolong dan terima kasih|Bergantian meminta buku dengan sopan sambil berpura-pura di perpustakaan.|Buku gambar",
 "Susun meja kecil|Minta anak menata sendok bayi dan cangkir kosong untuk satu orang.|Peralatan makan bayi");
 stage("Bola bolak balik|Tendang bola lunak pelan ke arah Ibu lalu tukar giliran.|Bola besar",
 "Kertas lipat|Lipat selembar kertas besar menjadi dua lalu ratakan dengan telapak.|Kertas",
 "Pesanan boneka|Biarkan boneka meminta benda dengan dua kata. Ajak anak menjawab.|Boneka",
 "Bentuk di rumah|Tunjuk lingkaran pada gambar lalu cari bentuk serupa di ruangan.|Buku gambar",
 "Perasaan boneka|Tunjukkan boneka menunggu teman. Tanyakan bagaimana perasaannya.|Boneka",
 "Pilih lengan|Saat memakai baju, beri anak waktu mencari lubang lengan sendiri.|Baju");
 stage("Jalan memutar|Ajak berjalan membuat lingkaran besar lalu kembali ke titik awal.",
 "Jejak telapak|Letakkan tangan anak di atas kertas dan gambarkan tepinya bersama.|Krayon dan kertas",
 "Kata lokasi|Sembunyikan bola di samping Ibu. Contohkan jawaban memakai kata di samping.|Bola besar",
 "Tebak gerak|Mulai gerakan menyikat gigi lalu minta anak meneruskan pantomimnya.",
 "Giliran bernyanyi|Nyanyikan satu baris lalu beri giliran anak memilih baris berikutnya.",
 "Rapikan gambar|Tunjukkan cara menyimpan kertas gambar di antara halaman buku besar.|Buku dan kertas");
 stage("Bangau kecil|Tawarkan kedua tangan sebagai pegangan dan coba angkat satu kaki sebentar.",
 "Mangkuk bertingkat|Susun mangkuk plastik dari lebar ke sempit lalu bongkar satu per satu.|Mangkuk plastik",
 "Cerita perjalanan|Sepulang bepergian, ajak anak menyebut kendaraan yang ia lihat.",
 "Tangga ukuran|Susun tiga wadah berjajar menurut ukurannya. Tukar posisi lalu coba lagi.|Wadah plastik",
 "Sepakat bermain|Tawarkan dua permainan dan buat kesepakatan mana yang dimulai dahulu.",
 "Siapkan ruang bermain|Ajak memilih sudut lantai kosong lalu bersama pindahkan mainan ke sana.|Mainan lembut");
 // 30 months. Keep IDs stable for saved favorites.
 stage("Ikuti jalur|Susun dua kotak sebagai penanda. Ajak berjalan zigzag di sela yang lebar.|Kardus",
 "Garis rel|Gambar dua garis panjang lalu tambahkan garis pendek melintang bersama.|Krayon dan kertas",
 "Tebak profesi|Peragakan orang memasak atau mengajar. Ajak anak menamai pekerjaan itu.",
 "Balok yang kurang|Buat dua baris sama panjang. Ambil satu balok dan cari cara menyamakannya.|Balok besar",
 "Maaf boneka|Peragakan tanpa sengaja menyenggol menara boneka lalu ajak memperbaikinya.|Boneka dan balok",
 "Pilih bekal pura-pura|Minta anak memilih gambar makanan untuk perjalanan khayalan.|Buku gambar");
 stage("Lompat di tempat|Jika sudah siap, contohkan lompatan kecil dua kaki di lantai rata. Boleh cukup menekuk lutut.",
 "Balok tegak|Coba letakkan balok mendatar lalu berdiri di sisi sempit. Bandingkan kestabilannya.|Balok besar",
 "Cerita tanpa suara|Tunjukkan satu gambar tanpa membaca teks dan dengarkan versi cerita anak.|Buku gambar",
 "Sebelum sesudah|Peragakan cuci tangan dan makan. Tanyakan kegiatan yang dilakukan lebih dulu.",
 "Pilihan saat marah|Peragakan meminta bantuan atau mengambil jeda saat mainan sulit disusun.",
 "Rak sandal|Berlatih meletakkan sandal menghadap arah yang sama agar siap dipakai.|Sandal");
 stage("Kirim paket|Bawa boneka dari satu ujung alas ke ujung lain dengan dua tangan.|Boneka",
 "Gulung kaus kaki|Ajak menyatukan dua kaus kaki lalu gulung perlahan dari ujung.|Kaus kaki",
 "Kalimat lucu|Ucapkan kalimat sengaja keliru seperti kucing mengeong di laut. Ajak membetulkan.",
 "Cari berdasarkan fungsi|Tanyakan benda untuk mengeringkan tangan dan ajak anak menunjukkannya.|Handuk",
 "Wajah bangga|Ajak anak menunjukkan ekspresi setelah berhasil melakukan hal baru.",
 "Lap selesai bermain|Ajak mengelap meja dengan lap bersih lalu bawa ke tempat cucian.|Lap");
 stage("Tari anggota tubuh|Sebut bahu atau kaki. Ajak anak menggerakkan bagian yang disebut.",
 "Pindah halaman|Cari gambar tertentu dengan membalik satu halaman setiap kali.|Buku gambar",
 "Lapor cuaca|Lihat langit dari tempat aman lalu pura-pura menyampaikan berita cuaca.",
 "Dua rumah|Pisahkan boneka dan balok ke dua kotak sesuai jenisnya.|Boneka, balok dan kardus",
 "Kerja berpasangan|Bangun menara dengan aturan satu balok per orang setiap giliran.|Balok besar",
 "Cerita sebelum tidur|Biarkan anak memilih buku dan menentukan siapa yang membuka halaman pertama.|Buku gambar");
 // 33 months. Keep IDs stable for saved favorites.
 stage("Bola sasaran warna|Susun dua kotak berbeda warna. Ajak anak menggelindingkan bola ke warna pilihannya.|Bola dan kardus",
 "Peta jalan|Gambar jalan berbelok dari rumah ke taman lalu telusuri dengan jari.|Krayon dan kertas",
 "Akhir cerita|Hentikan dongeng sebelum akhir. Minta anak memilih apa yang terjadi kemudian.",
 "Tebak urutan|Susun tiga balok berbeda warna. Ajak anak menyalin urutannya dengan balok lain.|Balok besar",
 "Bermain klinik|Boneka datang untuk diperiksa. Latih meminta izin sebelum menyentuhnya.|Boneka",
 "Urutan berpakaian|Tata kaus dan celana. Biarkan anak memilih urutan dan mencoba sambil duduk.|Baju");
 stage("Patung bergerak|Berpura-pura menjadi hewan lalu diam seperti patung saat lagu berhenti.",
 "Rumah balok|Buat dinding rendah bersama dan sisakan celah untuk pintu.|Balok besar",
 "Wawancara boneka|Anak menjadi pewawancara dan Ibu menjawab sebagai boneka. Tukar peran.|Boneka",
 "Jembatan kokoh|Coba letakkan boneka ringan di jembatan balok rendah. Ubah jarak penopangnya bersama.|Balok dan boneka",
 "Teman baru|Mainkan peran teman yang baru datang. Ajak anak menawarkan permainan.",
 "Daftar beres-beres|Sebut dua tugas kecil seperti menyimpan buku dan merapikan boneka. Periksa bersama.|Boneka dan buku");
 stage("Jalan tiga pos|Tentukan tiga tempat aman di ruangan. Pilih gerakan sederhana di tiap pos.",
 "Bentuk wajah|Gambar lingkaran lalu tawarkan anak menambah mata atau mulut.|Krayon dan kertas",
 "Dua petunjuk|Sebut dua ciri benda yang terlihat. Tunggu tebakan lalu beri giliran anak.",
 "Peta benda|Sebut lokasi mainan dengan dua petunjuk seperti dekat buku dan di lantai.|Buku dan mainan",
 "Saat kalah|Peragakan rasa kecewa ketika menara roboh. Ajak anak memilih istirahat atau mencoba lagi.|Balok besar",
 "Pilih jalan keluar|Bayangkan hujan saat hendak pergi. Ajak memilih perlengkapan yang dibutuhkan.");
 stage("Kupu kecil besar|Berjalan sambil mengepakkan lengan kecil lalu besar tanpa menyentuh benda di sekitar.",
 "Selimut lipat|Temukan keempat sudut handuk kecil lalu lipat dua kali bersama.|Handuk",
 "Buku buatanku|Gambar satu kejadian bersama dan tuliskan kalimat yang diucapkan anak.|Krayon dan kertas",
 "Hitung tamu|Siapkan tiga boneka dan berikan satu cangkir kosong untuk setiap tamu.|Boneka dan cangkir",
 "Beri pujian|Sebut satu tindakan baik yang anak lakukan. Ajak ia mengingat siapa yang pernah membantunya.",
 "Siapkan pojok baca|Ajak anak memilih buku, menata alas dan mengembalikan buku setelah selesai.|Buku gambar");
 return games;
})();
