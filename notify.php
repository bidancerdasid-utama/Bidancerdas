<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli') exit;
require __DIR__.'/common.php';
function deliver(string $channel,array $payload,int $id): bool {
    global $c;
    if ($channel==='mail') return mail($payload['to'],'Akses aplikasi',$payload['message'],'Content-Type: text/plain; charset=UTF-8');
    if (!str_starts_with($c['gateway'],'https://') || !$c['gatewayToken']) return false;
    $h=curl_init($c['gateway']);
    curl_setopt_array($h,[CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>10,
        CURLOPT_HTTPHEADER=>['Content-Type: application/json','Authorization: Bearer '.$c['gatewayToken'],'Idempotency-Key: '.$id],
        CURLOPT_POSTFIELDS=>json_encode($payload)]);
    $result=curl_exec($h);
    return $result!==false && intdiv(curl_getinfo($h,CURLINFO_RESPONSE_CODE),100)===2;
}
if (!query("SELECT GET_LOCK(CONCAT('notify:',LEFT(SHA2(DATABASE(),256),40)),0)")->fetchColumn()) exit;
query('DELETE FROM limits_ip WHERE expires<NOW()');
query('DELETE o FROM outbox o JOIN members m ON o.member=m.id WHERE o.version IS NOT NULL AND (o.version<>m.version OR m.temporary_until<=NOW())');
foreach(query('SELECT * FROM outbox WHERE attempts<12 AND retry_at<=NOW() ORDER BY id LIMIT 30') as $job) {
    $id=$job['id'];
    try {
        $s=$job['sealed'];
        $plain=sodium_crypto_secretbox_open(substr($s,24),substr($s,0,24),queueKey());
        $ok=deliver($job['channel'],json_decode($plain,true,8,JSON_THROW_ON_ERROR),$id);
    } catch(Throwable $e) { $ok=false; }
    if ($ok) query('DELETE FROM outbox WHERE id=?',[$id]);
    else {
        query('UPDATE outbox SET attempts=attempts+1,retry_at=NOW()+INTERVAL 10 MINUTE WHERE id=?',[$id]);
        fwrite(STDERR,"Pengiriman tertunda #$id\n");
    }
}
