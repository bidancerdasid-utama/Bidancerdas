<?php
declare(strict_types=1);
require dirname(__DIR__).'/common.php';
memberSession();
$id=(int)($_SESSION['id']??0);
if(!activeMember($id)||query('SELECT version FROM members WHERE id=?',[$id])->fetchColumn()!==$_SESSION['version']) {http_response_code(403);exit;}
$item=query('SELECT mime,body FROM media WHERE id=?',[(int)($_GET['id']??0)])->fetch();
if($item&&$item['mime']==='application/pdf'){
    $available=array_column(libraryData()['ebooks'],'pdf');
    if(!in_array((int)$_GET['id'],$available,true))$item=false;
}
if(!$item){http_response_code(404);exit;}
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; sandbox");
header('Content-Type: '.$item['mime']);
if($item['mime']==='application/pdf')header('Content-Disposition: attachment; filename="buku.pdf"');
echo $item['body'];
