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
