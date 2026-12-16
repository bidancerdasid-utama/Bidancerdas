#!/usr/bin/env bash
# Run only in an isolated disposable Linux development environment.
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
D=$(mktemp -d)
PHP=$(command -v php)
export PHP
python - <<'PY'
import socket
for port in [33419,18231,18232,18233]:
 with socket.socket() as s:s.bind(('127.0.0.1',port))
PY
mariadb-install-db --no-defaults --datadir="$D/db" --auth-root-authentication-method=normal >"$D/install.log" 2>&1
mariadbd --no-defaults --datadir="$D/db" --bind-address=127.0.0.1 --port=33419 --socket="" --pid-file="$D/db.pid" >"$D/run.log" 2>&1 &
dbpid=$!
trap 'kill "$dbpid" ${webpid:-} ${otherpid:-} ${paypid:-} 2>/dev/null || true' EXIT
for i in {1..60}; do grep -q 'ready for connections' "$D/run.log" && break; sleep .25; done
grep -q 'ready for connections' "$D/run.log"
kill -0 "$dbpid"
export TESTKEY=$(openssl rand -hex 32) QKEY=$(openssl rand -base64 32)
for n in 1 2; do
dir=$D/site$n
mkdir -p $dir/private-books
cp -r "$root/public_html" "$root"/{common,config,payment,notify}.php "$root/catalog.json" "$root/database.sql" $dir/
echo 'contoh premium' >$dir/private-books/5.txt
cat >$dir/local.php <<PHP
<?php return ['dsn'=>'mysql:host=127.0.0.1;port=33419;dbname=shop$n;charset=utf8mb4','dbuser'=>'root',
'origin'=>getenv('PAY')?'https://example.invalid':'http://127.0.0.1:1823$n','name'=>'Portal $n','key'=>['scalev'=>getenv('TESTKEY'),'lynk'=>hash('sha256',getenv('TESTKEY'))],'sku'=>['scalev'=>'annual','lynk'=>'annual'],'queueKey'=>getenv('QKEY')];
PHP
"$PHP" -r '$db=new PDO("mysql:host=127.0.0.1;port=33419","root","");$db->exec("CREATE DATABASE shop".$argv[1]." CHARACTER SET utf8mb4");$db->exec("USE shop".$argv[1]);$db->exec(file_get_contents($argv[2]));' $n $dir/database.sql
"$PHP" -d session.save_path=$D -S 127.0.0.1:1823$n -t $dir/public_html >$D/php$n.log 2>&1 &
if [ $n = 1 ]; then webpid=$!; else otherpid=$!; fi
done
PAY=1 "$PHP" -d session.save_path=$D -S 127.0.0.1:18233 -t $D/site1/public_html >$D/pay.log 2>&1 &
paypid=$!
cd "$root"
export SHOP=$D/site1
sleep .25
python tests/flows.py
if [ -e tests/browser.py ];then python tests/browser.py;fi
