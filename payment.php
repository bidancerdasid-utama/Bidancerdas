<?php
// Signed input from a trusted server-side adapter only. See PANDUAN_DUPLIKASI_BIDAN.md.
declare(strict_types=1);
$c=settings();
$key=$c['key'][$a];
check(strlen($key)>=32 && $c['sku'][$a]!=='' && str_starts_with($c['origin'],'https://')
    && $c['key']['scalev']!==$c['key']['lynk'],'Integrasi belum aktif',503);
$ts=$_SERVER['HTTP_X_BC_TIME']??'';
check(preg_match('/^\d{10}$/D',$ts)===1 && abs(time()-(int)$ts)<=300 &&
    hash_equals(hash_hmac('sha256',"$a.$ts.$raw",$key),$_SERVER['HTTP_X_BC_SIGNATURE']??''),'Verifikasi gagal',403);
check(($b['status']??'')==='paid' && ($b['sku']??null)===$c['sku'][$a] && ($b['currency']??'')==='IDR'
    && in_array($b['amount']??null,[$c['promo'],$c['normal']],true));
$ref=$b['reference']??'';
$email=strtolower(trim($b['email']??''));
$wa=preg_replace('/^0/','62',ltrim($b['wa']??'','+'));
check(preg_match('/^[a-zA-Z0-9_.:-]{1,120}$/D',$ref)===1 && filter_var($email,FILTER_VALIDATE_EMAIL)!==false &&
    strlen($email)<=190 && preg_match('/^628[0-9]{7,12}$/D',$wa)===1);
db()->beginTransaction();
try {
    $temp=bin2hex(random_bytes(10));
    query('INSERT INTO members(login,password_hash,temporary_until) VALUES (?,?,NOW()+INTERVAL 24 HOUR)
        ON DUPLICATE KEY UPDATE id=id',[$email,passwordHash($temp)]);
    $m=query('SELECT * FROM members WHERE login=? FOR UPDATE',[$email])->fetch();
    $id=$m['id'];
    query('INSERT INTO payments(provider,reference_id,member,amount) VALUES (?,?,?,?)',[$a,$ref,$id,$b['amount']]);
    query('UPDATE members SET paid_until=DATE_ADD(GREATEST(COALESCE(paid_until,NOW()),NOW()),INTERVAL 1 YEAR) WHERE id=?',[$id]);
    $tail="\n".$c['origin']."/\nAkun: $email";
    $version=null;
    if (!$m['paid_until']) {
        $version=$m['version'];
        $tail.="\nSandi sementara: $temp\nBerlaku 24 jam. Segera ganti setelah masuk.";
    }
    foreach (['mail'=>$email,'wa'=>$wa] as $channel=>$to) {
        $message=$c['name']."\n".$c[$channel==='mail'?'mail':'waText'].$tail;
        $nonce=random_bytes(24);
        $sealed=$nonce.sodium_crypto_secretbox(json_encode(compact('to','message'),JSON_THROW_ON_ERROR),$nonce,queueKey());
        query('INSERT INTO outbox(member,version,channel,sealed) VALUES (?,?,?,?)',[$id,$version,$channel,$sealed]);
    }
    db()->commit();
} catch (PDOException $e) {
    db()->rollBack();
    if (($e->errorInfo[1]??0)===1062 && query('SELECT 1 FROM payments WHERE provider=? AND reference_id=?',[$a,$ref])->fetchColumn())
        done(['duplicate'=>true]);
    throw $e;
}
done(['accepted'=>true]);
