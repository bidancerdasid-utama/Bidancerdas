<?php
// Called only from the authenticated active-member API.
declare(strict_types=1);
$pregnancy=$a==='pregnancy';
check((bool)(settings()[$pregnancy?'tool_pregnancy':'tool_promil']??1),'Fitur dinonaktifkan',403);
function validPromilDate($date): bool {
    return is_string($date) && preg_match('/^(20\d\d)-(\d\d)-(\d\d)$/D',$date,$p)===1
        && checkdate((int)$p[2],(int)$p[3],(int)$p[1]) && $date<=gmdate('Y-m-d',time()+14*3600);
}
function validateEntry(string $key,array $v):void {
    $money=fn($n)=>is_int($n)&&$n>=0&&$n<=1000000000000;
    $text=fn($s,$length)=>is_string($s)&&preg_match('/^.{0,'.$length.'}$/usD',$s)===1;
    if($key==='pg-profile'){
        $date=$v['date']??'';
        check(count($v)===2 && is_string($date)&&preg_match('/^(20\d\d)-(\d\d)-(\d\d)$/D',$date,$parts)
            && checkdate((int)$parts[2],(int)$parts[3],(int)$parts[1])
            && in_array($v['basis']??null,['hpht','hpl'],true));
        $offset=$v['basis']==='hpht'?0:280;
        check($date<=gmdate('Y-m-d',time()+14*3600+86400*$offset));
    }elseif($key==='pg-bag'){
        check(array_is_list($v)&&count($v)<=12);
        foreach($v as $n)check(is_int($n)&&$n>=0&&$n<12);
        check(count(array_unique($v))===count($v));
    }elseif(str_starts_with($key,'pg-weight-')){
        check(validPromilDate(substr($key,10))&&count($v)===1&&isset($v['kg'])&&
            (is_int($v['kg'])||is_float($v['kg']))&&$v['kg']>0&&$v['kg']<=600);
    }elseif(str_starts_with($key,'pg-move-')){
        check(preg_match('/^pg-move-[0-9]{13}$/D',$key)===1&&count($v)===2
            &&validPromilDate($v['day']??null)&&is_int($v['count']??null)&&$v['count']>0&&$v['count']<=999);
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
        check(count($v)===8&&$text($v['note']??null,500));
        foreach(['mucus'=>5,'lh'=>3,'test'=>4,'intimacy'=>2,'mood'=>5] as $field=>$max)
            check(isset($v[$field])&&is_int($v[$field])&&$v[$field]>=0&&$v[$field]<=$max);
        $sym=$v['symptoms']??null;
        check(is_array($sym)&&array_is_list($sym)&&count($sym)<=6);
        foreach($sym as $n)check(is_int($n)&&$n>=0&&$n<6);
    }
}
$op=$b['op']??'list';
if($op==='list'){
    $items=[];
    $filter=$pregnancy?"LIKE 'pg-%'":"NOT LIKE 'pg-%'";
    foreach(query("SELECT entry_key,payload,revision FROM member_promil WHERE member=? AND entry_key $filter",[$id]) as $row){
        $items[$row['entry_key']]=['value'=>json_decode($row['payload'],true),'rev'=>$row['revision']];
    }
    done(['items'=>(object)$items]);
}
$key=$b['key']??null;
$rev=$b['rev']??null;
check(is_string($key)&&preg_match('/^[a-z0-9-]{1,40}$/D',$key)===1&&is_string($rev));
check(str_starts_with($key,'pg-')===$pregnancy);
$conflict='Catatan berubah di perangkat lain. Muat ulang halaman.';
if($op==='delete'){
    check($rev!==''&&query('DELETE FROM member_promil WHERE member=? AND entry_key=? AND revision=?',[$id,$key,$rev])->rowCount()===1,$conflict,409);
    done();
}
check($op==='save'&&is_array($b['value']??null));
validateEntry($key,$b['value']);
$json=json_encode($b['value'],JSON_THROW_ON_ERROR);
$next=bin2hex(random_bytes(16));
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
done(['rev'=>$next]);
