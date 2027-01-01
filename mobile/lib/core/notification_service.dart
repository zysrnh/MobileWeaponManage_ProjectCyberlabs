import 'dart:async';

import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'api_client.dart';

class NotificationService {
  static final NotificationService instance = NotificationService._();
  NotificationService._();

  static const String _soundEnabledKey = 'armorysync_sound_enabled';
  static const String _lastSeenIdKey = 'armorysync_last_history_id';

  final FlutterLocalNotificationsPlugin _plugin = FlutterLocalNotificationsPlugin();
  bool _initialized = false;
  bool soundEnabled = true;
  Timer? _pollTimer;
  int _lastSeenId = 0;

  Future<void> init() async {
    if (_initialized) return;

    final prefs = await SharedPreferences.getInstance();
    soundEnabled = prefs.getBool(_soundEnabledKey) ?? true;
    _lastSeenId = prefs.getInt(_lastSeenIdKey) ?? 0;

    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const settings = InitializationSettings(android: androidSettings);
    await _plugin.initialize(settings);

    final androidImpl = _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
    await androidImpl?.requestNotificationsPermission();

    const channel = AndroidNotificationChannel(
      'armory_tx_channel',
      'Transaksi Senjata ArmorySync',
      description: 'Notifikasi bersuara setiap transaksi keluar/masuk senjata.',
      importance: Importance.max,
      playSound: true,
      enableVibration: true,
    );
    await androidImpl?.createNotificationChannel(channel);

    _initialized = true;
  }

  Future<void> setSoundEnabled(bool enabled) async {
    soundEnabled = enabled;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_soundEnabledKey, enabled);
  }

  Future<void> showAlert({
    required int id,
    required String title,
    required String body,
  }) async {
    if (!_initialized) await init();

    final details = NotificationDetails(
      android: AndroidNotificationDetails(
        'armory_tx_channel',
        'Transaksi Senjata ArmorySync',
        channelDescription: 'Notifikasi bersuara setiap transaksi keluar/masuk senjata.',
        importance: Importance.max,
        priority: Priority.high,
        playSound: soundEnabled,
        enableVibration: true,
        ticker: title,
      ),
    );

    await _plugin.show(id, title, body, details);
  }

  Future<void> testAlert() {
    return showAlert(
      id: DateTime.now().millisecondsSinceEpoch ~/ 1000,
      title: 'ArmorySync • Tes Notifikasi',
      body: 'Barang kembali | Pistol G-2 Combat | BH.EA 017771 | Tes Suara',
    );
  }

  void startPolling({void Function(List<Map<String, dynamic>> alerts)? onAlerts}) {
    stopPolling();
    _pollOnce(onAlerts);
    _pollTimer = Timer.periodic(const Duration(seconds: 6), (_) => _pollOnce(onAlerts));
  }

  void stopPolling() {
    _pollTimer?.cancel();
    _pollTimer = null;
  }

  Future<void> _pollOnce(void Function(List<Map<String, dynamic>> alerts)? onAlerts) async {
    if (ApiClient.instance.token == null) return;
    try {
      final res = await ApiClient.instance.notificationsFeed(afterId: _lastSeenId);
      final latestId = (res['latest_id'] as int?) ?? _lastSeenId;
      final alertsRaw = (res['alerts'] as List<dynamic>?) ?? [];

      if (latestId > _lastSeenId) {
        _lastSeenId = latestId;
        final prefs = await SharedPreferences.getInstance();
        await prefs.setInt(_lastSeenIdKey, _lastSeenId);
      }

      if (alertsRaw.isNotEmpty) {
        final alerts = alertsRaw.cast<Map<String, dynamic>>();
        for (final a in alerts) {
          await showAlert(
            id: (a['id'] as int?) ?? 1,
            title: (a['title'] as String?) ?? 'ArmorySync',
            body: (a['message'] as String?) ?? '',
          );
        }
        onAlerts?.call(alerts);
      }
    } catch (_) {
      // Silent retry on next poll
    }
  }
}
