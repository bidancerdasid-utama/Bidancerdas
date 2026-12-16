<?php
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' https: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
require dirname(__DIR__).'/common.php';
memberSession();
$c=settings();
$uid=(int)($_SESSION['id']??0);
$active=$uid && activeMember($uid) && query('SELECT version FROM members WHERE id=?',[$uid])->fetchColumn()===$_SESSION['version'];
$catalog=[];
if($active){
    foreach(libraryData() as $kind=>$entries)$catalog[$kind]=array_values($entries);
}

$name=esc($c['name']);
if($active){
foreach ($catalog['ebooks'] as &$book) {
    $book['full']=isset($book['pdf'])||!empty($book['previewContent'])||is_file(dirname(__DIR__).'/private-books/'.$book['id'].'.txt');
    unset($book['previewContent']);
} unset($book); }
?>
<?php function offer($c){ ?>
<div class="panel">
<h2 class="font-display text-xl font-bold">Akses satu tahun</h2>
<?php if($c['offer']): ?><p>Harga normal <s>Rp <?=number_format($c['normal'],0,',','.')?></s></p><?php endif;?>
<p class="text-tosca-700 font-bold text-2xl"><?=$c['offer']?'Pre-Sale ':''?>Rp <?=number_format($c[$c['offer']?'promo':'normal'],0,',','.')?> / tahun</p>
<p>Isi email aktif di Scalev. Setelah pembayaran, kirim nomor pesanan lewat <a class="underline" href="https://wa.me/<?=esc($c['wa'])?>">WhatsApp admin</a>. Admin memeriksa pembayaran dan memberikan akses. Masuk dengan email pembelian dan ganti sandi sementara.</p>
<?php if($c["scalev"]): ?><a class="cta" id="checkout" rel="noopener" href="<?=esc($c['scalev'])?>"><?=esc($c['cta'])?></a><?php else: ?><p>Checkout belum dibuka.</p><?php endif; ?>









</div><?php } ?>
<!DOCTYPE html>
<html lang="id" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?=$name?></title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<link rel="stylesheet" href="portal.css"><style>
[hidden]{display:none!important}summary{cursor:pointer;padding:12px 0}details{border-bottom:1px solid #e3eeee}dialog select{width:100%;padding:12px;border:1px solid #dae5ed;border-radius:12px;margin:12px 0}#checkout{max-width:100%;overflow-wrap:anywhere}#harga{scroll-margin-top:100px}
<?php $rgb=sscanf(preg_match("/^#[0-9a-f]{6}$/iD",$c["theme"])?$c["theme"]:"#0D9488","#%02x%02x%02x"); ?>
:root{--rgb:<?=implode(" ",$rgb)?>;--brand:<?=preg_match('/^#[0-9a-f]{6}$/iD',$c['theme'])?$c['theme']:'#0D9488'?>}
html{scroll-padding:90px 0}main{padding-bottom:105px!important}button,input{scroll-margin:85px 0}#dashboard-view main{min-width:0}
#tab-tools{padding-bottom:40px} #dashboard-view>div{min-width:0} #tab-tools input{min-width:0} #welcome-user-name{overflow-wrap:anywhere}
.cta{background:var(--brand);color:white;border-radius:14px;padding:.8rem 1rem;display:inline-block;font-weight:700;margin:.5rem .5rem .5rem 0}
.panel,dialog{background:white;padding:1.4rem;border-radius:24px;border:1px solid #dae5ed;overflow-wrap:anywhere}
dialog{margin:auto;width:min(92vw,550px);max-height:90dvh}dialog::backdrop{background:#0f172a99}
dialog input{display:block;padding:.8rem;border:1px solid #cbd5e1;border-radius:12px;width:100%}
#pct{display:inline;width:6rem}.panel img{width:100%;height:145px;object-fit:cover;border-radius:16px;margin-bottom:1rem}
#records p{padding:.8rem 0;border-bottom:1px solid #eee;font-size:.9rem}
</style>
    <style>
        .glass-card {
            background: rgba(255, 255, 255, 0.92);
            backdrop-filter: blur(10px);
        }
        @keyframes pulse-soft {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.04); }
        }
        .animate-pulse-soft {
            animation: pulse-soft 2.5s infinite ease-in-out;
        }
   </style>
</head>
<body class="bg-slate-50 text-slate-800 font-sans antialiased selection:bg-tosca-100 selection:text-tosca-900 overflow-x-hidden">


    <div id="landing-view" <?=$active?'hidden':''?> class="min-h-screen flex flex-col">


        <div class="bg-tosca-800 text-tosca-50 text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4">
            <div class="max-w-7xl mx-auto flex items-center justify-between gap-2">
                <div class="flex items-center gap-3 sm:gap-4 truncate">
<a href="https://wa.me/<?=esc($c['wa'])?>">WhatsApp</a><a href="https://t.me/<?=esc($c['telegram'])?>">Telegram</a>
                </div>
                <div class="flex items-center gap-3 sm:gap-4 font-semibold shrink-0">
                    <a href="https://instagram.com/<?=esc($c['ig'])?>" target="_blank" class="hover:text-white transition"><i class="fa-brands fa-instagram mr-1"></i><span class="hidden xs:inline">@<?=esc($c['ig'])?></span><span class="xs:hidden">IG</span></a>
                    <a href="https://tiktok.com/@<?=esc($c['tiktok'])?>" target="_blank" class="hover:text-white transition"><i class="fa-brands fa-tiktok mr-1"></i><span class="hidden xs:inline">@<?=esc($c['tiktok'])?></span><span class="xs:hidden">TikTok</span></a>
                </div>
            </div>
        </div>


        <header class="sticky top-0 z-40 glass-card border-b border-tosca-100 shadow-sm">
            <div class="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">

                <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-tosca-500 to-softblue-600 flex items-center justify-center text-white shadow-md shrink-0">
<?php if($c['logo']): ?><img class="w-full h-full object-contain" alt="" src="<?=esc($c['logo'])?>"><?php else: ?>                        <i class="fa-solid fa-hand-holding-heart text-base sm:text-xl"></i>
<?php endif; ?>
                    </div>
                    <div class="min-w-0">
                        <span class="font-display font-extrabold text-sm sm:text-lg text-slate-900 tracking-tight block leading-tight truncate"><?=$name?></span>
                        <span class="text-[10px] sm:text-xs font-medium text-tosca-600 block truncate">Edukasi Ibu & Anak</span>
                    </div>
                </div>


                <nav class="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
                    <a href="#kontraksi-preview" class="hover:text-tosca-600 transition">Timer Kontraksi</a>
                    <a href="#preview-edukasi" class="hover:text-tosca-600 transition">Fitur Aplikasi</a>
                    <a href="#harga" class="hover:text-tosca-600 transition">Harga Berlangganan</a>
                </nav>


                <div class="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                    <button onclick="openAuthModal('login')" class="px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold text-tosca-700 bg-tosca-50 hover:bg-tosca-100 border border-tosca-200 transition">
                        <i class="fa-solid fa-right-to-bracket sm:mr-1"></i> <span class="hidden sm:inline">Masuk</span><span class="sm:hidden">Masuk</span>
                    </button>
                    <button onclick="document.getElementById('harga').scrollIntoView()" class="px-3 py-2 sm:px-5 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold text-white bg-gradient-to-r from-tosca-600 to-softblue-600 hover:from-tosca-700 hover:to-softblue-700 shadow-md shadow-tosca-600/20 transition">
<span>Lihat Harga</span>
                    </button>
                    <button onclick="toggleMobileLandingMenu()" aria-label="Buka Menu Navigasi" class="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-tosca-50 text-slate-700 hover:text-tosca-700 flex items-center justify-center transition">
                        <i aria-hidden="true" id="mobile-menu-icon" class="fa-solid fa-bars text-sm"></i>
                    </button>
                </div>
            </div>


            <div id="mobile-landing-menu" class="hidden lg:hidden bg-white border-t border-tosca-100 px-4 py-3.5 shadow-lg">
                <nav class="flex flex-col space-y-1 text-sm font-semibold text-slate-700">
                    <a href="#kontraksi-preview" onclick="toggleMobileLandingMenu()" class="px-3 py-2.5 rounded-xl hover:bg-tosca-50 hover:text-tosca-700 flex items-center gap-2.5">
                        <i class="fa-solid fa-heart-pulse text-tosca-600 w-4 text-center"></i> Hitung Kontraksi
                    </a>
                    <a href="#preview-edukasi" onclick="toggleMobileLandingMenu()" class="px-3 py-2.5 rounded-xl hover:bg-tosca-50 hover:text-tosca-700 flex items-center gap-2.5">
                        <i class="fa-solid fa-book-medical text-tosca-600 w-4 text-center"></i> Fitur Aplikasi
                    </a>
                    <a href="#harga" onclick="toggleMobileLandingMenu()" class="px-3 py-2.5 rounded-xl hover:bg-tosca-50 hover:text-tosca-700 flex items-center gap-2.5">
                        <i class="fa-solid fa-gift text-tosca-600 w-4 text-center"></i> Harga
                    </a>
                </nav>
            </div>
        </header>


        <section class="relative overflow-hidden bg-gradient-to-b from-tosca-50/80 via-softblue-50/60 to-white pt-8 pb-16 sm:pt-14 sm:pb-24">
            <div class="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-tosca-200/30 blur-3xl pointer-events-none"></div>
            <div class="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-softblue-200/40 blur-3xl pointer-events-none"></div>

            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">


                    <div class="lg:col-span-6 space-y-6 text-center lg:text-left">
                        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-tosca-200 shadow-sm text-tosca-700 text-xs sm:text-sm font-semibold">
                            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
Artikel, e-book, dan alat bantu keluarga
                        </div>

                        <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-slate-900 leading-[1.18]">
<?=esc($c["headline"])?>
                        </h1>

                        <p class="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
<?=esc($c["intro"])?>
                        </p>


                        <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                            <button onclick="document.getElementById('harga').scrollIntoView()" class="w-full sm:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-tosca-600 to-softblue-600 hover:from-tosca-700 hover:to-softblue-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-tosca-600/25 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5">
                                <i class="fa-solid fa-gift text-lg"></i>
Lihat akses satu tahun
                            </button>
                        </div>


                        <div class="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs sm:text-sm text-slate-500 font-medium">
                            <div class="flex items-center gap-2">
                                <i class="fa-solid fa-circle-check text-tosca-600 text-base"></i>
                                <span>Artikel Edukasi</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <i class="fa-solid fa-circle-check text-tosca-600 text-base"></i>
                                <span>E-Book</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <i class="fa-solid fa-circle-check text-tosca-600 text-base"></i>
                                <span>Tools Ibu & Anak</span>
                            </div>
                        </div>
                    </div>


                    <div class="lg:col-span-6 relative">
                        <div class="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-tosca-100 aspect-[4/3]">
                            <img
src="<?=esc($c['hero'])?>"
alt="Pendampingan keluarga"
                                class="w-full h-full object-cover"
                            >
                            <div class="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent"></div>


                            <div class="absolute bottom-4 left-4 sm:bottom-5 sm:left-5 glass-card p-3.5 sm:p-4 rounded-2xl shadow-xl border border-tosca-100 flex items-center gap-3.5 max-w-xs sm:max-w-sm">
                                <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-tosca-600 text-white flex items-center justify-center shrink-0 text-xl">
                                    <i class="fa-solid fa-baby"></i>
                                </div>
                                <div>
                                    <span class="text-[10px] font-extrabold uppercase tracking-wider text-tosca-700 block">EDUKASI KELUARGA</span>
                                    <p class="font-display font-bold text-sm text-slate-900 leading-tight"><?=$name?></p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
        <section id="kontraksi-preview" class="py-14 sm:py-20 bg-gradient-to-b from-tosca-50/50 via-softblue-50/40 to-white border-b border-slate-200/70 relative overflow-hidden">
            <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">


                <div class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-tosca-200 shadow-sm text-xs font-semibold text-slate-700 mb-4">
                    <span class="flex items-center gap-1.5 text-tosca-700 font-bold">
                        <i class="fa-solid fa-heart-pulse text-tosca-600"></i> Timer Kontraksi
                    </span>
                    <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                        <i class="fa-solid fa-circle-check mr-1"></i>Tersimpan Otomatis
                    </span>
                </div>


                <h2 class="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">Hitung Kontraksi</h2>
                <p class="text-slate-600 text-sm sm:text-base mt-2 max-w-md mx-auto leading-relaxed">
Catat durasi dan jarak kontraksi di akun pribadi.
                </p>


                <div class="mt-8 bg-white/95 backdrop-blur rounded-3xl p-5 sm:p-7 border border-tosca-200/80 shadow-xl shadow-tosca-600/10 space-y-4">


                    <div class="grid grid-cols-3 divide-x divide-slate-200 bg-gradient-to-br from-tosca-50/70 to-softblue-50/70 rounded-2xl border border-tosca-100 py-4">
                        <div class="px-2">
                            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block">MULAI</span>
                            <span class="font-display font-extrabold text-lg sm:text-2xl text-slate-900 mt-1 block tracking-wider">- - : - -</span>
                        </div>
                        <div class="px-2">
                            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-tosca-700 block">DURASI</span>
                            <span class="font-display font-extrabold text-lg sm:text-2xl text-tosca-700 mt-1 block tabular-nums">00:00</span>
                        </div>
                        <div class="px-2">
                            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-softblue-700 block">INTERVAL</span>
                            <span class="font-display font-extrabold text-lg sm:text-2xl text-softblue-700 mt-1 block tabular-nums">00:00</span>
                        </div>
                    </div>


                    <div class="grid grid-cols-2 gap-3">
                        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block">JUMLAH HARI INI</span>
                            <span class="font-display font-extrabold text-lg sm:text-xl text-slate-900 mt-0.5 block">0x</span>
                        </div>
                        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block">RATA-RATA DURASI</span>
                            <span class="font-display font-extrabold text-lg sm:text-xl text-slate-900 mt-0.5 block tabular-nums">00:00</span>
                        </div>
                    </div>


                    <div class="pt-1">
                        <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-tosca-50 border border-tosca-200 text-xs font-semibold text-tosca-800">
                            <span class="w-2 h-2 rounded-full bg-tosca-500"></span> Siap mencatat kontraksi
                        </span>
                        <p class="text-[11px] text-slate-400 mt-2.5">
                            Interval adalah jarak dari kontraksi sebelumnya ke kontraksi berikutnya.
                        </p>
                    </div>
                </div>

                <div class="mt-7 flex flex-col items-center">
                    <button type="button" onclick="openAuthModal('login')" class="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-tosca-500 via-tosca-600 to-softblue-600 hover:from-tosca-600 hover:to-softblue-700 text-white font-display font-extrabold text-xl sm:text-2xl tracking-wider shadow-2xl shadow-tosca-600/35 ring-8 ring-tosca-100 transition transform hover:scale-105 active:scale-95 flex items-center justify-center">
Masuk
                    </button>
                    <p class="text-xs text-slate-500 mt-3 font-medium">
Contoh timer. Masuk untuk mencatat durasi dan jarak kontraksi.
                    </p>
                </div>

            </div>
        </section>


        <section id="preview-edukasi" class="py-14 sm:py-20 bg-white">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center max-w-3xl mx-auto mb-12">
                    <span class="text-xs font-bold uppercase tracking-widest text-tosca-600 bg-tosca-50 px-3 py-1 rounded-full">Eksklusif Member Terdaftar</span>
                    <h2 class="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-3">Isi Lengkap di Dalam Dashboard</h2>
<?=esc($c["benefits"])?>
                </div>

                <div class="grid md:grid-cols-3 gap-7">

                    <div class="rounded-3xl border border-slate-200 overflow-hidden bg-gradient-to-b from-white to-tosca-50/40 hover:shadow-xl transition flex flex-col justify-between">
                        <div>
                            <div class="h-44 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=700&q=80" alt="Kalkulator HPL dan Gizi Kehamilan" class="w-full h-full object-cover">
                                <div class="absolute top-3 left-3 w-10 h-10 rounded-xl bg-tosca-600 text-white flex items-center justify-center shadow">
                                    <i class="fa-solid fa-calendar-check"></i>
                                </div>
                            </div>
                            <div class="p-6 pb-2">
                                <h3 class="font-display font-bold text-lg text-slate-900">Kalkulator HPL, Diet & Imunisasi</h3>
                                <p class="text-sm text-slate-600 mt-2">Perkirakan tanggal persalinan, lihat estimasi energi, dan susun pengingat imunisasi dari tanggal lahir.</p>
                            </div>
                        </div>
                        <div class="px-6 pb-6 pt-3">
                            <button onclick="document.getElementById('harga').scrollIntoView()" class="text-xs font-bold text-tosca-600 hover:underline">Lihat paket →</button>
                        </div>
                    </div>


                    <div class="rounded-3xl border border-slate-200 overflow-hidden bg-gradient-to-b from-white to-softblue-50/40 hover:shadow-xl transition flex flex-col justify-between">
                        <div>
                            <div class="h-44 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1491013516836-7db643ee125a?auto=format&fit=crop&w=700&q=80" alt="Artikel Edukasi  Ibu dan Anak" class="w-full h-full object-cover">
                                <div class="absolute top-3 left-3 w-10 h-10 rounded-xl bg-softblue-600 text-white flex items-center justify-center shadow">
                                    <i class="fa-solid fa-book-medical"></i>
                                </div>
                            </div>
                            <div class="p-6 pb-2">
                                <h3 class="font-display font-bold text-lg text-slate-900">Artikel Edukasi </h3>
                                <p class="text-sm text-slate-600 mt-2">Membahas tuntas masalah Ibu Muda, Ibu Hamil, Pasca Kehamilan, Persiapan Persalinan, Masalah Anak, hingga Masalah Balita.</p>
                            </div>
                        </div>
                        <div class="px-6 pb-6 pt-3">
                            <button onclick="document.getElementById('harga').scrollIntoView()" class="text-xs font-bold text-softblue-600 hover:underline">Lihat paket →</button>
                        </div>
                    </div>


                    <div class="rounded-3xl border border-slate-200 overflow-hidden bg-gradient-to-b from-white to-tosca-50/40 hover:shadow-xl transition flex flex-col justify-between">
                        <div>
                            <div class="h-44 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=80" alt="Perpustakaan Digital" class="w-full h-full object-cover">
                                <div class="absolute top-3 left-3 w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow">
                                    <i class="fa-solid fa-file-pdf"></i>
                                </div>
                            </div>
                            <div class="p-6 pb-2">
                                <h3 class="font-display font-bold text-lg text-slate-900">Perpustakaan Digital</h3>
Baca ringkasan dan unduh buku yang sudah tersedia.
                            </div>
                        </div>
                        <div class="px-6 pb-6 pt-3">
                            <button onclick="document.getElementById('harga').scrollIntoView()" class="text-xs font-bold text-tosca-600 hover:underline">Lihat paket →</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>

<section class="max-w-2xl w-full mx-auto p-6 space-y-4">
<div class="panel"><small>CONTOH DASHBOARD</small><h2 class="font-bold text-xl">Halo, Rani!</h2><div class="grid grid-cols-2 gap-3 mt-2"><div class="bg-tosca-50 rounded-xl p-4">Catatan terakhir<br><b>Jadwal imunisasi</b></div><div class="bg-softblue-50 rounded-xl p-4">Lanjut membaca<br><b>Nutrisi ibu · 45%</b></div></div></div>
<div id="locked" class="panel" hidden>Akses belum aktif. Hubungi admin dengan nama akun lama sebelum membeli agar riwayat tetap terhubung. <button onclick="logoutUser()">Keluar</button></div>
<div id="harga"><?php offer($c); ?></div>
<div class="panel"><h2 class="font-bold">Pertanyaan umum</h2>
<details><summary>Bagaimana kalau akses belum diterima?</summary><p><?=esc($c['faq'])?></p></details>
<details><summary>Apa yang terjadi setelah satu tahun?</summary><p>Akses berhenti. Perpanjang dengan akun yang sama untuk melanjutkan riwayat.</p></details>
<details><summary>Apakah semua judul sudah bisa diunduh?</summary><p>Belum. Sebagian judul berupa ringkasan atau masih menunggu naskah. Tanyakan ketersediaan judul sebelum membeli.</p></details></div></section>
<footer class="p-6 text-center bg-tosca-800 text-white"><a href="https://wa.me/<?=esc($c['wa'])?>">WhatsApp</a> · <a href="https://t.me/<?=esc($c['telegram'])?>">Telegram</a></footer></div>
<?php if($active): ?>    <div id="dashboard-view" class="hidden min-h-screen bg-slate-50 flex flex-col lg:flex-row">


        <aside class="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">

            <div class="h-20 px-6 flex items-center gap-3 border-b border-slate-100">
                <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-tosca-500 to-softblue-600 flex items-center justify-center text-white shadow shrink-0">
<?php if($c['logo']): ?><img class="w-full h-full object-contain" alt="" src="<?=esc($c['logo'])?>"><?php else: ?>                    <i class="fa-solid fa-hand-holding-heart text-lg"></i>
<?php endif; ?>
                </div>
                <div class="overflow-hidden">
                    <span class="font-display font-extrabold text-sm text-slate-900 block truncate"><?=$name?></span>
                    <span class="text-[11px] font-semibold text-tosca-600">Portal Edukasi</span>
                </div>
            </div>


            <div class="p-4 mx-4 mt-4 rounded-2xl bg-gradient-to-br from-tosca-50 to-softblue-50 border border-tosca-100">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-tosca-600 text-white font-bold flex items-center justify-center text-sm shrink-0" id="sidebar-avatar">
                        B
                    </div>
                    <div class="overflow-hidden">
                        <p class="text-sm font-bold text-slate-900 truncate" id="sidebar-user-name">Bunda Tamu</p>
                        <p class="text-xs text-slate-500 truncate" id="sidebar-user-wa">Member</p>
                    </div>
                </div>
            </div>


            <nav class="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto" id="desktop-nav">
                <button onclick="switchTab('home')" data-tab="home" class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition bg-tosca-600 text-white shadow-sm">
                    <i class="fa-solid fa-house-medical w-5 text-center"></i> Beranda
                </button>
                <button onclick="switchTab('tools')" data-tab="tools" class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-tosca-50 hover:text-tosca-700 transition">
                    <i class="fa-solid fa-calculator w-5 text-center"></i> Tools Ibu & Anak
                </button>
                <button onclick="switchTab('articles')" data-tab="articles" class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-tosca-50 hover:text-tosca-700 transition">
                    <i class="fa-solid fa-newspaper w-5 text-center"></i> Artikel Edukasi
                </button>
                <button onclick="switchTab('ebooks')" data-tab="ebooks" class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-tosca-50 hover:text-tosca-700 transition">
                    <i class="fa-solid fa-book-open-reader w-5 text-center"></i> Perpustakaan Digital
                </button>
                <button onclick="switchTab('products')" data-tab="products" class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-tosca-50 hover:text-tosca-700 transition">
                    <i class="fa-solid fa-bag-shopping w-5 text-center"></i> Produk Rekomendasi
                </button>
<?php foreach(['records'=>'Riwayat Saya','favorites'=>'Favorit Saya','help'=>'Bantuan'] as $key=>$label): ?>
<button class="nav-item" data-tab="<?=$key?>" onclick="switchTab('<?=$key?>')"><?=$label?></button>
<?php endforeach; ?>                <button onclick="switchTab('profile')" data-tab="profile" class="nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-tosca-50 hover:text-tosca-700 transition">
                    <i class="fa-solid fa-user w-5 text-center"></i> Profil & Langganan
                </button>
            </nav>


            <div class="p-4 border-t border-slate-100 space-y-3">
                <div class="flex items-center justify-center gap-2 text-xs">
                    <a href="https://instagram.com/<?=esc($c['ig'])?>" target="_blank" class="flex-1 py-2 rounded-lg bg-pink-50 text-pink-700 hover:bg-pink-100 font-semibold text-center transition">
                        <i class="fa-brands fa-instagram mr-1"></i>@<?=esc($c['ig'])?>
                    </a>
                    <a href="https://tiktok.com/@<?=esc($c['tiktok'])?>" target="_blank" class="flex-1 py-2 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 font-semibold text-center transition">
                        <i class="fa-brands fa-tiktok mr-1"></i>@<?=esc($c['tiktok'])?>
                    </a>
                </div>
                <button onclick="logoutUser()" class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition">
                    <i class="fa-solid fa-right-from-bracket"></i> Keluar / Ganti Akun
                </button>
            </div>
        </aside>


        <div class="flex-1 lg:pl-72 flex flex-col min-h-screen pb-20 lg:pb-0">


            <header class="sticky top-0 z-20 h-16 sm:h-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 sm:px-8 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div class="lg:hidden w-9 h-9 rounded-xl bg-tosca-600 text-white flex items-center justify-center shrink-0">
<?php if($c['logo']): ?><img class="w-full h-full object-contain" alt="" src="<?=esc($c['logo'])?>"><?php else: ?>                        <i class="fa-solid fa-hand-holding-heart text-sm"></i>
<?php endif; ?>
                    </div>
                    <div class="min-w-0">
                        <h2 id="page-title" class="font-display font-bold text-sm sm:text-xl text-slate-900 truncate">Beranda Dashboard</h2>
                        <p class="text-[11px] text-slate-500 truncate"><?=$name?></p>
                    </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                    <button onclick="logoutUser()" class="lg:hidden p-2 text-xs rounded-xl bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center shrink-0" title="Keluar">
                        <i class="fa-solid fa-right-from-bracket text-xs"></i>Keluar
                    </button>
                </div>
            </header>


            <main class="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8">


                <section id="tab-home" class="dashboard-tab space-y-6">

                    <div class="rounded-3xl bg-gradient-to-r from-tosca-600 via-tosca-500 to-softblue-600 p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
                        <div class="grid lg:grid-cols-12 gap-6 items-center relative z-10">
                            <div class="lg:col-span-8">
                                <span class="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur text-xs font-semibold mb-3">
<?=$name?>
                                </span>
                                <h1 class="font-display font-extrabold text-2xl sm:text-3xl">
                                    Halo, <span id="welcome-user-name">Bunda</span>!
                                </h1>
                                <p class="text-tosca-50 text-sm sm:text-base mt-2 leading-relaxed">
Cek HPL, catat kontraksi, atau lanjutkan bacaan terakhir.
                                </p>
                                <div class="mt-5 flex flex-wrap gap-3">
                                    <button onclick="switchTab('tools')" class="px-4 py-2.5 rounded-xl bg-white text-tosca-700 font-bold text-xs sm:text-sm hover:bg-tosca-50 transition shadow-sm">
                                        <i class="fa-solid fa-calculator mr-1.5"></i> Buka Tools Ibu & Anak
                                    </button>
                                    <button onclick="switchTab('ebooks')" class="px-4 py-2.5 rounded-xl bg-tosca-800/40 hover:bg-tosca-800/60 text-white border border-white/30 font-bold text-xs sm:text-sm transition">
                                        <i class="fa-solid fa-gift mr-1.5"></i> Buka Perpustakaan
                                    </button>
                                </div>
                            </div>
                            <div class="lg:col-span-4 hidden sm:block">
                                <div class="rounded-2xl overflow-hidden border-2 border-white/40 shadow-xl aspect-[4/3]">
                                    <img src="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80" alt="Ibu dan Buah Hati" class="w-full h-full object-cover">
                                </div>
                            </div>
                        </div>
                        <i class="fa-solid fa-heart-pulse absolute -right-6 -bottom-6 text-[160px] text-white/10 pointer-events-none"></i>
                    </div>


                    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div onclick="switchTab('tools')" class="cursor-pointer bg-white rounded-2xl border border-slate-200/80 hover:border-tosca-400 hover:shadow-md transition overflow-hidden group">
                            <div class="h-24 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=400&q=80" alt="Kalkulator HPL" class="w-full h-full object-cover group-hover:scale-105 transition">
                                <div class="absolute inset-0 bg-tosca-900/20"></div>
                                <div class="absolute bottom-2 left-3 w-8 h-8 rounded-lg bg-tosca-600 text-white flex items-center justify-center text-sm shadow">
                                    <i class="fa-solid fa-baby-carriage"></i>
                                </div>
                            </div>
                            <div class="p-4">
                                <h3 class="font-bold text-slate-900 text-sm sm:text-base">Tools Ibu & Anak</h3>
                                <p class="text-xs text-slate-500 mt-0.5">HPL, gizi, kontraksi & imunisasi</p>
                            </div>
                        </div>

                        <div onclick="switchTab('articles')" class="cursor-pointer bg-white rounded-2xl border border-slate-200/80 hover:border-softblue-400 hover:shadow-md transition overflow-hidden group">
                            <div class="h-24 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1491013516836-7db643ee125a?auto=format&fit=crop&w=400&q=80" alt="Artikel Edukasi" class="w-full h-full object-cover group-hover:scale-105 transition">
                                <div class="absolute inset-0 bg-softblue-900/20"></div>
                                <div class="absolute bottom-2 left-3 w-8 h-8 rounded-lg bg-softblue-600 text-white flex items-center justify-center text-sm shadow">
                                    <i class="fa-solid fa-book-medical"></i>
                                </div>
                            </div>
                            <div class="p-4">
                                <h3 class="font-bold text-slate-900 text-sm sm:text-base">Artikel Edukasi</h3>
                                <p class="text-xs text-slate-500 mt-0.5">Panduan lengkap ibu & anak</p>
                            </div>
                        </div>

                        <div onclick="switchTab('ebooks')" class="cursor-pointer bg-white rounded-2xl border border-slate-200/80 hover:border-amber-400 hover:shadow-md transition overflow-hidden group">
                            <div class="h-24 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80" alt="E-Book Bidan" class="w-full h-full object-cover group-hover:scale-105 transition">
                                <div class="absolute inset-0 bg-amber-900/20"></div>
                                <div class="absolute bottom-2 left-3 w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center text-sm shadow">
                                    <i class="fa-solid fa-file-pdf"></i>
                                </div>
                            </div>
                            <div class="p-4">
                                <h3 class="font-bold text-slate-900 text-sm sm:text-base">E-Book Bidan</h3>
                                <p class="text-xs text-slate-500 mt-0.5">Koleksi bacaan</p>
                            </div>
                        </div>

                        <div onclick="switchTab('products')" class="cursor-pointer bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-md transition overflow-hidden group">
                            <div class="h-24 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=400&q=80" alt="Produk Rekomendasi" class="w-full h-full object-cover group-hover:scale-105 transition">
                                <div class="absolute inset-0 bg-emerald-900/20"></div>
                                <div class="absolute bottom-2 left-3 w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-sm shadow">
                                    <i class="fa-solid fa-bag-shopping"></i>
                                </div>
                            </div>
                            <div class="p-4">
                                <h3 class="font-bold text-slate-900 text-sm sm:text-base">Produk Rekomendasi</h3>
                                <p class="text-xs text-slate-500 mt-0.5">Pilihan untuk ibu & anak</p>
                            </div>
                        </div>
                    </div>


                    <div class="grid lg:grid-cols-3 gap-6">
                        <div class="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80">
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">Pilihan untuk Anda</h3>
                                <button onclick="switchTab('articles')" class="text-xs font-bold text-tosca-600 hover:underline">Lihat Artikel Edukasi  →</button>
                            </div>
                            <div id="home-featured-articles" class="space-y-3">

                            </div>
                        </div>

<div class="panel"><h3 class="font-bold">Catatan terakhir</h3><p id="latest"></p><button class="cta" onclick="switchTab('profile')">Riwayat &amp; Langganan</button></div>                    </div>
                </div>
            </section>


            <section id="tab-tools" class="dashboard-tab hidden space-y-6">
                <div>
                    <h2 class="font-display font-extrabold text-xl sm:text-2xl text-slate-900">Tools Kesehatan Ibu & Buah Hati</h2>
                    <p class="text-xs sm:text-sm text-slate-500">Alat bantu interaktif praktis untuk memantau kehamilan, kontraksi menjelang persalinan, gizi harian, hingga tumbuh kembang & imunisasi.</p>
                </div>


                <div class="grid lg:grid-cols-2 gap-6">

                    <div <?=($c['tool_hpl']??1)?'':'hidden'?> class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                        <div class="flex items-center gap-3">
                            <div class="w-11 h-11 rounded-2xl bg-tosca-100 text-tosca-600 flex items-center justify-center text-xl">
                                <i class="fa-solid fa-calendar-days"></i>
                            </div>
                            <div>
                                <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">Kalkulator HPL (Hari Perkiraan Lahir)</h3>
                                <p class="text-xs text-slate-500">Berdasarkan Hari Pertama Haid Terakhir (HPHT)</p>
                            </div>
                        </div>

                        <div class="pt-2">
                            <label class="block text-xs font-bold text-slate-700 mb-1.5">Pilih Tanggal HPHT Bunda:</label>
                            <div class="flex flex-col sm:flex-row gap-3">
                                <input type="date" id="hpht-input" class="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-tosca-500 outline-none">
                                <button onclick="calculateHPL()" class="px-5 py-3 rounded-xl bg-tosca-600 hover:bg-tosca-700 text-white font-bold text-xs sm:text-sm transition shrink-0">
                                    Hitung HPL
                                </button>
                            </div>
                        </div>

                        <div id="hpl-result" class="hidden p-4 rounded-2xl bg-gradient-to-br from-tosca-50 to-softblue-50 border border-tosca-200 space-y-2.5">
                            <div class="flex justify-between items-center border-b border-tosca-200/70 pb-2">
                                <span class="text-xs font-semibold text-slate-600">Hari Perkiraan Lahir (HPL):</span>
                                <span id="res-hpl-date" class="font-display font-extrabold text-base text-tosca-700">-</span>
                            </div>
                            <div class="flex justify-between items-center text-xs">
                                <span class="text-slate-600">Usia Kehamilan Saat Ini:</span>
                                <span id="res-gestational-age" class="font-bold text-slate-900">-</span>
                            </div>
                            <div class="flex justify-between items-center text-xs">
                                <span class="text-slate-600">Fase Trimester:</span>
                                <span id="res-trimester" class="font-bold text-softblue-700">-</span>
                            </div>
                            <p id="res-fetus-info" class="text-xs text-slate-600 bg-white/80 p-3 rounded-xl border border-white mt-2 leading-relaxed"></p>
                        </div>
                    </div>


                    <div <?=($c['tool_gizi']??1)?'':'hidden'?> class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                        <div class="flex items-center gap-3">
                            <div class="w-11 h-11 rounded-2xl bg-softblue-100 text-softblue-600 flex items-center justify-center text-xl">
                                <i class="fa-solid fa-apple-whole"></i>
                            </div>
                            <div>
                                <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">Kalkulator Gizi & Diet Sehat Ibu</h3>
                                <p class="text-xs text-slate-500">Hitung kebutuhan kalori harian Ibu Hamil & Menyusui</p>
                            </div>
                        </div>

                        <div class="grid grid-cols-2 gap-3 pt-1">
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">Berat sebelum hamil (kg)</label>
                                <input type="number" id="diet-weight" placeholder="Contoh: 58" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-softblue-500 outline-none">
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">Tinggi Badan (cm)</label>
                                <input type="number" id="diet-height" placeholder="Contoh: 158" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-softblue-500 outline-none">
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Kondisi Bunda Saat Ini:</label>
                            <select id="diet-condition" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-softblue-500 outline-none bg-white">
                                <option value="tm1">Hamil Trimester 1 (+180 kkal)</option>
                                <option value="tm23">Hamil Trimester 2 & 3 (+300 kkal)</option>
                                <option value="busui">Ibu Menyusui Eksklusif (+330 kkal)</option>
                                <option value="promil">Program Hamil / Pasca Nifas Normal</option>
                            </select>
                        </div>

                        <button onclick="calculateDiet()" class="w-full py-3 rounded-xl bg-softblue-600 hover:bg-softblue-700 text-white font-bold text-xs sm:text-sm transition">
                            Lihat estimasi
                        </button>

                        <div id="diet-result" class="hidden p-4 rounded-2xl bg-softblue-50 border border-softblue-200 space-y-2 text-xs">
                            <div class="flex justify-between">
                                <span class="text-slate-600">Indeks Massa Tubuh (IMT):</span>
                                <span id="res-bmi" class="font-bold text-slate-900">-</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-slate-600">Estimasi kasar energi harian:</span>
                                <span id="res-calories" class="font-extrabold text-softblue-700 text-sm">-</span>
                            </div>
                            <p id="res-diet-tips" class="text-slate-700 bg-white p-3 rounded-xl mt-2 leading-relaxed"></p>
                        </div>
                    </div>
                </div>


                <div class="grid lg:grid-cols-2 gap-6">

                    <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-3">
                                <div class="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-xl shrink-0">
                                    <i class="fa-solid fa-baby"></i>
                                </div>
                                <div>
                                    <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">Tolak Ukur Perkembangan Janin & Bayi</h3>
                                    <p class="text-xs text-slate-500">Panduan estimasi mingguan & tahapan milestone</p>
                                </div>
                            </div>
                        </div>


                        <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                            <button onclick="switchGrowthMode('fetus')" id="growth-tab-fetus" class="py-2 rounded-lg text-xs font-bold bg-white text-tosca-700 shadow-sm transition">
                                Perkembangan Janin (4–40 Mgg)
                            </button>
                            <button onclick="switchGrowthMode('baby')" id="growth-tab-baby" class="py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition">
                                Milestone Bayi (0–24 Bln)
                            </button>
                        </div>


                        <div id="growth-fetus-control" class="space-y-2">
                            <div class="flex justify-between items-center text-xs">
                                <label class="font-bold text-slate-700">Geser Usia Kehamilan:</label>
                                <span id="fetus-week-label" class="px-2.5 py-0.5 rounded-full bg-tosca-100 text-tosca-800 font-extrabold">24 Minggu</span>
                            </div>
                            <input type="range" id="fetus-week-slider" min="4" max="40" step="4" value="24" oninput="updateFetusGrowth(this.value)" class="w-full accent-tosca-600 cursor-pointer">
                            <div class="flex justify-between text-[10px] text-slate-400 font-medium">
                                <span>4 Mgg</span><span>12 Mgg</span><span>20 Mgg</span><span>28 Mgg</span><span>36 Mgg</span><span>40 Mgg</span>
                            </div>
                        </div>


                        <div id="growth-baby-control" class="hidden space-y-2">
                            <label class="block text-xs font-bold text-slate-700">Pilih Rentang Usia Si Kecil:</label>
                            <select id="baby-age-select" onchange="updateBabyGrowth(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white outline-none focus:border-tosca-500">
                                <option value="0-3">Usia 0 – 3 Bulan (Newborn)</option>
                                <option value="4-6">Usia 4 – 6 Bulan</option>
                                <option value="7-9">Usia 7 – 9 Bulan</option>
                                <option value="10-12">Usia 10 – 12 Bulan</option>
                                <option value="13-18">Usia 13 – 18 Bulan</option>
                                <option value="19-24">Usia 19 – 24 Bulan</option>
                            </select>
                        </div>


                        <div id="growth-display-card" class="p-4 rounded-2xl bg-gradient-to-br from-amber-50/80 via-tosca-50/50 to-white border border-amber-200/80 space-y-3">

                        </div>


                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
                            <i class="fa-solid fa-circle-info text-tosca-600 mt-0.5 shrink-0"></i>
<span>Perkembangan tiap anak berbeda. Diskusikan hasil dengan tenaga kesehatan.</span>
                        </div>
                    </div>


                    <div <?=($c['tool_kontraksi']??1)?'':'hidden'?> class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
                        <div class="space-y-4">
                            <div class="flex items-center justify-between gap-3">
                                <div class="flex items-center gap-3">
                                    <div class="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center text-xl shrink-0">
                                        <i class="fa-solid fa-stopwatch"></i>
                                    </div>
                                    <div>
                                        <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">Kontraksi Timer Persalinan</h3>
                                        <p class="text-xs text-slate-500">Hitung durasi & jarak gelombang kontraksi menuju lahiran</p>
                                    </div>
                                </div>
                                <button onclick="resetContractionHistory()" class="text-[11px] font-bold text-slate-400 hover:text-rose-600 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition" title="Hapus Riwayat">
                                    Reset
                                </button>
                            </div>


                            <div class="p-5 rounded-2xl bg-gradient-to-br from-rose-50 via-white to-tosca-50 border border-rose-200/80 text-center space-y-3">
                                <span id="contraction-status-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/80 text-slate-700 text-[11px] font-bold">
                                    <span class="w-2 h-2 rounded-full bg-slate-500"></span> Siap Menghitung Kontraksi
                                </span>
                                <div id="contraction-timer-display" class="font-display font-extrabold text-4xl sm:text-5xl text-slate-900 tracking-wider tabular-nums">
                                    00:00
                                </div>
                                <button id="contraction-toggle-btn" onclick="toggleContractionTimer()" class="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-rose-500/25 transition flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-play"></i> Mulai Kontraksi Sekarang
                                </button>
                            </div>


                            <div class="grid grid-cols-2 gap-3 text-center">
                                <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                                    <span class="text-[11px] text-slate-500 block">Rata-rata Durasi</span>
                                    <strong id="avg-contraction-duration" class="font-display font-extrabold text-base text-slate-900">-</strong>
                                </div>
                                <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                                    <span class="text-[11px] text-slate-500 block">Jarak Antar Kontraksi</span>
                                    <strong id="avg-contraction-interval" class="font-display font-extrabold text-base text-tosca-700">-</strong>
                                </div>
                            </div>

<p>Timer hanya mencatat waktu. Bila ada keluhan, segera hubungi tenaga kesehatan tanpa menunggu hasil timer.</p>

                            <div>
                                <div class="flex items-center justify-between mb-1.5">
                                    <span class="text-xs font-bold text-slate-700">Riwayat Catatan Kontraksi:</span>
                                    <span id="contraction-count-badge" class="text-[11px] text-slate-400">0 catatan</span>
                                </div>
                                <div id="contraction-history-list" class="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                                    <p class="text-xs text-slate-400 italic text-center py-3 bg-slate-50 rounded-xl">Tekan tombol "Mulai Kontraksi" saat perut terasa kencang/mulas.</p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>


                <div <?=($c['tool_imunisasi']??1)?'':'hidden'?> class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div class="flex items-center gap-3">
                            <div class="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl">
                                <i class="fa-solid fa-syringe"></i>
                            </div>
                            <div>
                                <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">Generator Jadwal Imunisasi Dasar Anak</h3>
<p>Perkiraan berdasarkan tanggal lahir. <a class="underline" href="https://jdih.kemkes.go.id/storage/documents/pdfs/2026kepmenkes1450.pdf">KMK 1450/2026</a>. Cocokkan dengan Buku KIA dan petugas imunisasi.</p>
                            </div>
                        </div>
                        <div class="flex gap-2">
                            <input type="date" id="baby-dob" class="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-emerald-500">
                            <button onclick="generateImmunization()" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition shrink-0">
                                Buat Jadwal
                            </button>
                        </div>
                    </div>

                    <div id="immunization-result" class="hidden grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">

                    </div>
                </div>
            </section>


            <section id="tab-articles" class="dashboard-tab hidden space-y-6">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 class="font-display font-extrabold text-xl sm:text-2xl text-slate-900">Artikel Edukasi </h2>
<p>Bahan bacaan umum. Konsultasikan kondisi pribadi dengan tenaga kesehatan.</p>
                        </div>
                        <div class="relative w-full md:w-72">
                            <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                                <i class="fa-solid fa-magnifying-glass text-xs"></i>
                            </span>
                            <input type="text" id="article-search" oninput="filterArticles()" placeholder="Cari topik atau keluhan..." class="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:border-tosca-500 outline-none bg-white">
                        </div>
                    </div>


                    <div class="flex items-center gap-2 overflow-x-auto pb-2">
                        <button onclick="setArticleCategory('Semua')" class="cat-btn px-4 py-2 rounded-full text-xs font-bold bg-tosca-600 text-white shrink-0">Semua Topik</button>
                        <button onclick="setArticleCategory('Ibu Muda')" class="cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0">Ibu Muda</button>
                        <button onclick="setArticleCategory('Ibu Hamil')" class="cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0">Ibu Hamil</button>
                        <button onclick="setArticleCategory('Pasca Kehamilan')" class="cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0">Pasca Kehamilan / Nifas</button>
                        <button onclick="setArticleCategory('Persiapan Persalinan')" class="cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0">Persiapan Persalinan</button>
                        <button onclick="setArticleCategory('Masalah Anak')" class="cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0">Masalah Anak</button>
                        <button onclick="setArticleCategory('Masalah Balita')" class="cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0">Masalah Balita</button>
                    </div>

                    <div id="articles-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    </div>
                </section>


                <section id="tab-ebooks" class="dashboard-tab hidden space-y-6">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">PUSTAKA DIGITAL KELUARGA</span>
                            <h2 class="font-display font-extrabold text-xl sm:text-2xl text-slate-900 mt-2">Perpustakaan Digital</h2>
<p>Pilih judul untuk membaca atau melanjutkan progres.</p>
                        </div>


                        <div class="flex items-center gap-2">
                            <button onclick="setEbookFilter('all')" class="eb-filter-btn px-4 py-2 rounded-xl text-xs font-bold bg-tosca-600 text-white">Semua E-Book</button>
                            <button onclick="setEbookFilter('free')" class="eb-filter-btn px-4 py-2 rounded-xl text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50">Ringkasan</button>
                            <button onclick="setEbookFilter('paid')" class="eb-filter-btn px-4 py-2 rounded-xl text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50">Premium</button>
                        </div>
                    </div>

                    <div id="ebooks-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    </div>
                </section>


                <section id="tab-products" class="dashboard-tab hidden space-y-6">
                    <div class="bg-gradient-to-r from-softblue-50 to-tosca-50 p-6 rounded-3xl border border-tosca-100">
                        <span class="px-3 py-1 rounded-full bg-tosca-600 text-white text-xs font-bold">KURASI KELUARGA</span>
                        <h2 class="font-display font-extrabold text-xl sm:text-2xl text-slate-900 mt-2">Produk Rekomendasi Pilihan Bidan</h2>
<p>Tanyakan harga dan ketersediaan melalui WhatsApp.</p>
                    </div>

                    <div id="products-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    </div>
                </section>

<section id="tab-favorites" class="dashboard-tab hidden"><div id="saved-items" class="grid sm:grid-cols-2 gap-3"></div></section>
<section id="tab-help" class="dashboard-tab hidden panel"><p><?=esc($c['faq'])?></p><a class="cta" href="https://wa.me/<?=esc($c['wa'])?>">Hubungi admin</a></section>
<section id="tab-profile" class="dashboard-tab hidden space-y-6">
<div class="panel"><h2 class="font-bold" id="account"></h2><button onclick="changeDialog()" class="cta">Ganti sandi</button>
<a href="https://t.me/<?=esc($c['telegram'])?>">Telegram</a> · <a href="https://wa.me/<?=esc($c['wa'])?>">WhatsApp</a></div>
<div class="panel"><button class="cta" onclick="editProfile()">Lengkapi profil</button>
<button class="cta" onclick="switchTab('records')">Riwayat Saya</button><button class="cta" onclick="switchTab('favorites')">Favorit Saya</button><button class="cta" onclick="switchTab('help')">Bantuan</button></div>
<button class="cta" onclick="el('renew').append(el('harga'));el('renew').showModal()">Perpanjang langganan</button></section>
<section id="tab-records" class="dashboard-tab hidden panel"><h2 class="font-bold">Riwayat pribadi</h2><div id="records"></div></section>
            </main>
        </div>


        <nav class="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 z-30 grid grid-cols-6 items-center h-16 px-0.5 shadow-lg">
            <button onclick="switchTab('home')" data-tab="home" class="mobile-nav-item flex flex-col items-center justify-center w-full h-full text-tosca-600 active:scale-95 transition">
                <i class="fa-solid fa-house-medical text-sm"></i>
                <span class="text-[10px] font-bold mt-1">Beranda</span>
            </button>
            <button onclick="switchTab('tools')" data-tab="tools" class="mobile-nav-item flex flex-col items-center justify-center w-full h-full text-slate-500 active:scale-95 transition">
                <i class="fa-solid fa-calculator text-sm"></i>
                <span class="text-[10px] font-semibold mt-1">Tools</span>
            </button>
            <button onclick="switchTab('articles')" data-tab="articles" class="mobile-nav-item flex flex-col items-center justify-center w-full h-full text-slate-500 active:scale-95 transition">
                <i class="fa-solid fa-newspaper text-sm"></i>
                <span class="text-[10px] font-semibold mt-1">Artikel</span>
            </button>
            <button onclick="switchTab('ebooks')" data-tab="ebooks" class="mobile-nav-item flex flex-col items-center justify-center w-full h-full text-slate-500 active:scale-95 transition">
                <i class="fa-solid fa-book-open text-sm"></i>
                <span class="text-[10px] font-semibold mt-1">E-Book</span>
            </button>
            <button onclick="switchTab('products')" data-tab="products" class="mobile-nav-item flex flex-col items-center justify-center w-full h-full text-slate-500 active:scale-95 transition">
                <i class="fa-solid fa-bag-shopping text-sm"></i>
                <span class="text-[10px] font-semibold mt-1">Produk</span>
            </button>
            <button onclick="switchTab('profile')" data-tab="profile" class="mobile-nav-item flex flex-col items-center justify-center w-full h-full text-slate-500 active:scale-95 transition">
                <i class="fa-solid fa-stethoscope text-sm"></i>
                <span class="text-[10px] font-semibold mt-1">Profil</span>
            </button>
        </nav>
    </div><dialog id="renew"><button onclick="this.closest('dialog').close()">Tutup</button></dialog><dialog id="personal"><form id="personalForm"><h2 class="font-bold text-lg">Sesuaikan beranda</h2>
<label>Nama panggilan<input name="name" maxlength="80"></label><label>Pilih topik prioritas<select name="audience"><option value="">Semua</option><?php foreach(AUDIENCES as $v):?><option><?=$v?></option><?php endforeach;?></select></label>
<p>Opsional. Pilihan ini disimpan di profil agar bacaan yang relevan muncul lebih dulu.</p><button class="cta">Simpan</button><button type="button" onclick="el('personal').close()">Nanti</button></form></dialog><?php endif;?>
<dialog id="auth"><form id="entry" class="space-y-4">
<h2 id="mode" class="font-bold text-xl"></h2><p id="hint"></p>
<input name="login" required autocomplete="username" placeholder="Email atau nama pengguna">
<input name="password" type="password" required autocomplete="current-password" placeholder="Kata sandi">
<button class="cta">Lanjut</button><button type="button" onclick="this.closest('dialog').close()">Tutup</button></form></dialog>
<dialog id="change"><form id="replace" class="space-y-4">
<h2 class="font-bold">Ganti sandi</h2><p>Masukkan sandi lama atau sementara, lalu buat sandi baru minimal 12 karakter.</p>
<input name="old" type="password" required autocomplete="current-password" placeholder="Sandi lama">
<input name="password" type="password" minlength="12" required autocomplete="new-password" placeholder="Sandi baru">
<button class="cta">Simpan</button><button id="cancel" type="button">Batal</button></form></dialog>
<dialog id="reader"><button style="float:right" onclick="this.closest('dialog').close()">Tutup</button><h2 id="title" class="font-bold text-lg"></h2>
<div id="bodyText" style="white-space:pre-wrap;max-height:54vh;overflow:auto;margin:1rem 0"></div><div id="bookmark"><label>Progres baca <input type="number" min="0" max="100" id="pct"> %</label><button class="cta" id="mark">Simpan progres</button></div></dialog>
<script id="catalog" type="application/json"><?=json_encode($catalog,JSON_HEX_TAG)?></script>
<script defer src="tools.js?v=2"></script><script defer src="portal.js?v=2"></script></body></html>
