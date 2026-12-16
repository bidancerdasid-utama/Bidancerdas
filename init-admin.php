<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli') exit;
require __DIR__.'/common.php';
[$file,$login,$role]=$argv+[1=>'',2=>''];
if(!preg_match('/^[a-z0-9._-]{4,50}$/D',$login)||!in_array($role,['owner','clinic'],true))
    exit("Usage: php init-admin.php login owner|clinic\n");
if(query('SELECT 1 FROM operators WHERE login=?',[$login])->fetchColumn()) exit("Login already exists\n");
$secret=bin2hex(random_bytes(16));
query('INSERT INTO operators(login,digest,role) VALUES(?,?,?)',[$login,passwordHash($secret),$role]);
echo "Simpan secara privat, lalu ganti sandi di Keamanan.\n",$secret,"\n";
