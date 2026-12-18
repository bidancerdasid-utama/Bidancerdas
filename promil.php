<?php
// Called only from the authenticated active-member API.
declare(strict_types=1);
$pregnancy=$a==='pregnancy';
$nifas=$a==='nifas';
check((bool)(settings()['tool_'.$a]??1),'Fitur dinonaktifkan',403);
function validPromilDate($date): bool {
    return is_string($date) && preg_match('/^(20\d\d)-(\d\d)-(\d\d)$/D',$date,$p)===1
        && checkdate((int)$p[2],(int)$p[3],(int)$p[1]) && $date<=gmdate('Y-m-d',time()+14*3600);
}
function validateEntry(string $key,array $v):void {
    $money=fn($n)=>is_int($n)&&$n>=0&&$n<=1000000000000;
    $text=fn($s,$length)=>is_string($s)&&preg_match('/^.{0,'.$length.'}$/usD',$s)===1;
    if($key==='pg-name'){
        check(count($v)===1&&$text($v['baby']??null,40)&&trim($v['baby'])!=='');
    }elseif($key==='pg-contacts'){
        check(count($v)===5);
        foreach(['provider','hospital','partner','family','ride'] as $name){
            $contact=$v[$name]??null;
            check(is_array($contact)&&count($contact)===2&&$text($contact['label']??null,80));
            $phone=$contact['phone']??null;
            check(is_string($phone)&&($phone===''||preg_match('/^\+?[0-9]{3,16}$/D',$phone)));
        }
    }elseif($key==='pg-profile'){
        $date=$v['date']??'';
        check(count($v)===2 && is_string($date)&&preg_match('/^(20\d\d)-(\d\d)-(\d\d)$/D',$date,$parts)
            && checkdate((int)$parts[2],(int)$parts[3],(int)$parts[1])
            && in_array($v['basis']??null,['hpht','hpl'],true));
        $offset=$v['basis']==='hpht'?0:280;
        check($date<=gmdate('Y-m-d',time()+14*3600+86400*$offset));
    }elseif($key==='pg-body'){
        check(count($v)===2&&is_numeric($v['cm']??null)&&is_numeric($v['kg']??null)
            &&!is_string($v['cm'])&&!is_string($v['kg'])&&$v['cm']>0&&$v['cm']<=300&&$v['kg']>0&&$v['kg']<=600);
    }elseif($key==='pg-birth'){
        $fields=['place','provider','partner','ride','phone','wishes','feeding','questions','cover'];
        check(count($v)===count($fields)+2);
        foreach($fields as $field)check($text($v[$field]??null,500));
        check($money($v['supplies']??null)&&$money($v['reserve']??null));
    }elseif($key==='pg-extra'){
        check(array_is_list($v)&&count($v)<=50);
        foreach($v as $x)check(is_array($x)&&count($x)===2&&$text($x['title']??null,70)
            &&trim($x['title'])!==''&&is_bool($x['ready']??null));
    }elseif(str_starts_with($key,'pg-week-')){
        check(validPromilDate(substr($key,8))&&array_is_list($v)&&count($v)<=3);
        foreach($v as $n)check(is_int($n)&&$n>=0&&$n<3);
        check(count(array_unique($v))===count($v));
    }elseif(str_starts_with($key,'pg-visit-')){
        $fields=['weight','pressure','height','pulse','hb','scan','medicine','remarks','questions'];
        check(validPromilDate(substr($key,9))&&count($v)===count($fields)+1);
        foreach($fields as $field)check($text($v[$field]??null,500));
        $next=$v['next']??null;
        check($next===''||(is_string($next)&&preg_match('/^(20\d\d)-(\d\d)-(\d\d)$/D',$next,$p)
            &&checkdate((int)$p[2],(int)$p[3],(int)$p[1])&&$next>substr($key,9)));
    }elseif(str_starts_with($key,'pg-diary-')){
        check(validPromilDate(substr($key,9))&&in_array(count($v),[10,12],true));
        if(count($v)===12){
            $hours=$v['hours']??null;
            check(($hours===''||((is_int($hours)||is_float($hours))&&$hours>=0&&$hours<=24))
                &&is_bool($v['taken']??null));
        }
        foreach(['symptoms','vitamin','activity','food','letter'] as $field)check($text($v[$field]??null,500));
        foreach(['mood','sleep','nausea','appetite'] as $field)check(is_int($v[$field]??null)&&$v[$field]>=0&&$v[$field]<=5);
        check(($v['water']??null)===''||(is_int($v['water']??null)&&$v['water']>=0&&$v['water']<=100));
    }elseif($key==='pg-bag'){
        check(array_is_list($v)&&count($v)<=42);
        foreach($v as $n)check(is_int($n)&&$n>=0&&$n<42);
        check(count(array_unique($v))===count($v));
    }elseif(str_starts_with($key,'pg-weight-')){
        check(validPromilDate(substr($key,10))&&count($v)===1&&isset($v['kg'])&&
            (is_int($v['kg'])||is_float($v['kg']))&&$v['kg']>0&&$v['kg']<=600);
    }elseif(str_starts_with($key,'pg-move-')){
        check(preg_match('/^pg-move-[0-9]{13}$/D',$key)===1&&in_array(count($v),[2,6],true)
            &&validPromilDate($v['day']??null)&&is_int($v['count']??null)&&$v['count']>0&&$v['count']<=999);
        if(count($v)===6){
            check(is_int($v['start']??null)&&$v['start']>0&&$v['start']<=(int)substr($key,8)
                &&is_int($v['minutes']??null)&&$v['minutes']>=0&&$v['minutes']<1440
                &&$text($v['note']??null,500)&&is_array($v['taps']??null)&&array_is_list($v['taps'])&&count($v['taps'])===$v['count']);
            $prev=$v['start'];
            foreach($v['taps'] as $t){
                check(is_int($t)&&$t>=$prev&&$t<=(int)substr($key,8));
                $prev=$t;
            }
        }
    }elseif($key==='plan'){
        check(count($v)===5||count($v)===8);
        if(count($v)===8)foreach(['transport','care','other'] as $field)check($money($v[$field]??null));
        foreach(['consult','lab','vitamin','target','saved'] as $field)check($money($v[$field]??null));
    }elseif($key==='checks'){
        check(array_is_list($v)&&count($v)<=16);
        foreach($v as $n)check(is_int($n)&&$n>=0&&$n<16);
        check(count(array_unique($v))===count($v));
    }elseif($key==='irregular'){
        check(count($v)===1&&is_bool($v['on']??null));
    }elseif(str_starts_with($key,'cost-')){
        check(preg_match('/^cost-[a-f0-9]{24}$/D',$key)===1 && count($v)===4
            && validPromilDate($v['date']??null)&&in_array($v['category']??null,['consult','lab','vitamin','transport','care','other'],true)
            && $text($v['name']??null,70)&&$money($v['amount']??null)&&$v['amount']>0);
    }elseif(str_starts_with($key,'period-')){
        $start=substr($key,7);
        check(validPromilDate($start)&&count($v)===1&&isset($v['end'])&&
            ($v['end']===''||(validPromilDate($v['end'])&&$v['end']>=$start)),'Periksa tanggal haid');
    }else{
        check(str_starts_with($key,'log-')&&validPromilDate(substr($key,4)));
        $temp=$v['temp']??false;
        check($temp===''||((is_float($temp)||is_int($temp))&&$temp>=30&&$temp<=45),'Periksa suhu dalam °C');
        if(array_key_exists('vitamin',$v))check(in_array($v['vitamin'],[0,1,2],true));
        check(count($v)===(isset($v['vitamin'])?9:8)&&$text($v['note']??null,500));
        foreach(['mucus'=>5,'lh'=>3,'test'=>4,'intimacy'=>2,'mood'=>5] as $field=>$max)
            check(isset($v[$field])&&is_int($v[$field])&&$v[$field]>=0&&$v[$field]<=$max);
        $sym=$v['symptoms']??null;
        check(is_array($sym)&&array_is_list($sym)&&count($sym)<=6);
        foreach($sym as $n)check(is_int($n)&&$n>=0&&$n<6);
    }
}
$children=$a==='children';
if($children)require __DIR__.'/children.php';
if($nifas)require __DIR__.'/nifas.php';
$op=$b['op']??'list';
if($pregnancy&&$op==='restore'){
    $prefix=$b['prefix']??'';
    check(is_string($prefix)&&preg_match('/^zz[a-f0-9]{12}-$/D',$prefix));
    lockPhase($id);
    $stamp=query('SELECT revision FROM member_promil WHERE member=? AND entry_key=? FOR UPDATE',[$id,$prefix.'meta'])->fetchColumn();
    check($stamp&&!query("SELECT 1 FROM member_promil WHERE member=? AND entry_key LIKE 'pg-%' FOR UPDATE",[$id])->fetchColumn(),'Periksa arsip dan catatan aktif terlebih dahulu.',409);
    query("UPDATE member_promil SET entry_key=SUBSTRING(entry_key,16),revision=? WHERE member=? AND entry_key LIKE ?",[bin2hex(random_bytes(16)),$id,$prefix.'pg-%']);
    query("DELETE FROM member_promil WHERE member=? AND revision=? AND (entry_key=? OR entry_key LIKE 'zzanc-%')",[$id,$stamp,$prefix.'meta']);
    query("INSERT INTO profiles(member,audience) VALUES(?,'Ibu Hamil') ON DUPLICATE KEY UPDATE audience='Ibu Hamil'",[$id]);
    db()->commit();
    done();
}
if($op==='list'){
    $items=[];
    $filter=match($a){
        'pregnancy'=>"LIKE 'pg-%'",
        'nifas'=>"LIKE 'nf-%'",
        'children'=>"LIKE 'kd-%'",
        default=>"NOT LIKE 'zz%' AND entry_key NOT LIKE 'kd-%' AND entry_key NOT LIKE 'pg-%' AND entry_key NOT LIKE 'nf-%'"
    };
    foreach(query("SELECT entry_key,payload,revision FROM member_promil WHERE member=? AND entry_key $filter",[$id]) as $row){
        $items[$row['entry_key']]=['value'=>json_decode($row['payload'],true),'rev'=>$row['revision']];
    }
    $balance=null;$planRev=null;
    if($pregnancy&&(settings()['tool_promil']??1)){
        $plan=query("SELECT payload,revision FROM member_promil WHERE member=? AND entry_key='plan'",[$id])->fetch();
        $planRev=$plan['revision']??'';
        if($plan)$balance=array_intersect_key(json_decode($plan['payload'],true),['saved'=>1,'target'=>1]);
    }
    if($nifas){
        $visits=query("SELECT id,day_date,title,completed FROM member_agenda WHERE member=? AND title LIKE 'Nifas · %' ORDER BY day_date,id",[$id])->fetchAll();
        $_SESSION['timerScope']??=bin2hex(random_bytes(16));
        $pgRev=query("SELECT revision FROM member_promil WHERE member=? AND entry_key='pg-profile'",[$id])->fetchColumn();
        done(['archiveRev'=>$pgRev?:'','items'=>(object)$items,'visits'=>$visits,'timerScope'=>$_SESSION['timerScope']]);
    }
    if($children){
        // Bind appointments to a child ID even if names are identical or later edited.
        $appointments=[];
        foreach(query("SELECT id,day_date,title,completed FROM member_agenda WHERE member=? AND title LIKE 'Imunisasi · %' ORDER BY day_date,id",[$id]) as $visit){
            $link=$items['kd-appt-'.$visit['id']]['value']['child']??null;
            if($link)$appointments[$link][]=array_intersect_key($visit,array_flip(['day_date','title','completed']));
        }
        done(['items'=>(object)$items,'selected'=>$_SESSION['selectedChild'][$id]??'','appointments'=>(object)$appointments]);
    }
    $archives=[];
    if($pregnancy){
        foreach(query("SELECT entry_key,payload,revision FROM member_promil WHERE member=? AND entry_key LIKE 'zz%' ORDER BY entry_key",[$id]) as $row){
            $key=$row['entry_key'];
            $stamp=$row['revision'];
            $value=json_decode($row['payload'],true);
            if(str_starts_with($key,'zzanc-'))$archives[$stamp]['agenda'][]=$value;
            elseif(str_ends_with($key,'-meta')){
                $archives[$stamp]['prefix']=substr($key,0,15);
                $archives[$stamp]['closed']=$value;
            }else $archives[$stamp]['records'][substr($key,15)]=$value;
        }
    }
    done(['archives'=>array_values($archives),'items'=>(object)$items,'balance'=>$balance,'planRev'=>$planRev]);
}
if($children&&$op==='appointment'){
    $kid=$b['child']??null;$day=$b['day']??null;$vaccine=$b['vaccine']??null;
    check(is_string($kid)&&preg_match('/^[a-f0-9]{16}$/D',$kid));
    check(is_string($day)&&preg_match('/^(20[0-9]{2})-(\d{2})-(\d{2})$/D',$day,$parts)&&checkdate((int)$parts[2],(int)$parts[3],(int)$parts[1]));
    check(is_string($vaccine)&&trim($vaccine)!==''&&preg_match('/^.{1,40}$/uD',$vaccine));
    db()->beginTransaction();
    $json=query('SELECT payload FROM member_promil WHERE member=? AND entry_key=? FOR UPDATE',[$id,'kd-'.$kid.'-profile'])->fetchColumn();
    check((bool)$json,'Profil tidak tersedia.',404);
    $profile=json_decode($json,true);
    check($day>=$profile['day']);
    $title='Imunisasi · '.$profile['name'].' · '.trim($vaccine);
    query('INSERT INTO member_agenda(member,day_date,title) VALUES(?,?,?)',[$id,$day,$title]);
    $link='kd-appt-'.db()->lastInsertId();
    query('INSERT INTO member_promil(member,entry_key,payload,revision) VALUES(?,?,?,?)',[$id,$link,json_encode(['child'=>$kid]),bin2hex(random_bytes(16))]);
    db()->commit();
    done();
}
if($children&&$op==='focus'){
    $selected=$b['child']??null;
    check(is_string($selected)&&preg_match('/^[0-9a-f]{16}$/D',$selected));
    check((bool)query('SELECT 1 FROM member_promil WHERE member=? AND entry_key=?',[$id,'kd-'.$selected.'-profile'])->fetchColumn());
    $_SESSION['selectedChild'][$id]=$selected;
    done();
}
$key=$b['key']??null;
$rev=$b['rev']??null;
check(is_string($key)&&!str_starts_with($key,'zz')&&preg_match('/^[a-z0-9-]{1,40}$/D',$key)===1&&is_string($rev));
// Only update savings, preserving all Promil categories and using its revision guard.
if($pregnancy&&$op==='balance'){
    check((bool)(settings()['tool_promil']??1),'Anggaran dinonaktifkan',403);
    check($key==='plan'&&is_array($b['value']??null)&&count($b['value'])===2);
    $json=query("SELECT payload FROM member_promil WHERE member=? AND entry_key='plan'",[$id])->fetchColumn();
    $plan=$json?json_decode($json,true):['consult'=>0,'lab'=>0,'vitamin'=>0];
    foreach(['target','saved'] as $field)$plan[$field]=$b['value'][$field]??null;
    $b['value']=$plan;
    $op='save';
}else check(str_starts_with($key,'kd-')===$children&&str_starts_with($key,'pg-')===$pregnancy&&str_starts_with($key,'nf-')===$nifas);
$birth=$nifas&&$key==='nf-birth';
if($birth)check($op==='save'&&($b['confirmed']??null)===true,'Konfirmasi tanggal persalinan terlebih dahulu.');
$conflict='Catatan berubah di perangkat lain. Muat ulang halaman.';
if($op==='delete'){
    if($children)checkChild($key,[],true,$id);
    check($rev!==''&&query('DELETE FROM member_promil WHERE member=? AND entry_key=? AND revision=?',[$id,$key,$rev])->rowCount()===1,$conflict,409);
    done();
}
check($op==='save'&&is_array($b['value']??null));
if($children){
    db()->beginTransaction();
    checkChild($key,$b['value'],false,$id);
    if(isset($b['stopTimer'])){
        check(preg_match('/^kd-[a-f0-9]{16}-sleep-[a-f0-9]{12}$/D',$key)&&$rev===''&&is_string($b['stopTimer']));
        $timer=substr($key,0,20).'timer';
        $row=query('SELECT payload,revision FROM member_promil WHERE member=? AND entry_key=? FOR UPDATE',[$id,$timer])->fetch();
        check($row&&$row['revision']===$b['stopTimer'],$conflict,409);
        $start=json_decode($row['payload'],true);
        check($start['start']===$b['value']['start']&&$start['day']===$b['value']['day']);
        query('DELETE FROM member_promil WHERE member=? AND entry_key=?',[$id,$timer]);
    }
}
elseif($nifas)checkNifas($key,$b['value']);
else validateEntry($key,$b['value']);
$json=json_encode($b['value'],JSON_THROW_ON_ERROR);
$next=bin2hex(random_bytes(16));
if($birth){lockPhase($id);archivePregnancy($id,$b['archiveRev']??'');}
if($rev===''){
    try{query('INSERT INTO member_promil(member,entry_key,payload,revision) VALUES(?,?,?,?)',[$id,$key,$json,$next]);}
    catch(PDOException $e){
        if(($e->errorInfo[1]??0)===1062)done(['error'=>$conflict],409);
        throw $e;
    }
}else{
    check(query('UPDATE member_promil SET payload=?,revision=? WHERE member=? AND entry_key=? AND revision=?',
        [$json,$next,$id,$key,$rev])->rowCount()===1,$conflict,409);
}
if($birth){
    query("INSERT INTO profiles(member,audience) VALUES(?,'Nifas dan Menyusui') ON DUPLICATE KEY UPDATE audience='Nifas dan Menyusui'",[$id]);
    db()->commit();
}
if($children){
    db()->commit();
    if(str_ends_with($key,'-profile'))$_SESSION['selectedChild'][$id]=substr($key,3,16);
}
done(['rev'=>$next]);
