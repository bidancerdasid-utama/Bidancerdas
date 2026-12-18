<?php
declare(strict_types=1);
const PANELS=[
 'home'=>'Ringkasan','members'=>'Member & Langganan','payments'=>'Transaksi','articles'=>'Artikel','ebooks'=>'E-Book',
 'products'=>'Produk','tools'=>'Tools','landing'=>'Halaman depan','pricing'=>'Harga & Checkout','brand'=>'Branding',
 'messages'=>'Notifikasi','licenses'=>'Lisensi','reports'=>'Laporan','security'=>'Keamanan','backup'=>'Backup'
];
const FIELDS=[
 'landing'=>['headline'=>'Judul utama','intro'=>'Pengantar','hero'=>'URL gambar utama','benefits'=>'Manfaat','faq'=>'Jawaban jika akses belum diterima'],
 'pricing'=>['normal'=>'Harga normal (Rp)','promo'=>'Harga promo (Rp)','promoStart'=>'Mulai promo (WIB)','promoEnd'=>'Akhir promo (WIB)','cta'=>'Teks tombol','scalev'=>'Checkout Scalev','lynk'=>'Lynk.id • cadangan privat'],
 'brand'=>['name'=>'Nama aplikasi','logo'=>'URL logo','theme'=>'Warna utama','wa'=>'WhatsApp (62…)','ig'=>'Instagram','tiktok'=>'TikTok','telegram'=>'Telegram'],
 'messages'=>['mail'=>'Pembuka email','waText'=>'Pembuka WhatsApp'],
 'backup'=>['backup'=>'Tanggal backup terakhir yang Anda periksa']
];
const CONTENT=[
 'articles'=>['title'=>'Judul','category'=>'Kategori','excerpt'=>'Ringkasan','content'=>'Isi artikel','img'=>'URL gambar'],
 'ebooks'=>['title'=>'Judul','desc'=>'Deskripsi','coverImg'=>'URL sampul','previewContent'=>'Teks bacaan'],
 'products'=>['name'=>'Produk','category'=>'Kategori','price'=>'Harga','img'=>'URL gambar','link'=>'URL pembelian']
];
function ensure($ok,$msg='Periksa kembali isian.'):void {
    if(!$ok)throw new DomainException($msg);
}
function field($key,$limit=255):string {
    $v=trim($_POST[$key]??'');
    ensure(strlen($v)<=$limit,"Isian terlalu panjang ($key).");
    return $v;
}
function validDateField($v):bool {
    return preg_match('/^\d{4}-\d{2}-\d{2}$/D',$v)&&date('Y-m-d',strtotime($v)?:0)===$v;
}
function urlGuard($url,$type=''):void {
    if($url==='')return;
    $host=strtolower(parse_url($url,PHP_URL_HOST)?:'');
    ensure(str_starts_with($url,'https://')&&filter_var($url,FILTER_VALIDATE_URL)&&!parse_url($url,PHP_URL_USER),'URL harus HTTPS.');
    if($type==='scalev')ensure(str_ends_with($host,'.myscalev.com')||str_ends_with($host,'.scalev.id'),'Gunakan domain Scalev.');
    if($type==='lynk')ensure($host==='lynk.id','Gunakan domain Lynk.id.');
}
function control($k,$v):void {
    query('INSERT INTO controls(setting,val) VALUES(?,?) ON DUPLICATE KEY UPDATE val=?',[$k,$v,$v]);
}
function upload($key):?int {
    $file=$_FILES[$key]??[];
    if(($file['error']??4)===4)return null;
    ensure($file['error']===0&&is_uploaded_file($file['tmp_name'])&&$file['size']<=8000000,'Unggahan gagal. Periksa batas hosting dan ukuran maksimal 8 MB.');
    $bytes=file_get_contents($file['tmp_name']);
    $mime=(new finfo(FILEINFO_MIME_TYPE))->buffer($bytes);
    if($key==='pdf')ensure($mime==='application/pdf'&&str_starts_with($bytes,'%PDF-')&&str_contains(substr($bytes,-2048),'%%EOF'),'PDF tidak valid.');
    else {
        $dim=@getimagesizefromstring($bytes);
        ensure(in_array($mime,['image/png','image/jpeg','image/webp'],true)&&$dim&&$dim[0]*$dim[1]<=20000000,'Gunakan JPG, PNG atau WebP hingga 20 MP.');
    }
    query('INSERT INTO media(mime,body) VALUES(?,?)',[$mime,$bytes]);
    return (int)db()->lastInsertId();
}
function saveContent($panel,$op):string {
    $id=(int)field('id');
    $prev=libraryData(true)[$panel][$id]??null;
    if($id)ensure($prev,'Konten tidak ditemukan.');
    else $id=random_int(1000000,2000000000);
    if($op==='remove'){
        ensure($prev&&field('confirm')==='yes','Centang konfirmasi arsip.');
        $item=['removed'=>true];
    }else{
        $item=['id'=>$id];
        foreach(CONTENT[$panel] as $key=>$label){
            $v=field($key,in_array($key,['content','previewContent'])?300000:1500);
            if(in_array($key,['link','img','coverImg'])) {
                if($v!==''&&$v!==($prev[$key]??''))urlGuard($v);
            }elseif(in_array($key,['title','name','content']))ensure($v!=='',"$label wajib diisi.");
            $item[$key]=$v;
        }
        $item['audience']=field('audience');
        ensure(in_array($item['audience'],['',...AUDIENCES],true));
        if($image=upload('image'))$item[$panel==='ebooks'?'coverImg':'img']='media.php?id='.$image;
        if($panel==='ebooks'){
            $item['hidden']=isset($_POST['hideBook']);
            $item['pdf']=upload('pdf')?:($prev['pdf']??null);
            $item['type']=$item['pdf']?'paid':($prev['type']??'paid');
        }
    }
    $body=json_encode($item,JSON_THROW_ON_ERROR);
    if($prev)query('INSERT INTO library_items VALUES(?,?,?) ON DUPLICATE KEY UPDATE body=?',[$panel,$id,$body,$body]);
    else query('INSERT INTO library_items VALUES(?,?,?)',[$panel,$id,$body]);
    return " #$id";
}
function manageMember($op,&$temp):string {
    $login=strtolower(field('login',190));
    $id=(int)field('id');
    if($op==='create'){
        ensure(filter_var($login,FILTER_VALIDATE_EMAIL),'Gunakan email pembeli.');
        $temp=bin2hex(random_bytes(10));
        query('INSERT INTO members(login,password_hash,temporary_until) VALUES(?,?,NOW()+INTERVAL 24 HOUR)',[$login,passwordHash($temp)]);
        $id=(int)db()->lastInsertId();
    }
    ensure(query('SELECT id FROM members WHERE id=? FOR UPDATE',[$id])->fetchColumn(),'Akun tidak ditemukan.');
    if($op==='edit'){
        ensure(filter_var($login,FILTER_VALIDATE_EMAIL),'Gunakan email yang valid.');
        query('UPDATE members SET login=?,version=version+1 WHERE id=?',[$login,$id]);
    }elseif($op==='reset'){
        $temp=bin2hex(random_bytes(10));
        query('UPDATE members SET password_hash=?,temporary_until=NOW()+INTERVAL 24 HOUR,version=version+1 WHERE id=?',[passwordHash($temp),$id]);
    }elseif($op==='pause'||$op==='resume'){
        $flag=(int)($op==='pause');
        query('INSERT INTO profiles(member,paused) VALUES(?,?) ON DUPLICATE KEY UPDATE paused=?',[$id,$flag,$flag]);
        query('UPDATE members SET version=version+1 WHERE id=?',[$id]);
    }elseif(in_array($op,['create','grant','trial'],true)){
        $period=field('period');
        if($op==='trial'||($op==='create'&&$period==='trial')){
            ensure(query('UPDATE members SET paid_until=NOW()+INTERVAL 7 DAY WHERE id=? AND paid_until IS NULL',[$id])->rowCount(),'Uji coba hanya untuk akun baru.');
        }else{
            $ref=field('reference',120);
            $amount=field('amount');
            $cfg=settings();
            ensure(preg_match('/^[A-Za-z0-9_.:-]+$/D',$ref)&&in_array($amount,[(string)$cfg['normal'],(string)$cfg['promo']],true),'Periksa nomor transaksi Scalev dan nominal lunas.');
            query("INSERT INTO payments(provider,reference_id,member,amount) VALUES('scalev',?,?,?)",[$ref,$id,$amount]);
            query('UPDATE members SET paid_until=DATE_ADD(GREATEST(NOW(),COALESCE(paid_until,NOW())),INTERVAL 1 YEAR) WHERE id=?',[$id]);
        }
    }else ensure(false);
    return " #$id";
}
function applyAdmin($panel,$op,$admin,&$temp):string {
    if($panel==='members')return manageMember($op,$temp);
    if(isset(CONTENT[$panel]))return saveContent($panel,$op);
    if(isset(FIELDS[$panel])){
        foreach(FIELDS[$panel] as $k=>$label){
            $v=field($k,1800);
            if(in_array($k,['normal','promo']))ensure(preg_match('/^[1-9]\d{0,8}$/D',$v));
            if(in_array($k,['promoStart','promoEnd','backup'])&&$v)ensure(validDateField($v));
            if(in_array($k,['hero','logo','scalev','lynk']))urlGuard($v,$k);
            if(in_array($k,['name','headline','cta','scalev','hero']))ensure($v!=='');
            if($k==='theme')ensure(preg_match('/^#[0-9a-f]{6}$/iD',$v));
            if($k==='wa')ensure(preg_match('/^62\d{8,13}$/D',$v));
            if(in_array($k,['ig','tiktok','telegram']))ensure(preg_match('/^[\w.]{1,60}$/D',$v));
            control($k,$v);
        }
        if($panel==='pricing')control('pricing342','1');
        $cfg=settings();
        ensure($cfg['promo']<=$cfg['normal']&&(!$cfg['promoStart']||!$cfg['promoEnd']||$cfg['promoStart']<=$cfg['promoEnd']),'Periksa periode dan harga.');
    }elseif($panel==='tools'){
        foreach(TOOLS as $key=>$label)control("tool_$key",isset($_POST[$key])?'1':'0');
    }elseif($panel==='licenses'){
        ensure($admin['role']==='owner');
        $domain=strtolower(field('domain',190));
        $client=field('client',100);
        $date=field('expires');
        ensure($client&&validDateField($date)&&filter_var($domain,FILTER_VALIDATE_DOMAIN,FILTER_FLAG_HOSTNAME));
        $values=[$client,$date,(int)isset($_POST['active'])];
        query('INSERT INTO licenses VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE client=?,expires=?,active=?',[$domain,...$values,...$values]);
    }elseif($panel==='security'){
        $pw=$_POST['new']??'';
        ensure(password_verify($_POST['old']??'',$admin['digest'])&&strlen($pw)>=12&&strlen($pw)<=72&&$pw!==$_POST['old'],'Cek sandi lama dan gunakan sandi baru 12 sampai 72 byte.');
        query('UPDATE operators SET digest=?,revision=revision+1 WHERE login=?',[passwordHash($pw),$admin['login']]);
    }else ensure(false);
    return '';
}
