<?php
// Loaded only by the active-member API. Entries share the revision guard in promil.php.
declare(strict_types=1);

function checkNifas(string $key,array $v):void {
    $shape=static function(array $fields)use($v){
        check(count($v)===count($fields)&&!array_diff($fields,array_keys($v)));
    };
    $text=static fn($s)=>is_string($s)&&preg_match('/^.{0,500}$/usD',$s);
    if($key==='nf-birth'){
        $shape(['day']);
        check(is_string($v['day'])&&validPromilDate($v['day']));
        return;
    }
    if($key==='nf-contacts'){
        $shape(['midwife','hospital','family']);
        foreach($v as $number)check(is_string($number)&&($number===''||preg_match('/^\+?[0-9]{3,16}$/D',$number)));
        return;
    }
    if(preg_match('/^nf-(recovery|journal|visit)-(\d{4}-\d{2}-\d{2})$/D',$key,$m)){
        check(validPromilDate($m[2]));
        $fields=match($m[1]){
            'recovery'=>['body','wound','symptoms','exam'],
            'journal'=>['mood','rest','support','note'],
            'visit'=>['result','question']
        };
        // Keep old entries readable and allow older clients to finish a save.
        if($m[1]==='recovery'){
            if(isset($v['delivery'])) {
                check(in_array($v['delivery'],['','Pervaginam','Operasi sesar','Lainnya'],true));
                $fields[]='delivery';
            }
            if(isset($v['bleeding']))$fields[]='bleeding';
        }
        $shape($fields);
        foreach($fields as $f)check($text($v[$f]));
        if($m[1]==='journal')check(in_array($v['mood'],['','Tenang','Senang','Cemas','Sedih','Lelah'],true));
        check(trim(implode('',$v))!=='','Isi sedikitnya satu catatan.');
        return;
    }
    check((bool)preg_match('/^nf-(feed|milk)-[a-f0-9]{24}$/D',$key,$m));
    $stamp=static fn($x)=>is_int($x)&&$x>=946684800000&&$x<=(time()+300)*1000;
    if($m[1]==='feed'){
        $shape(['start','end','side']);
        check(in_array($v['side'],['Kiri','Kanan'],true)&&$stamp($v['start'])&&$stamp($v['end'])
            &&$v['end']>$v['start']&&$v['end']-$v['start']<=86400000,'Periksa waktu sesi.');
    }else{
        $shape(['start','ml','place','used']);
        check($stamp($v['start'])&&is_int($v['ml'])&&$v['ml']>0&&$v['ml']<=10000
            &&in_array($v['place'],['Kulkas','Freezer','Tas pendingin','Lainnya'],true));
        check(is_array($v['used'])&&array_is_list($v['used'])&&count($v['used'])<=200);
        $left=$v['ml'];
        foreach($v['used'] as $use){
            check(is_array($use)&&count($use)===2&&$stamp($use['at']??null)&&$use['at']>=$v['start']
                &&is_int($use['ml']??null)&&$use['ml']>0&&$use['ml']<=$left,'Periksa waktu dan sisa ASI.');
            $left-=$use['ml'];
        }
    }
}
