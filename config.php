<?php
declare(strict_types=1);
$settings = [
    'name'=>'Aplikasi Bidan Cerdas', 'logo'=>'', 'theme'=>'#0D9488',
    'wa'=>'6285385260240','ig'=>'bidancerdas.id','tiktok'=>'bidancerdas.id','telegram'=>'bundasehat',
    'normal'=>99000,'promo'=>49000,
    'checkout'=>['scalev'=>'https://ruangbunda.myscalev.com/aplikasi-bidan-cerdas','lynk'=>'https://lynk.id/bidancerdas/ey9er813zezd/checkout'],
    'sku'=>['scalev'=>'','lynk'=>''],
    'key'=>['scalev'=>'','lynk'=>''],
    'origin'=>'','dsn'=>'','dbuser'=>'','dbpass'=>'',
    'queueKey'=>'','gateway'=>'','gatewayToken'=>''
];
return array_replace_recursive($settings, is_file(__DIR__.'/local.php') ? require __DIR__.'/local.php' : []);
