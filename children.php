<?php
declare(strict_types=1);
// Active member only. Profiles are never removed while records refer to them.
function checkChild(string $key,array $v,bool $deleting,int $member):void {
    check((bool)preg_match('/^kd-([a-f0-9]{16})-(profile|timer|menu|fav|growth|skill|shot|meal|sleep|journal|moment|play)(?:-([a-f0-9]{12}))?$/D',$key,$match));
    [, $child,$kind]=$match;
    $single=in_array($kind,['profile','timer','fav'],true);
    check(isset($match[3])!==$single);
    $shape=static function(string $fields)use($v){
        $keys=explode(' ',$fields);
        check(count($keys)===count($v)&&!array_diff($keys,array_keys($v)));
        foreach($v as $field=>$value)if($field!=='ids')check(is_string($value)&&preg_match('/^.{0,500}$/usD',$value));
    };
    $number=static fn($s,$max)=>$s===''||(preg_match('/^\d{1,4}(\.\d{1,3})?$/D',$s)&&$s>0&&$s<=$max);
    if($kind==='profile'){
        check(!$deleting);
        $shape('name day sex weeks weight height head note'.(isset($v['avatar'])?' avatar':''));
        check(in_array($v['avatar']??'',['','Bola','Balok','Percakapan','Puzzle','Perasaan','Pilihan'],true));
        query('SELECT revision FROM member_promil WHERE member=? AND entry_key=? FOR UPDATE',[$member,$key])->fetch();
        $first=query("SELECT MIN(JSON_UNQUOTE(JSON_EXTRACT(payload,'$.day'))) FROM member_promil WHERE member=? AND entry_key LIKE ? AND entry_key<>?",[$member,'kd-'.$child.'-%',$key])->fetchColumn();
        check(!$first||$v['day']<=$first,'Ada catatan sebelum tanggal lahir ini.');
        check(trim($v['name'])!==''&&preg_match('/^.{1,40}$/uD',$v['name'])&&validPromilDate($v['day']));
        check(in_array($v['sex'],['','P','L'],true)&&($v['weeks']===''||(ctype_digit($v['weeks'])&&$v['weeks']>=20&&$v['weeks']<=45)));
    }else{
        $profile=query('SELECT payload FROM member_promil WHERE member=? AND entry_key=? FOR UPDATE',[$member,'kd-'.$child.'-profile'])->fetchColumn();
        check((bool)$profile,'Profil anak tidak tersedia.',404);
        if($deleting)return;
        if($kind==='menu'){
            $shape('day title ingredients');
            $birth=json_decode($profile,true)['day'];
            check(preg_match('/^(20[0-9]{2})-(\d{2})-(\d{2})$/D',$v['day'],$parts)
                && checkdate((int)$parts[2],(int)$parts[3],(int)$parts[1])
                && $v['day'] >= $birth && trim($v['title']) !== '' && preg_match('/^.{1,100}$/uD',$v['title']));
            return;
        }
        if($kind==='fav'){
            $shape('ids');
            check(is_array($v['ids'])&&array_is_list($v['ids'])&&count($v['ids'])<=360);
            foreach($v['ids'] as $i)check(is_int($i)&&$i>=0&&$i<360);
            return;
        }
        $extra=match($kind){
            'meal'=>'ingredients reaction','shot'=>'place batch','sleep'=>'awakenings',default=>''
        };
        $shape((match($kind){
            'timer'=>'day start','sleep'=>'day start end note','growth'=>'day weight height head note',
            'meal'=>'day title texture portion response note','play'=>'day title response note',
            'shot'=>'day title status note',default=>'day title note'
        }).($extra!=='' && isset($v[explode(' ',$extra)[0]])?' '.$extra:''));
        check(validPromilDate($v['day'])&&$v['day']>=json_decode($profile,true)['day'],'Periksa tanggal catatan.');
        if(isset($v['title']))check(trim($v['title'])!==''&&preg_match('/^.{1,100}$/uD',$v['title']));
        if($kind==='shot')check(in_array($v['status'],['Terjadwal','Sudah diberikan'],true));
        if(isset($v['start'])){
            foreach(['start','end'] as $f)if(isset($v[$f]))check(ctype_digit($v[$f])&&$v[$f]>=946684800000&&$v[$f]<=(time()+60)*1000);
            if($kind==='sleep')check($v['end']>$v['start']&&$v['end']-$v['start']<=86400000);
        }
        if($kind==='growth')check($v['weight'].$v['height'].$v['head']!=='','Isi minimal satu pengukuran.');
    }
    if(isset($v['weight']))check($number($v['weight'],250)&&$number($v['height'],250)&&$number($v['head'],100),'Periksa satuan pengukuran.');
}
