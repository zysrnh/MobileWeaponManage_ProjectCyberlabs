<?php
/**
 * Script runner sekali pakai untuk shared hosting TANPA SSH/Terminal.
 * Upload ke public_html/setup_once.php lalu buka:
 * https://armorymanagement.cyberlabs.co.id/setup_once.php?token=armorysync2027
 * HAPUS file ini segera setelah selesai!
 */

if (($_GET['token'] ?? '') !== 'armorysync2027') {
    http_response_code(403);
    exit('Forbidden: invalid token.');
}

set_time_limit(300);
$backendPath = __DIR__.'/../backend';

require $backendPath.'/vendor/autoload.php';
$app = require_once $backendPath.'/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

header('Content-Type: text/plain; charset=utf-8');

$commands = [
    ['migrate', ['--force' => true]],
    ['db:seed', ['--force' => true]],
    ['optimize:clear', []],
    ['config:cache', []],
    ['route:cache', []],
];

foreach ($commands as [$cmd, $params]) {
    echo "=== php artisan {$cmd} ===\n";
    $exitCode = $kernel->call($cmd, $params);
    echo $kernel->output();
    echo "Exit code: {$exitCode}\n\n";
}

echo "SELESAI! Segera hapus file setup_once.php dari public_html.\n";
