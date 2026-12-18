<?php
declare(strict_types=1);
ini_set('display_errors','0');
date_default_timezone_set('UTC');
$c=require __DIR__.'/config.php';
function db(): PDO {
    global $c;
    static $pdo;
    if (!$pdo) {
        $pdo=new PDO($c['dsn'],$c['dbuser'],$c['dbpass'],[
            PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES=>false,
            PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
        $pdo->exec("SET time_zone='+00:00'");
    }
    return $pdo;
}
function query(string $sql,array $args=[]): PDOStatement {
    $s=db()->prepare($sql);
    $s->execute($args);
    return $s;
}
function done(array $result=[],int $code=200): never {
    http_response_code($code);
    echo json_encode($result,JSON_THROW_ON_ERROR);
    exit;
}
function check(bool $ok,string $message='Permintaan tidak valid',int $status=422): void {
    if (!$ok) done(['error'=>$message],$status);
}
function queueKey(): string {
    global $c;
    $key=base64_decode($c['queueKey'],true);
    if (!$key || strlen($key)!==32) throw new RuntimeException('Queue configuration');
    return $key;
}
function passwordHash(string $password): string {
    return password_hash($password,PASSWORD_DEFAULT);
}

const CHILD_PHASES=['Jelajahi Aplikasi','Ibu dengan Bayi','Ibu dengan Balita'];
const AUDIENCES=['Program Hamil','Ibu Hamil','Ibu dengan Bayi dan Balita','Pasangan Muda','Nifas dan Menyusui','Pasangan atau Pendamping','Bidan dan Tenaga Kesehatan'];
const TOOLS=['nifas'=>'Ruang Nifas & Menyusui','pregnancy'=>'Ruang Kehamilan','promil'=>'Ruang Promil','hpl'=>'Kalkulator HPL','gizi'=>'Gizi dan diet','kontraksi'=>'Timer kontraksi','imunisasi'=>'Imunisasi'];
function settings(): array {
    global $c;
    $values=query('SELECT setting,val FROM controls')->fetchAll(PDO::FETCH_KEY_PAIR);
    $cfg=array_replace($c,[
        'scalev'=>$c['checkout']['scalev'],'lynk'=>$c['checkout']['lynk'],
        'headline'=>'Dari persiapan hamil sampai jadwal imunisasi si kecil',
        'intro'=>'Untuk calon ibu yang sedang program hamil, ibu hamil, pasangan muda, serta bidan dan tenaga kesehatan.',
        'hero'=>'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=80',
        'faq'=>'Hubungi admin via WhatsApp dengan nomor pesanan. Jangan kirim sandi atau catatan kesehatan.',
        'cta'=>'Berlangganan lewat Scalev','promoStart'=>'','promoEnd'=>'',
        'mail'=>'Pembayaran diterima. Akses bertambah satu tahun.',
        'waText'=>'Pembayaran diterima. Akses bertambah satu tahun.',
        'benefits'=>'Simpan perhitungan dan catatan pribadi, tandai bacaan favorit, lalu lanjutkan dari perangkat lain.',
        'backup'=>''
    ],$values);
    foreach(['normal','promo'] as $key) $cfg[$key]=(int)$cfg[$key];
    // Supersede the old launch price until the administrator saves new pricing.
    if(empty($values['pricing342']))$cfg['normal']=$cfg['promo']=69000;
    $today=gmdate('Y-m-d',time()+25200);
    $cfg['offer']=(!$cfg['promoStart']||$today>=$cfg['promoStart'])&&(!$cfg['promoEnd']||$today<=$cfg['promoEnd']);
    return $cfg;
}
function libraryData(bool $admin=false): array {
    $catalog=json_decode(file_get_contents(__DIR__.'/catalog.json'),true,32,JSON_THROW_ON_ERROR);
    foreach($catalog as $kind=>$items)$catalog[$kind]=array_column($items,null,'id');
    foreach(query('SELECT kind,item,body FROM library_items') as $row){
        $item=json_decode($row['body'],true,16,JSON_THROW_ON_ERROR);
        if(!empty($item['removed'])||(!$admin&&!empty($item['hidden'])))unset($catalog[$row['kind']][$row['item']]);
        else $catalog[$row['kind']][$row['item']]=$item;
    }
    return $catalog;
}
function esc($s): string {return htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function activeMember(int $id): bool {
    return (bool)query('SELECT 1 FROM members m LEFT JOIN profiles p ON p.member=m.id
      WHERE m.id=? AND m.paid_until>NOW() AND m.temporary_until IS NULL AND COALESCE(p.paused,0)=0',[$id])->fetchColumn();
}
function memberSession():void {
    global $c;
    session_name('BC'.substr(hash('sha256',$c['origin']),0,16));
    check(session_start(['use_strict_mode'=>1,'use_only_cookies'=>1,'cookie_httponly'=>1,
        'cookie_secure'=>str_starts_with($c['origin'],'https://'),'cookie_samesite'=>'Strict']), 'Sesi tidak tersedia',503);
    if (($_SESSION['origin']??null)!==$c['origin'] || time()-($_SESSION['last']??0)>1800 ||
        time()-($_SESSION['start']??0)>28800) $_SESSION=[];
}
