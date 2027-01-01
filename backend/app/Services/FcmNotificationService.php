<?php

namespace App\Services;

use App\Models\DeviceToken;
use App\Models\User;
use App\Models\WeaponHistory;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmNotificationService
{
    /**
     * Kirim push notification transaksi ke perangkat Pimpinan/Super Admin jika service-account.json tersedia.
     */
    public function sendTransactionAlert(WeaponHistory $history, string $weaponName): void
    {
        $serviceAccountPath = storage_path('app/firebase/service-account.json');
        if (! is_file($serviceAccountPath)) {
            return;
        }

        $tokens = DeviceToken::query()
            ->whereHas('user', fn ($q) => $q->whereIn('role', [User::ROLE_PETINGGI, User::ROLE_SUPER_ADMIN]))
            ->pluck('fcm_token')
            ->all();

        if ($tokens === []) {
            return;
        }

        $credentials = json_decode((string) file_get_contents($serviceAccountPath), true);
        if (! is_array($credentials) || empty($credentials['project_id']) || empty($credentials['client_email']) || empty($credentials['private_key'])) {
            return;
        }

        $accessToken = $this->fetchGoogleAccessToken($credentials);
        if (! $accessToken) {
            return;
        }

        $isOut = in_array($history->type, [WeaponHistory::TYPE_KELUAR, WeaponHistory::TYPE_PINJAM], true);
        $directionLabel = $isOut ? 'Barang keluar' : 'Barang kembali';
        $timeWib = $history->occurred_at->timezone('Asia/Jakarta')->format('H.i').' WIB';

        $title = "ArmorySync • {$directionLabel}";
        $body = "{$directionLabel} | {$weaponName} | {$history->unit_code} | {$timeWib}";
        $endpoint = "https://fcm.googleapis.com/v1/projects/{$credentials['project_id']}/messages:send";

        foreach ($tokens as $token) {
            try {
                $response = Http::withToken($accessToken)
                    ->timeout(5)
                    ->post($endpoint, [
                        'message' => [
                            'token' => $token,
                            'notification' => [
                                'title' => $title,
                                'body' => $body,
                            ],
                            'android' => [
                                'priority' => 'HIGH',
                                'notification' => [
                                    'channel_id' => 'armory_tx_channel',
                                    'sound' => 'default',
                                ],
                            ],
                            'data' => [
                                'history_id' => (string) $history->id,
                                'type' => (string) $history->type,
                                'unit_code' => (string) $history->unit_code,
                                'weapon_name' => $weaponName,
                                'time' => $timeWib,
                            ],
                        ],
                    ]);

                if ($response->status() === 404 || $response->status() === 410) {
                    DeviceToken::query()->where('fcm_token', $token)->delete();
                }
            } catch (\Throwable $e) {
                Log::warning('FCM send failed: '.$e->getMessage());
            }
        }
    }

    private function fetchGoogleAccessToken(array $credentials): ?string
    {
        try {
            $now = time();
            $header = $this->base64UrlEncode((string) json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
            $claim = $this->base64UrlEncode((string) json_encode([
                'iss' => $credentials['client_email'],
                'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
                'aud' => 'https://oauth2.googleapis.com/token',
                'iat' => $now,
                'exp' => $now + 3600,
            ]));

            $signature = '';
            openssl_sign("{$header}.{$claim}", $signature, $credentials['private_key'], OPENSSL_ALGO_SHA256);
            $jwt = "{$header}.{$claim}.".$this->base64UrlEncode($signature);

            $res = Http::asForm()
                ->timeout(5)
                ->post('https://oauth2.googleapis.com/token', [
                    'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                    'assertion' => $jwt,
                ]);

            return $res->successful() ? ($res->json('access_token') ?: null) : null;
        } catch (\Throwable) {
            return null;
        }
    }

    private function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
}
