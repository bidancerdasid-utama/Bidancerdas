<?php
declare(strict_types=1);
require dirname(__DIR__).'/common.php';
require dirname(__DIR__).'/admin-actions.php';
header('Cache-Control: no-store');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
set_exception_handler(function(Throwable $e){http_response_code(503);exit('Panel belum tersedia. Periksa koneksi dan migrasi V2.');});
session_name('ADM'.substr(hash('sha256',$c['origin']),0,16));
session_start(['use_strict_mode'=>1,'use_only_cookies'=>1,'cookie_httponly'=>1,'cookie_secure'=>str_starts_with($c['origin'],'https://'),'cookie_samesite'=>'Strict']);
if(($_SESSION['origin']??'')!==$c['origin']||time()-($_SESSION['last']??0)>1200||time()-($_SESSION['start']??0)>28800)$_SESSION=[];
$_SESSION['origin']=$c['origin'];
$_SESSION['start']??=time();
$_SESSION['last']=time();
$_SESSION['csrf']??=bin2hex(random_bytes(32));
$admin=query('SELECT * FROM operators WHERE login=? AND revision=?',[$_SESSION['login']??'',$_SESSION['revision']??0])->fetch();
$nav=PANELS;
if(($admin['role']??'')!=='owner')unset($nav['licenses']);
$panel=$_GET['p']??'home';
if(!isset($nav[$panel])){http_response_code(403);exit;}
function formStart($op,$multi=false){
    echo '<form method="post" '.($multi?'enctype="multipart/form-data"':'').'><input type="hidden" name="csrf" value="'.$_SESSION['csrf'].'"><input type="hidden" name="op" value="'.esc($op).'">';
}
function inputBox($key,$label,$value='',$type='text'){
    echo '<label>'.esc($label);
    if($type==='textarea')echo '<textarea name="'.esc($key).'" rows="5">'.esc($value).'</textarea>';
    else echo '<input name="'.esc($key).'" type="'.$type.'" value="'.esc($value).'">';
    echo '</label>';
}
function gridRows($rows){
    if(!$rows){echo '<p>Belum ada catatan.</p>';return;}
    echo '<div class="scroll"><table><tr>';
    foreach(array_keys($rows[0]) as $key)echo '<th>'.esc($key).'</th>';
    echo '</tr>';
    foreach($rows as $row){
        echo '<tr>';
        foreach($row as $key=>$v)echo '<td>'.esc($v??'Belum ada').'</td>';
        echo '</tr>';
    }
    echo '</table></div>';
}
function redirectTo($panel){header('Location: admin.php?p='.$panel, true,303);exit;}
$notice=$_SESSION['notice']??'';
unset($_SESSION['notice']);
if($_SERVER['REQUEST_METHOD']==='POST'){
    if(!$c['origin']||($_SERVER['HTTP_ORIGIN']??'')!==$c['origin']||!hash_equals($_SESSION['csrf'],$_POST['csrf']??'')){http_response_code(403);exit('Muat ulang halaman.');}
    $op=field('op',20);
    try{
        if($op==='logout'){$_SESSION=[];session_destroy();redirectTo('home');}
        if(!$admin){
            ensure($op==='login');
            $bucket=hash('sha256','admin'.$_SERVER['REMOTE_ADDR'].intdiv(time(),600));
            query('INSERT INTO limits_ip VALUES (?,1,NOW()+INTERVAL 10 MINUTE) ON DUPLICATE KEY UPDATE hits=hits+1',[$bucket]);
            ensure(query('SELECT hits FROM limits_ip WHERE bucket=?',[$bucket])->fetchColumn()<=8,'Coba lagi dalam 10 menit.');
            $row=query('SELECT * FROM operators WHERE login=?',[field('login',60)])->fetch();
            ensure($row&&password_verify($_POST['password']??'',$row['digest']),'Akun atau sandi tidak cocok.');
            session_regenerate_id(true);
            $_SESSION=['login'=>$row['login'],'revision'=>$row['revision'],'origin'=>$c['origin'],'last'=>time(),'start'=>time()];
            query("INSERT INTO audit_log(actor,event) VALUES(?,'login')",[$row['login']]);
            redirectTo('home');
        }
        db()->beginTransaction();
        $temp=null;
        $target=applyAdmin($panel,$op,$admin,$temp);
        query('INSERT INTO audit_log(actor,event) VALUES(?,?)',[$admin['login'],$panel.' '.$op.$target]);
        db()->commit();
        if($panel==='security'){$_SESSION=[];session_destroy();redirectTo('home');}
        if(!$temp){$_SESSION['notice']='Perubahan disimpan.';redirectTo($panel);}
        $notice='Sandi sementara 24 jam untuk akun'.$target.' (hanya tampil sekarang). Sampaikan secara pribadi setelah identitas dikonfirmasi. '.$temp;
    }catch(Throwable $e){
        if(db()->inTransaction())db()->rollBack();
        $notice=$e instanceof DomainException?$e->getMessage():((($e->errorInfo[1]??0)===1062)?'Akun atau transaksi sudah tercatat.':'Gagal menyimpan. Periksa data.');
    }
}
$reports=[
 'members'=>'SELECT m.id,m.login,m.paid_until,COALESCE(p.paused,0) paused FROM members m LEFT JOIN profiles p ON p.member=m.id',
 'payments'=>'SELECT provider,reference_id,member,amount,created FROM payments'
];
if($admin&&$panel==='ebooks'&&isset($_GET['preview'])){
    $book=libraryData(true)['ebooks'][(int)$_GET['preview']]??[];
    $pdf=query("SELECT body FROM media WHERE id=? AND mime='application/pdf'",[$book['pdf']??0])->fetchColumn();
    if(!$pdf){http_response_code(404);exit;}
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'none'; sandbox");
    header('Content-Type: application/pdf');
    header('Content-Disposition: inline; filename="pratinjau.pdf"');
    echo $pdf;exit;
}
if($admin&&$panel==='reports'&&isset($reports[$_GET['csv']??''])){
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="laporan.csv"');
    $out=fopen('php://output','w');$first=true;
    foreach(query($reports[$_GET['csv']]) as $row){
        if($first)fputcsv($out,array_keys($row),',','"','');
        $first=false;
        fputcsv($out,array_map(fn($x)=>preg_match('/^[=+@-]/',(string)$x)?"'".$x:$x,$row),',','"','');
    }
    exit;
}
$cfg=settings();
?>
<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kelola • <?=esc($cfg['name'])?></title><link rel="stylesheet" href="admin.css">
<body>
<?php if(!$admin): ?>
<main class="login"><section><small><?=esc($cfg['name'])?></small><h1>Masuk ke panel admin</h1>
<p><?=esc($notice)?></p>
<?php formStart('login');inputBox('login','Nama pengguna');inputBox('password','Kata sandi','','password');?>
<button>Masuk</button></form></section></main></body></html><?php exit;endif;?>
<aside><h2><?=esc($cfg['name'])?></h2><small><?=$admin['role']==='owner'?'Super Admin':'Admin Bidan'?></small>
<nav><?php foreach($nav as $key=>$title):?><a class="<?=$panel===$key?'here':''?>" href="?p=<?=$key?>"><?=$title?></a><?php endforeach;?></nav>
<?php formStart('logout');?><button>Keluar</button></form></aside>
<main><header><small><?=esc($admin['login'])?> / <?=gmdate('d M Y')?> UTC</small><h1><?=$nav[$panel]?></h1></header>
<?php if($notice):?><section role="status"><?=esc($notice)?></section><?php endif;?>
<?php if($panel==='home'):?>
<div class="stats"><?php foreach([
'Total akun'=>'SELECT COUNT(*) FROM members',
'Akses aktif'=>'SELECT COUNT(*) FROM members m LEFT JOIN profiles p ON p.member=m.id WHERE paid_until>NOW() AND COALESCE(paused,0)=0',
'Kedaluwarsa'=>'SELECT COUNT(*) FROM members WHERE paid_until<=NOW()',
'Transaksi'=>'SELECT COUNT(*) FROM payments',
'Pembayaran tercatat'=>'SELECT COALESCE(SUM(amount),0) FROM payments',
'Antrean pesan'=>'SELECT COUNT(*) FROM outbox'] as $label=>$sql):?>
<section><small><?=$label?></small><h2><?=str_contains($label,'Pembayaran')?'Rp ':''?><?=number_format((int)query($sql)->fetchColumn(),0,',','.')?></h2></section>
<?php endforeach;?></div>
<section><h2>Aktivasi pesanan Scalev</h2><p>Periksa pembayaran lunas di Scalev. Cari email pembeli sebelum membuat akun. Gunakan nomor transaksi asli sekali saja.</p><a href="?p=members">Kelola member →</a></section>
<?php elseif($panel==='members'):?>
<section><form method="get"><input type="hidden" name="p" value="members"><?php inputBox('q','Cari email atau username',$_GET['q']??'');?><button>Cari</button></form>
<?php $page=max(0,(int)($_GET['page']??0));$term=$_GET['q']??'';
foreach(query($reports['members'].' WHERE m.login LIKE ? ORDER BY m.id DESC LIMIT 30 OFFSET ?',["%$term%",$page*30]) as $r):?>
<p><a href="?p=members&amp;id=<?=$r['id']?>"><?=esc($r['login'])?></a> · <?=$r['paused']?'Nonaktif':esc($r['paid_until']??'Belum aktif')?></p>
<?php endforeach;?>
<a href="?p=members&amp;q=<?=urlencode($term)?>&amp;page=<?=max(0,$page-1)?>">Sebelumnya</a> · <a href="?p=members&amp;q=<?=urlencode($term)?>&amp;page=<?=$page+1?>">Berikutnya</a></section>
<section><?php $member=query($reports['members'].' WHERE m.id=?',[(int)($_GET['id']??0)])->fetch();?>
<h2><?=$member?esc($member['login']):'Buat akun'?></h2>
<?php formStart($member?'grant':'create');if($member):?>
<input type="hidden" name="id" value="<?=$member['id']?>">
<?php else: inputBox('login','Email pembeli','','email');?>
<select name="period"><option value="year">Akses 1 tahun</option><option value="trial">Uji coba 7 hari</option></select>
<?php endif;inputBox('reference','Nomor transaksi lunas Scalev');inputBox('amount','Nominal rupiah tanpa titik (kosongkan untuk uji coba)','','number');?>
<button><?=$member?'Tambah satu tahun':'Buat akun'?></button></form></section>
<?php if($member):?><section><h2>Pengaturan akun</h2>
<?php foreach(['edit'=>'Simpan email','trial'=>'Uji coba 7 hari','reset'=>'Buat sandi sementara',($member['paused']?'resume':'pause')=>($member['paused']?'Buka kembali':'Nonaktifkan')] as $op=>$label):
formStart($op);if($op==='edit')inputBox('login','Email setelah verifikasi identitas',$member['login']);?>
<input type="hidden" name="id" value="<?=$member['id']?>"><label><input type="checkbox" required> Konfirmasi</label><button><?=$label?></button></form><?php endforeach;?></section><?php endif;?>
<?php elseif(isset(CONTENT[$panel])): $items=libraryData(true)[$panel];$entry=$items[(int)($_GET['id']??0)]??[];?>
<section><a href="?p=<?=$panel?>">+ Tambah baru</a><h2><?=esc($entry['title']??$entry['name']??'Konten baru')?></h2>
<?php formStart('save',true);?>
<input type="hidden" name="id" value="<?=$entry['id']??0?>">
<?php foreach(CONTENT[$panel] as $key=>$label)inputBox($key,$label,$entry[$key]??'',in_array($key,['content','excerpt','desc','previewContent'])?'textarea':'text');?>
<label>Audiens utama<select name="audience"><option value="">Semua</option><?php foreach(AUDIENCES as $v):?><option <?=($entry['audience']??'')===$v?'selected':''?>><?=$v?></option><?php endforeach;?></select></label>
<label>Gambar (JPG, PNG, WebP)<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label>
<?php if($panel==='ebooks'):?><label>PDF maksimal 8 MB <?=isset($entry['pdf'])?'• sudah tersedia':''?><input type="file" name="pdf" accept="application/pdf"></label>
<label><input type="checkbox" name="hideBook" <?=!empty($entry['hidden'])?'checked':''?>> Sembunyikan dari anggota</label>
<?php if(!empty($entry['pdf'])):?><a target="_blank" rel="noopener" href="?p=ebooks&amp;preview=<?=(int)$entry['id']?>">Pratinjau PDF tersimpan</a><?php endif;?><?php endif;?>
<button>Simpan</button></form>
<?php if($entry):formStart('remove');?><input type="hidden" name="id" value="<?=$entry['id']?>"><label><input type="checkbox" name="confirm" value="yes"> Keluarkan dari katalog</label><button>Arsipkan</button></form><?php endif;?></section>
<section><h2>Daftar konten</h2><?php foreach($items as $row):?><p><a href="?p=<?=$panel?>&amp;id=<?=$row['id']?>"><?=esc($row['title']??$row['name'])?></a></p><?php endforeach;?></section>
<?php elseif(isset(FIELDS[$panel])):?>
<section><?php if($panel==='pricing'):?><p>Hanya Scalev ditampilkan. Samakan harga dengan checkout. Tanggal kosong berarti tanpa batas periode. Tautan tidak mengaktifkan webhook.</p>
<?php elseif($panel==='backup'):?><p>Buat dan periksa backup database serta berkas privat di Hostinger. Tanggal berikut adalah catatan manual. Panel ini tidak menjalankan backup.</p>
<?php elseif($panel==='messages'):?><p>Pesan untuk antrean pembayaran otomatis. Aktivasi manual memerlukan pengiriman pribadi. Antrean tertunda: <?=(int)query('SELECT COUNT(*) FROM outbox WHERE attempts>0')->fetchColumn()?></p>
<?php endif;formStart('save');foreach(FIELDS[$panel] as $key=>$label)inputBox($key,$label,$cfg[$key],in_array($key,['promoStart','promoEnd','backup'])?'date':(in_array($key,['intro','faq','benefits','mail','waText'])?'textarea':'text'));?>
<button>Simpan</button></form></section>
<?php elseif($panel==='tools'):?><section><?php formStart('save');foreach(TOOLS as $key=>$label):?><label><input type="checkbox" name="<?=$key?>" <?=($cfg["tool_$key"]??1)?'checked':''?>> <?=$label?></label><?php endforeach;?><button>Simpan</button></form></section>
<?php elseif($panel==='licenses'):?><section><p>Daftar lisensi manual. Perubahan di sini tidak mengunci instalasi lain.</p>
<?php formStart('save');inputBox('domain','Domain tanpa https://');inputBox('client','Nama klien');inputBox('expires','Berlaku hingga','','date');?>
<label><input type="checkbox" name="active"> Aktif</label><button>Simpan menurut domain</button></form>
<?php gridRows(query('SELECT * FROM licenses ORDER BY expires')->fetchAll());?></section>
<?php elseif($panel==='reports'):?><section><a href="?p=reports&amp;csv=members">Unduh CSV member</a> · <a href="?p=reports&amp;csv=payments">Unduh CSV transaksi</a></section>
<?php elseif($panel==='payments'):?><section><h2>100 transaksi terakhir</h2><?php gridRows(query($reports['payments'].' ORDER BY created DESC LIMIT 100')->fetchAll());?></section>
<?php elseif($panel==='security'):?><section><?php formStart('save');inputBox('old','Sandi sekarang','','password');inputBox('new','Sandi baru','','password');?><button>Ganti sandi dan keluar</button></form></section>
<section><h2>Aktivitas admin</h2><?php gridRows(query('SELECT actor,event,created FROM audit_log ORDER BY id DESC LIMIT 100')->fetchAll());?></section>
<?php endif;?></main></body></html>
