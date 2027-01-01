<?php
/**
 * Script runner SEKALI JALAN untuk update Backend API Mobile di shared hosting TANPA SSH.
 * Upload ke public_html/setup_api_once.php lalu buka:
 * https://armorymanagement.cyberlabs.co.id/setup_api_once.php?token=armorysync2027
 *
 * Aman untuk data produksi: hanya menjalankan migrate (--force) untuk tabel baru
 * (personal_access_tokens, device_tokens, kolom idempotency_key) TANPA menyentuh/reset seeder.
 * HAPUS file ini segera setelah selesai!
 */

if (($_GET['token'] ?? '') !== 'armorysync2027') {
    http_response_code(403);
    exit('Forbidden: invalid token.');
}

set_time_limit(180);
$backendPath = __DIR__.'/../backend';

require $backendPath.'/vendor/autoload.php';
$app = require_once $backendPath.'/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

header('Content-Type: text/plain; charset=utf-8');

$commands = [
    ['migrate', ['--force' => true]],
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

echo "SELESAI! API Mobile aktif di /api/*. Segera hapus setup_api_once.php dari public_html.\n";
