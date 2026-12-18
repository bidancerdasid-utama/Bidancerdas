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
<?php if($c['offer']&&$c['normal']>$c['promo']): ?><p>Harga normal <s>Rp <?=number_format($c['normal'],0,',','.')?></s></p><?php endif;?>
<p class="text-tosca-700 font-bold text-2xl"><?=$c['offer']&&$c['normal']>$c['promo']?'Pre-Sale ':''?>Rp <?=number_format($c[$c['offer']?'promo':'normal'],0,',','.')?> / tahun</p>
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
<?php if($active&&($c['tool_nifas']??1)): ?><link rel="stylesheet" href="nifas.css?v=307"><?php endif;?>
<link rel="stylesheet" href="portal.css"><link rel="stylesheet" href="day.css?v=342">
<?php if($active&&(($c['tool_promil']??1)||($c['tool_pregnancy']??1))): ?><link rel="stylesheet" href="promil.css?v=300"><?php if($c["tool_pregnancy"]??1): ?><link rel="stylesheet" href="pregnancy.css?v=296"><?php endif;?><?php endif;?><style>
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
<?php if($active): ?><link rel="stylesheet" href="children.css?v=342"><?php endif;?>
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
<span>Daftar Sekarang</span>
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
Buka Akses 1 Tahun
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
<?php if($c['tool_promil']??1): ?><button onclick="goPromil()" data-tab="promil" class="nav-item"><i class="fa-solid fa-seedling"></i>Ruang Promil</button><?php endif;?>
<?php if($c['tool_pregnancy']??1): ?><button onclick="openPregnancy()" data-tab="pregnancy" class="nav-item"><i class="fa-solid fa-heart-pulse"></i>Ruang Kehamilan</button><?php endif;?>
<?php if($c['tool_nifas']??1): ?><button onclick="nifas.open()" data-tab="nifas" class="nav-item"><i class="fa-solid fa-heart"></i>Ruang Nifas &amp; Menyusui</button><?php endif;?>
<button class="nav-item" data-tab="children" onclick="kids.open()">Ruang Si Kecil</button>
<button class="nav-item" data-tab="play" onclick="kids.open('play')">Stimulasi Anak</button>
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
<button class="nav-item" data-tab="agenda" onclick="showAgenda()"><i class="fa-solid fa-calendar-days"></i>Agenda saya</button>
<?php foreach(['records' =>'Riwayat Saya','favorites'=>'Favorit Saya','help'=>'Bantuan'] as $key=>$label): ?>
<button class="nav-item" data-tab="<?=$key?>" onclick="switchTab('<?=$key?>')"><i class="fa-solid fa-<?= ['records'=>'clock-rotate-left','favorites'=>'heart','help'=>'circle-question'][$key] ?>"></i><?=$label?></button>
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
                    <button id="open-menu" onclick="switchTab('home')" aria-label="Ke Beranda">
                      <svg width="33" height="33" viewBox="0 0 32 32" fill="#049989" aria-hidden="true"><path d="M16 15C-1 4 13-2 16 5 20-2 33 4 16 15M1 29v-9l8-4h10q4 3 0 5h-7v2h8l8-6q5 0 2 5l-10 8H9l-4-2Z"/></svg>
                    </button>
                    <div class="min-w-0">
                        <h2 id="page-title" class="font-display font-bold text-sm sm:text-xl text-slate-900 truncate">Aplikasi Cerdas</h2>
                        <p class="text-[11px] text-slate-500 truncate"><?=$name?></p>
                    </div>
                </div>

                <button id="home-help" onclick="switchTab('help')">Bantuan ›</button>
                </header>


            <main class="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8">


                <section id="tab-home" class="dashboard-tab space-y-6">
<div class="home-person">
 <button class="home-avatar" aria-label="Profil saya" onclick="switchTab('profile')"><span class="phase-art"></span></button>
 <div><h1><span id="hello"></span>, <span id="welcome-user-name"></span>!</h1>
 <button onclick="editProfile()" id="phase"></button></div>
</div>
<div class="sunrise"><span class="phase-art" aria-hidden="true"></span>
 <div><b id="journey"></b><strong id="journey-stat"></strong>
 <p id="focus-copy"></p><div id="journey-progress" hidden><progress max="100"></progress><small></small></div>
 <button id="focus-link"></button></div>
</div>
<section class="home-options"><h2>Mau lakukan apa hari ini?</h2><div id="home-grid"></div></section>
<div id="phase-suggestion" hidden></div>
<div class="home-columns"><section class="home-today">
<div class="home-line"><h2>Aktivitas hari ini</h2><button class="hidden lg:block" onclick="quickNote()" aria-haspopup="dialog">+ Catat</button></div>
<div id="today-list"></div>
<?php if($c['tool_promil']??1): ?><div id="pm-summary" hidden></div><?php endif;?>
<?php if($c['tool_pregnancy']??1): ?><div id="pg-summary" hidden></div><?php endif;?>
<div id="phase-cards" hidden></div>
</section>
<section class="home-next"><div class="home-line"><h2>Agenda terdekat</h2><button onclick="showAgenda()">Lihat semua ›</button></div>
<div id="upcoming"></div></section></div>
<?php foreach(['articles'=>'Edukasi untuk Ibu','ebooks'=>'E-Book pilihan','products'=>'Produk rekomendasi'] as $type=>$heading): ?>
<section class="shelf"><div class="home-line"><h2><?=$heading?></h2><button onclick="switchTab('<?=$type?>')">Lihat semua ›</button></div>
<div id="home-featured-<?=$type?>" class="home-scroll"></div></section>
<?php endforeach;?>
</section>
<section id="tab-agenda" class="dashboard-tab hidden">
<div class="day-grid">
    <section class="panel" id="planner" tabindex="-1">
        <div class="day-row"><h2>Agenda saya</h2><button onclick="openTask()">+ Tambah</button></div>
        <div class="day-row"><label class="pick-day"><span id="pretty-day"></span><input type="date" id="agenda-date" min="2000-01-01" max="2099-12-31" aria-label="Tanggal agenda"></label>
        <button onclick="loadDay(new Date())">Hari ini</button></div>
        <div id="week"></div>
        <div id="day-status" role="status"></div><div id="tasks"></div>
    </section>
    <div class="day-side">
        <div class="panel day-row"><div><h2>Progres agenda</h2><p id="day-count"></p></div><b id="ring"></b></div>
        <div class="panel"><h2>Catatan tools terakhir</h2><p id="latest"></p>
        <button onclick="switchTab('records')">Buka riwayat →</button></div>
        <div class="panel"><h2>Bacaan saya</h2><p id="reading"></p><button onclick="switchTab('ebooks')">Buka perpustakaan →</button></div>
    </div>
</div>
</section>
<section class="dashboard-tab hidden" id="tab-children"><div id="kid-space"></div></section>
<dialog id="kid-dialog" aria-label="Catatan si kecil"></dialog>
<section id="tab-features"  class="dashboard-tab hidden"><h2 class="hidden lg:block">Semua fitur</h2><nav id="member-menu" aria-label="Daftar fitur"></nav></section>
<?php if($c['tool_promil']??1): ?>
<section id="tab-promil" class="dashboard-tab hidden">
    <div class="pm-banner">
        <div><small>RUANG PROMIL</small><h2 id="pm-heading">Siklus saya</h2><p id="pm-intro"></p></div>
        <span class="phase-art" aria-hidden="true"></span>
    </div>
    <div id="pm-nav"></div><div id="pm-status" role="status"></div>
    <div id="pm-content"></div>
    <p class="pm-privacy">Catatan tersimpan di akunmu. Isi hanya yang ingin kamu simpan. Keluar dari akun setelah memakai perangkat bersama.</p>
    <dialog id="pm-modal"><form id="pm-form" autocomplete="off"></form></dialog>
</section>
<?php endif;?>
<?php if($c['tool_pregnancy']??1): ?>
<section class="dashboard-tab hidden" id="tab-pregnancy">
 <div class="pg-banner"><div><small id="pg-kicker"></small><h2 id="pg-title"></h2><p id="pg-sub"></p></div><div id="pg-art" aria-hidden="true"></div></div>
 <dialog id="pg-dialog"><div id="pg-editor"></div></dialog>
 <div id="pg-nav"></div><p id="pg-status" role="status"></p><div id="pg-body"></div>

</section><?php endif;?>
<?php if($c['tool_nifas']??1): ?>
<section class="dashboard-tab hidden" id="tab-nifas">
 <div class="nf-hero"><div><small>NIFAS &amp; MENYUSUI</small><h2 id="nf-title">Waktu untuk Ibu</h2><p id="nf-sub"></p></div><img src="nifas.webp" alt="Ibu mendekap bayinya"></div>
 <nav id="nf-nav" aria-label="Menu nifas"></nav>
 <div class="nf-alert">
  <strong>Jika ada tanda bahaya, segera cari pertolongan medis atau ke IGD.</strong>
  <details><summary>Tanda bahaya nifas</summary>
   <p>Perdarahan sampai membasahi satu pembalut atau lebih dalam satu jam, cairan berbau tidak sedap, demam 38 °C atau lebih, sakit kepala berat, pandangan kabur, pingsan, kejang, sesak napas, nyeri dada atau perut hebat, atau satu kaki bengkak dan nyeri.</p>
   <p>Jika terpikir untuk menyakiti diri atau bayi, segera minta orang tepercaya menemani dan cari bantuan darurat. Jangan menunggu jadwal kontrol.</p>
   <a href="https://www.cdc.gov/hearher/maternal-warning-signs/index.html" target="_blank" rel="noopener noreferrer">Panduan tanda bahaya CDC</a>
  </details>
  <button id="nf-phone">Kontak darurat</button>
 </div>
 <p id="nf-status" role="status"></p><div id="nf-body"></div>
 <dialog id="nf-dialog" aria-label="Catatan nifas"></dialog>
</section>
<?php endif;?>
            <section id="tab-tools" class="dashboard-tab hidden space-y-6">
                <div>
                    <h2 class="font-display font-extrabold text-xl sm:text-2xl text-slate-900">Tools Kesehatan Ibu & Buah Hati</h2>
                    <p class="text-xs sm:text-sm text-slate-500">Alat bantu interaktif praktis untuk memantau kehamilan, kontraksi menjelang persalinan, gizi harian, hingga tumbuh kembang & imunisasi.</p>
                </div>


<?php if($c['tool_nifas']??1): ?><button class="cta" onclick="nifas.open()">Ruang Nifas &amp; Menyusui</button><?php endif;?>
<?php if($c['tool_pregnancy']??1): ?><button class="cta"  onclick="openPregnancy()">Ruang Kehamilan</button><?php endif;?>
                <?php if($c['tool_promil']??1): ?><button class="cta" onclick="goPromil()">Ruang Promil · Siklus, jurnal &amp; persiapan</button><?php endif;?>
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
                                <h3 class="font-display font-bold text-base sm:text-lg text-slate-900">IMT dan acuan energi ibu</h3>
                                <p class="text-xs text-slate-500">Acuan kelompok usia menurut Permenkes 28 Tahun 2019. Angka ini bukan target diet pribadi.</p>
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
                            <label for="diet-age" class="block text-xs font-bold text-slate-700 mb-1">Usia ibu</label>
                            <select id="diet-age" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-softblue-500 outline-none bg-white">
                                <option value="">Pilih usia ibu</option>
                                <option value="19">19 sampai 29 tahun</option>
                                <option value="30">30 sampai 49 tahun</option>
                                <option value="other">Di luar rentang usia tersebut</option>
                            </select>
                            <label for="diet-condition">Fase saat ini</label>
                            <select id="diet-condition" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-softblue-500 outline-none bg-white">
                                <option value="">Pilih fase</option>
                                <option value="tm1">Hamil Trimester 1 (+180 kkal)</option>
                                <option value="tm23">Hamil Trimester 2 & 3 (+300 kkal)</option>
                                <option value="busui">Menyusui 6 bulan pertama</option>
                                <option value="busui2">Menyusui 6 bulan kedua</option>
                                <option value="promil">Tidak hamil dan tidak menyusui</option>
                            </select>
                        </div>

                        <button onclick="calculateDiet()" class="w-full py-3 rounded-xl bg-softblue-600 hover:bg-softblue-700 text-white font-bold text-xs sm:text-sm transition">
                            Lihat acuan
                        </button>

                        <div id="diet-result" class="hidden p-4 rounded-2xl bg-softblue-50 border border-softblue-200 space-y-2 text-xs">
                            <div class="flex justify-between">
                                <span class="text-slate-600">Indeks Massa Tubuh (IMT):</span>
                                <span id="res-bmi" class="font-bold text-slate-900">-</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-slate-600">Acuan energi kelompok</span>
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
<p>Acuan rutin, bukan jadwal imunisasi kejar. Untuk riwayat vaksin campuran, dosis terlewat atau peralihan ke heksavalen, minta petugas memeriksa kelengkapan IPV. <a class="underline" href="https://jdih.kemkes.go.id/storage/documents/pdfs/2026kepmenkes1450.pdf">KMK 1450/2026</a>. Cocokkan dengan Buku KIA dan petugas imunisasi.</p>
                            </div>
                        </div>
                        <div class="flex gap-2">
                            <input type="date" aria-label="Tanggal lahir anak" id="baby-dob" class="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-emerald-500">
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
<div class="account-head"><strong id="initial"></strong><div><h2 id="account"></h2><span id="account-phase"></span></div><button onclick="editProfile()">Edit profil</button></div>
<div class="member-pass">
<small>BIDAN CERDAS PREMIUM</small>
<h2 id="expiry"></h2><p id="remaining"></p>
<progress id="access-left" max="365" aria-label="Sisa hari akses dalam setahun"></progress>
<p>Rp<?=number_format($c[$c['offer']?'promo':'normal'],0,',','.')?> / tahun</p>
<button onclick="el('renew').append(el('harga'));el('renew').showModal()">Perpanjang langganan</button></div>
<div class="account-links panel">
<button onclick="editProfile()">Perjalanan Ibu</button><button onclick="switchTab('records')">Riwayat Saya</button>
<button onclick="switchTab('favorites')">Favorit Saya</button><button onclick="changeDialog()">Ganti sandi</button>
<button onclick="switchTab('help')">Pusat Bantuan</button>
<a href="https://t.me/<?=esc($c['telegram'])?>">Hubungi admin via Telegram</a>
<a href="https://wa.me/<?=esc($c['wa'])?>">Hubungi admin via WhatsApp</a></div>
<button class="exit-account" onclick="logoutUser()">Keluar / Ganti Akun</button></section>
<section id="tab-records" class="dashboard-tab hidden panel"><h2 class="font-bold">Riwayat pribadi</h2><div id="records"></div></section>
            </main>
        </div>


        <dialog id="quick-note" aria-label="Catat hari ini"><div class="home-line"><h2>Catat hari ini</h2><button onclick="el('quick-note').close()">Tutup</button></div><div id="quick-options"></div></dialog>
<nav class="lg:hidden day-nav" aria-label="Navigasi cepat">
 <button onclick="switchTab('home')" data-tab="home" class="mobile-nav-item">Beranda</button>
 <button id="all-menu" onclick="switchTab('features')" data-tab="features">Fitur</button>
 <button id="write-today" onclick="quickNote()" aria-haspopup="dialog"><b aria-hidden="true">+</b>Catat</button>
 <button onclick="showAgenda()" data-tab="agenda">Agenda</button>
 <button onclick="switchTab('profile')" data-tab="profile">Profil</button>
</nav>
    </div><dialog id="task-dialog"><form id="task-form" class="space-y-4">
<h2 class="font-bold text-lg">Tambah kegiatan</h2>
<label>Tanggal<input type="date" required min="2000-01-01" max="2099-12-31" name="day"></label>
<label>Kegiatan<input required maxlength="100" name="title" placeholder="Misalnya, siapkan pertanyaan untuk bidan"></label>
<button class="cta">Simpan agenda</button><button type="button" onclick="el('task-dialog').close()">Batal</button>
</form></dialog><dialog id="renew"><button onclick="this.closest('dialog').close()">Tutup</button></dialog><dialog id="personal" aria-labelledby="phase-heading"><form id="personalForm"><h2 id="phase-heading" class="font-bold text-lg">Apa yang ingin Ibu dampingi?</h2><p>Pilih fokus Beranda. Semua fitur tetap bisa dibuka dan riwayat tetap tersimpan.</p>
<label>Nama panggilan<input name="name" maxlength="80"></label><label hidden>Pilih fase atau peran<select name="audience"><option value="">Semua</option><?php foreach([...AUDIENCES,...CHILD_PHASES] as $v):?><option><?=$v?></option><?php endforeach;?></select></label>
<button class="cta">Simpan pilihan</button><button type="button" onclick="el('personal').close()">Nanti</button></form></dialog><?php endif;?>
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
<script defer src="tools.js?v=342"></script><script defer src="portal.js?v=342"></script><?php if($active): ?><script defer src="wellness.js?v=230"></script><script defer src="bump.js?v=342"></script><script defer src="child-who.js?v=342"></script><script defer src="child-play.js?v=321"></script><script defer src="children.js?v=342"></script><?php endif;?><?php if($active&&($c['tool_promil']??1)): ?><script defer src="promil.js?v=342"></script><?php endif;?><?php if($active&&($c['tool_pregnancy']??1)): ?><script defer src="pregnancy.js?v=342"></script><?php endif;?><?php if($active&&($c['tool_nifas']??1)): ?><script defer src="nifas.js?v=342"></script><?php endif;?></body></html>
