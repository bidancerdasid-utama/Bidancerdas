<?php
declare(strict_types=1);
require dirname(__DIR__).'/common.php';
header('Content-Type: application/json');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
set_exception_handler(function(Throwable $e){
    if ($e instanceof PDOException && ($e->errorInfo[1]??0)===1062)
        done(['error'=>'Data sudah terdaftar'],409);
    done(['error'=>'Layanan belum tersedia. Coba lagi nanti.'],503);
});
check($_SERVER['REQUEST_METHOD']==='POST','Gunakan POST',405);
$raw=file_get_contents('php://input',false,null,0,16385);
check(strlen($raw)<=16384);
$b=json_decode($raw,true,10);
check(is_array($b));
$a=$_GET['action']??'';
if (in_array($a,['scalev','lynk'],true)) require dirname(__DIR__).'/payment.php';
check($c['origin']!=='' && ($_SERVER['HTTP_ORIGIN']??'')===$c['origin']
    && ($_SERVER['HTTP_X_PORTAL']??'')==='1','Asal permintaan ditolak',403);
memberSession();
if ($a==='logout') {
    $_SESSION=[];
    session_destroy();
    done();
}
$pass=$b['password']??'';
check(is_string($pass) && strlen($pass)<=72 && !str_contains($pass,"\0"));
check($a!=='register','Pendaftaran melalui pembelian Scalev',403);
if ($a==='login') {
    $bucket=hash('sha256',$_SERVER['REMOTE_ADDR'].'/'.intdiv(time(),600));
    query('INSERT INTO limits_ip VALUES (?,1,NOW()+INTERVAL 10 MINUTE) ON DUPLICATE KEY UPDATE hits=hits+1',[$bucket]);
    check(query('SELECT hits FROM limits_ip WHERE bucket=?',[$bucket])->fetchColumn()<=30,'Coba lagi dalam 10 menit',429);
    $login=strtolower(trim($b['login']??''));
    check(strlen($login)<=190 && preg_match('/^[!-~]+$/D',$login)===1);
    $m=query('SELECT * FROM members WHERE login=?',[$login])->fetch();
    check($m && password_verify($pass,$m['password_hash']) &&
        (!$m['temporary_until'] || strtotime($m['temporary_until'])>time()),'Akun atau sandi salah, atau sandi sementara kedaluwarsa',401);
    session_regenerate_id(true);
    $_SESSION=['origin'=>$c['origin'],'id'=>$m['id'],'version'=>$m['version'],'start'=>time(),'last'=>time()];
}
if (!isset($_SESSION['id']) || time()-$_SESSION['last']>1800 || time()-$_SESSION['start']>28800)
    done(['guest'=>true],$a==='me'?200:401);
$id=$_SESSION['id'];
$m=query('SELECT *,paid_until>NOW() premium FROM members WHERE id=?',[$id])->fetch();
if(!$m || $m['version']!==$_SESSION['version'] || ($m['temporary_until'] && strtotime($m['temporary_until'])<=time())){
    $_SESSION=[];
    done(['guest'=>true,'error'=>'Masuk kembali'],401);
}
$_SESSION['last']=time();
if ($a==='password') {
    check(is_string($b['old']??null) && password_verify($b['old'],$m['password_hash']) && strlen($pass)>=12 &&
        !password_verify($pass,$m['password_hash']),'Cek sandi lama. Sandi baru harus berbeda dan minimal 12 karakter.');
    check(query('UPDATE members SET password_hash=?,temporary_until=NULL,version=version+1 WHERE id=? AND version=?',
        [passwordHash($pass),$id,$m['version']])->rowCount()===1);
    $_SESSION['version']++;
    session_regenerate_id(true);
    done();
}
$profile=['login'=>$m['login'],'change'=>(bool)$m['temporary_until'],'until'=>$m['paid_until'],'premium'=>(bool)$m['premium']];
if ($profile['change']) {
    check(in_array($a,['me','login'],true),'Ganti sandi dahulu',403);
    done($profile);
}
if(!activeMember($id)){
    check(in_array($a,['login','me'],true),'Akses belum aktif',403);
    done(['locked'=>true,'login'=>$m['login']]);
}
// Serialize transitions per member. Archived entries never share active keys.
function lockPhase($id): void {
    db()->beginTransaction();
    query('SELECT id FROM members WHERE id=? FOR UPDATE',[$id])->fetch();
}
function archivePregnancy($id,$expected): void {
    $rev=query("SELECT revision FROM member_promil WHERE member=? AND entry_key='pg-profile' FOR UPDATE",[$id])->fetchColumn()?:'';
    check($expected===$rev,'Data kehamilan berubah. Periksa lagi sebelum beralih.',409);
    if(!$rev)return;
    $prefix='zz'.bin2hex(random_bytes(6)).'-';
    $stamp=bin2hex(random_bytes(16));
    query("UPDATE member_promil SET entry_key=CONCAT(?,entry_key),revision=? WHERE member=? AND entry_key LIKE 'pg-%'",[$prefix,$stamp,$id]);
    query('INSERT INTO member_promil(member,entry_key,payload,revision) VALUES(?,?,?,?)',[$id,$prefix.'meta',json_encode(gmdate('Y-m-d',time()+25200)),$stamp]);
    query("INSERT INTO member_promil(member,entry_key,payload,revision)
        SELECT member,CONCAT('zzanc-',id),JSON_OBJECT('day',day_date,'title',title),?
        FROM member_agenda WHERE member=? AND completed=0 AND day_date>=? AND title LIKE 'ANC · %'
        AND NOT EXISTS (SELECT 1 FROM member_promil mp WHERE mp.member=member_agenda.member AND mp.entry_key=CONCAT('zzanc-',member_agenda.id))",
        [$stamp,$id,gmdate('Y-m-d',time()+25200)]);
}
$visibleAgenda=" NOT EXISTS (SELECT 1 FROM member_promil mp WHERE mp.member=member_agenda.member AND mp.entry_key=CONCAT('zzanc-',member_agenda.id)) ";
if (in_array($a,['promil','pregnancy','nifas','children'],true)) require dirname(__DIR__).'/promil.php';
if ($a==='agenda'&&($b['op']??'')==='anc') {
    done(['items'=>query("SELECT id,day_date,title,completed FROM member_agenda WHERE $visibleAgenda AND member=? AND title LIKE 'ANC · %' ORDER BY day_date DESC,id DESC",[$id])->fetchAll()]);
}
if ($a==='agenda') {
    $day=$b['day']??'';
    check(is_string($day) && preg_match('/^(20\d\d)-(\d\d)-(\d\d)$/D',$day,$parts)===1 &&
        checkdate((int)$parts[2],(int)$parts[3],(int)$parts[1]),'Tanggal tidak valid');
    $op=$b['op']??'list';
    if ($op==='upcoming') {
        done(['items'=>query("SELECT day_date,title FROM member_agenda WHERE $visibleAgenda AND member=? AND day_date>=? AND completed=0 ORDER BY day_date,id LIMIT 3",[$id,$day])->fetchAll(PDO::FETCH_ASSOC)]);
    }
    if ($op==='add') {
        check(is_string($b['title']??null));
        $title=trim($b['title']);
        check(preg_match('/^.{1,100}$/uD',$title)===1,'Isi kegiatan hingga 100 karakter');
        query('INSERT INTO member_agenda(member,day_date,title) VALUES(?,?,?)',[$id,$day,$title]);
    } elseif ($op==='edit-anc') {
        check((bool)(settings()['tool_pregnancy']??1),'Fitur dinonaktifkan',403);
        $task=$b['task']??null;$title=$b['title']??null;
        check(is_int($task)&&$task>0&&is_string($title)&&trim($title)!==''&&preg_match('/^.{1,94}$/uD',$title));
        check(is_string($b['oldDay']??null)&&is_string($b['oldTitle']??null));
        check(query("UPDATE member_agenda SET day_date=?,title=? WHERE $visibleAgenda AND member=? AND id=? AND day_date=? AND BINARY title=? AND title LIKE 'ANC · %' AND completed=0",
            [$day,'ANC · '.trim($title),$id,$task,$b['oldDay'],$b['oldTitle']])->rowCount()===1,'Jadwal sudah berubah atau tidak ada perubahan.',409);
    } elseif ($op==='set'||$op==='remove') {
        $task=$b['task']??null;
        check(is_int($task)&&$task>0);
        if ($op==='remove') {
            db()->beginTransaction();
            $removed=query("DELETE FROM member_agenda WHERE $visibleAgenda AND member=? AND day_date=? AND id=?",[$id,$day,$task])->rowCount();
            if($removed)query('DELETE FROM member_promil WHERE member=? AND entry_key=?',[$id,'kd-appt-'.$task]);
            db()->commit();
        } else {
            check(is_bool($b['completed']??null));
            query("UPDATE member_agenda SET completed=? WHERE $visibleAgenda AND member=? AND day_date=? AND id=?",
                [(int)$b['completed'],$id,$day,$task]);
        }
    } else check($op==='list');
    done(['items'=>query("SELECT id,title,completed FROM member_agenda WHERE $visibleAgenda AND member=? AND day_date=? ORDER BY id",[$id,$day])->fetchAll(PDO::FETCH_ASSOC)]);
}
$prefs=query('SELECT * FROM profiles WHERE member=?',[$id])->fetch()?:[];
$profile['name']=$prefs['display_name']??'';
$profile['audience']=$prefs['audience']??'';
$profile['favorites']=json_decode($prefs['favorites']??'[]',true);
if($a==='profile'){
    $name=trim($b['name']??'');
    $segment=$b['audience']??'';
    check(strlen($name)<=100&&in_array($segment,['',...AUDIENCES,...CHILD_PHASES],true));
    lockPhase($id);
    if(in_array($segment,['Program Hamil','Pasangan Muda'],true))archivePregnancy($id,$b['archiveRev']??'');
    query('INSERT INTO profiles(member,display_name,audience) VALUES(?,?,?) ON DUPLICATE KEY UPDATE display_name=?,audience=?',[$id,$name,$segment,$name,$segment]);
    db()->commit();
    done();
}
if($a==='favorites'){
    $list=$b['items']??null;
    check(is_array($list)&&array_is_list($list)&&count($list)<=500);
    foreach($list as $v)check(is_string($v)&&preg_match('/^(articles|products|ebooks):[0-9]{1,10}$/D',$v)===1);
    $json=json_encode($list);
    query('INSERT INTO profiles(member,favorites) VALUES(?,?) ON DUPLICATE KEY UPDATE favorites=?',[$id,$json,$json]);
    done();
}
if ($a==='save') {
    check((bool)(settings()['tool_'.($b['kind']??'')]??1),'Alat sedang dinonaktifkan',403);
    $kind=$b['kind']??'';
    $p=$b['data']??[];
    check(is_array($p));
    if ($kind==='baca') {
        check(is_int($p['book']??null) && is_int($p['percent']??null) && $p['percent']>=0 && $p['percent']<=100);
        book($p['book'],$profile['premium']);
    } elseif ($kind==='kontraksi') {
        check(is_int($p['start']??null) && $p['start']>0 && $p['start']<=(time()+300)*1000 &&
            is_int($p['seconds']??null) && $p['seconds']>0 && $p['seconds']<=86400);
    } elseif (in_array($kind,['hpl','gizi','imunisasi'],true)) {
        check(is_string($p['summary']??null) && strlen($p['summary'])<=1400 && trim($p['summary'])!=='');
    } else done(['error'=>'Kategori salah'],422);
    query('INSERT INTO history(member,kind,payload) VALUES (?,?,?)',[$id,$kind,json_encode($p)]);
    done();
}
if ($a==='reset') {
    query("DELETE FROM history WHERE member=? AND kind='kontraksi'",[$id]);
    done();
}
function book(int $number,bool $paid): string {
    $books=libraryData()['ebooks'];
    foreach ($books as $item) if ($item['id']===$number) {
        check($item['type']==='free'||$paid,'Berlangganan untuk membaca',403);
        $file=dirname(__DIR__)."/private-books/$number.txt";
        $body=is_file($file)?file_get_contents($file):($item['previewContent']??'');
        if(isset($item['pdf'])&&!trim($body))return 'Gunakan tombol Unduh PDF untuk membaca.';
        check(trim($body)!=='','Naskah belum tersedia',404);
        return $body;
    }
    done(['error'=>'Judul tidak ditemukan'],404);
}
if ($a==='book') done(['text'=>book($b['id'],$profile['premium'])]);
check(in_array($a,['me','login'],true),'Menu tidak tersedia',404);
foreach (['hpl','gizi','imunisasi','kontraksi','baca'] as $kind) {
    $rows=query('SELECT payload,created FROM history WHERE member=? AND kind=? ORDER BY id DESC LIMIT 100',[$id,$kind])->fetchAll();
    $profile['history'][$kind]=array_map(fn($row)=>['time'=>$row['created'],'data'=>json_decode($row['payload'],true)],$rows);
}
// Only expose the presence of a reference date for the signed-in member.
if(in_array($profile['audience'],['Program Hamil','Pasangan Muda',''],true)&&(settings()['tool_pregnancy']??1)){
    $profile['hasPregnancyDate']=(bool)query("SELECT 1 FROM member_promil WHERE member=? AND entry_key='pg-profile'",[$id])->fetchColumn();
}
$profile['progress']=[];
foreach(query("SELECT payload FROM history WHERE member=? AND kind='baca' ORDER BY id DESC",[$id]) as $row) {
    $p=json_decode($row['payload'],true);
    $profile['progress'][$p['book']]??=$p['percent'];
}
done($profile);
