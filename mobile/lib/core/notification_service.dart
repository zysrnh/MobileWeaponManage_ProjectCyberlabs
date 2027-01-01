import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/services.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'api_client.dart';

class NotificationService {
  static final NotificationService instance = NotificationService._();
  NotificationService._();

  static const String _soundEnabledKey = 'armorysync_sound_enabled';
  static const String _bgMonitorEnabledKey = 'armorysync_bg_monitor_enabled';
  static const String _lastSeenIdKey = 'armorysync_last_history_id';
  static const String _channelId = 'armory_tx_alert_v2';
  static const MethodChannel _nativeChannel = MethodChannel('id.co.cyberlabs.armorysync/monitor');

  final FlutterLocalNotificationsPlugin _plugin = FlutterLocalNotificationsPlugin();
  bool _initialized = false;
  bool soundEnabled = true;
  bool bgMonitorEnabled = true;
  Timer? _pollTimer;
  int _lastSeenId = 0;

  Future<void> init() async {
    if (_initialized) return;

    final prefs = await SharedPreferences.getInstance();
    soundEnabled = prefs.getBool(_soundEnabledKey) ?? true;
    bgMonitorEnabled = prefs.getBool(_bgMonitorEnabledKey) ?? true;
    _lastSeenId = prefs.getInt(_lastSeenIdKey) ?? 0;

    const androidSettings = AndroidInitializationSettings('ic_stat_armorysync');
    const settings = InitializationSettings(android: androidSettings);
    await _plugin.initialize(settings);

    final androidImpl = _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
    await androidImpl?.requestNotificationsPermission();

    final channel = AndroidNotificationChannel(
      _channelId,
      'Notifikasi Transaksi Senjata',
      description: 'Notifikasi bersuara real-time untuk keluar masuk senjata.',
      importance: Importance.max,
      playSound: true,
      sound: const RawResourceAndroidNotificationSound('armory_alert'),
      audioAttributesUsage: AudioAttributesUsage.notificationEvent,
      enableVibration: true,
      vibrationPattern: Int64List.fromList([0, 220, 120, 220]),
    );
    await androidImpl?.createNotificationChannel(channel);

    _initialized = true;
  }

  Future<void> setSoundEnabled(bool enabled) async {
    soundEnabled = enabled;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_soundEnabledKey, enabled);
    try {
      await _nativeChannel.invokeMethod('setSoundEnabled', {'soundEnabled': enabled});
    } catch (_) {}
  }

  Future<void> setBackgroundMonitorEnabled(bool enabled) async {
    bgMonitorEnabled = enabled;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_bgMonitorEnabledKey, enabled);
    if (enabled) {
      await startNativeMonitor();
    } else {
      await stopNativeMonitor();
    }
  }

  Future<void> playAlertSoundNow() async {
    if (!soundEnabled) return;
    try {
      await _nativeChannel.invokeMethod('playAlertSound');
    } catch (_) {}
  }

  Future<void> startNativeMonitor() async {
    if (!bgMonitorEnabled) return;
    final token = ApiClient.instance.token;
    if (token == null || token.isEmpty) return;

    if (_lastSeenId <= 0) {
      try {
        final seed = await ApiClient.instance.notificationsFeed(afterId: 0);
        final latestId = (seed['latest_id'] as int?) ?? 0;
        if (latestId > 0) {
          _lastSeenId = latestId;
          final prefs = await SharedPreferences.getInstance();
          await prefs.setInt(_lastSeenIdKey, latestId);
        }
      } catch (_) {}
    }

    try {
      await _nativeChannel.invokeMethod('startMonitor', {
        'token': token,
        'baseUrl': ApiClient.baseUrl,
        'lastId': _lastSeenId,
        'soundEnabled': soundEnabled,
      });
    } catch (_) {}
  }

  Future<void> stopNativeMonitor() async {
    try {
      await _nativeChannel.invokeMethod('stopMonitor');
    } catch (_) {}
  }

  Future<void> showAlert({
    required int id,
    required String title,
    required String body,
  }) async {
    if (!_initialized) await init();

    final details = NotificationDetails(
      android: AndroidNotificationDetails(
        _channelId,
        'Notifikasi Transaksi Senjata',
        channelDescription: 'Notifikasi bersuara real-time untuk keluar masuk senjata.',
        icon: 'ic_stat_armorysync',
        importance: Importance.max,
        priority: Priority.high,
        playSound: soundEnabled,
        sound: soundEnabled ? const RawResourceAndroidNotificationSound('armory_alert') : null,
        audioAttributesUsage: AudioAttributesUsage.notificationEvent,
        enableVibration: true,
        ticker: title,
      ),
    );

    await _plugin.show(id, title, body, details);
    await playAlertSoundNow();
  }

  Future<void> testAlert() {
    return showAlert(
      id: DateTime.now().millisecondsSinceEpoch ~/ 1000,
      title: 'ArmorySync • Tes Notifikasi',
      body: 'Barang keluar | Senapan LE MK-III | Tes Suara & Push',
    );
  }

  Future<void> startPolling({void Function(List<Map<String, dynamic>> alerts)? onAlerts}) async {
    stopPolling();
    await startNativeMonitor();
    _pollOnce(onAlerts);
    _pollTimer = Timer.periodic(const Duration(seconds: 7), (_) => _pollOnce(onAlerts));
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
        try {
          await _nativeChannel.invokeMethod('updateLastSeenId', {'lastId': _lastSeenId});
        } catch (_) {}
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
    }
  }
}
