import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiException implements Exception {
  final int statusCode;
  final String? errorCode;
  final String message;

  ApiException({
    required this.statusCode,
    this.errorCode,
    required this.message,
  });

  @override
  String toString() => message;
}

class ApiClient {
  static const String baseUrl = 'https://armorymanagement.cyberlabs.co.id/api';
  static const String _tokenKey = 'armorysync_token';
  static const String _userKey = 'armorysync_user';

  static final ApiClient instance = ApiClient._();
  ApiClient._();

  String? _token;
  Map<String, dynamic>? _user;

  String? get token => _token;
  Map<String, dynamic>? get user => _user;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString(_tokenKey);
    final rawUser = prefs.getString(_userKey);
    if (rawUser != null && rawUser.isNotEmpty) {
      _user = jsonDecode(rawUser) as Map<String, dynamic>;
    }
  }

  Future<void> _saveSession(String token, Map<String, dynamic> user) async {
    _token = token;
    _user = user;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
    await prefs.setString(_userKey, jsonEncode(user));
  }

  Future<void> clearSession() async {
    _token = null;
    _user = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_userKey);
  }

  Map<String, String> _headers() {
    return {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      if (_token != null) 'Authorization': 'Bearer $_token',
    };
  }

  Future<Map<String, dynamic>> _request(
    String method,
    String path, {
    Map<String, dynamic>? body,
    Map<String, String>? query,
  }) async {
    final uri = Uri.parse('$baseUrl$path').replace(queryParameters: query);

    try {
      late http.Response res;
      if (method == 'GET') {
        res = await http.get(uri, headers: _headers()).timeout(const Duration(seconds: 15));
      } else if (method == 'POST') {
        res = await http
            .post(uri, headers: _headers(), body: body != null ? jsonEncode(body) : null)
            .timeout(const Duration(seconds: 15));
      } else {
        throw ApiException(statusCode: 500, message: 'Unsupported HTTP method');
      }

      final decoded = res.body.isNotEmpty ? jsonDecode(res.body) : <String, dynamic>{};
      final data = decoded is Map<String, dynamic> ? decoded : <String, dynamic>{};

      if (res.statusCode >= 200 && res.statusCode < 300) {
        return data;
      }

      if (res.statusCode == 401 && path != '/auth/login') {
        await clearSession();
      }

      throw ApiException(
        statusCode: res.statusCode,
        errorCode: data['error_code'] as String?,
        message: (data['message'] as String?) ?? 'Terjadi kesalahan server (${res.statusCode}).',
      );
    } on SocketException {
      throw ApiException(
        statusCode: 0,
        errorCode: 'NETWORK_ERROR',
        message: 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.',
      );
    } on http.ClientException {
      throw ApiException(
        statusCode: 0,
        errorCode: 'NETWORK_ERROR',
        message: 'Gagal menghubungi server ArmorySync.',
      );
    }
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final data = await _request('POST', '/auth/login', body: {
      'email': email.trim(),
      'password': password,
      'device_name': 'flutter-android',
      'platform': 'android',
    });

    final token = data['token'] as String;
    final user = data['user'] as Map<String, dynamic>;
    await _saveSession(token, user);
    return user;
  }

  Future<Map<String, dynamic>> me() async {
    final data = await _request('GET', '/me');
    final user = data['user'] as Map<String, dynamic>;
    _user = user;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userKey, jsonEncode(user));
    return user;
  }

  Future<void> logout() async {
    try {
      await _request('POST', '/auth/logout');
    } catch (_) {
      // Ignore network error on logout
    } finally {
      await clearSession();
    }
  }

  Future<Map<String, dynamic>> dashboard() => _request('GET', '/dashboard');

  Future<List<dynamic>> categories() async {
    final data = await _request('GET', '/categories');
    return (data['data'] as List<dynamic>?) ?? [];
  }

  Future<Map<String, dynamic>> weapons({
    String search = '',
    int? categoryId,
    int page = 1,
  }) {
    final q = <String, String>{'page': '$page', 'per_page': '20'};
    if (search.trim().isNotEmpty) q['search'] = search.trim();
    if (categoryId != null) q['category_id'] = '$categoryId';
    return _request('GET', '/weapons', query: q);
  }

  Future<Map<String, dynamic>> weaponDetail(int weaponId, {String search = '', String? status, int page = 1}) {
    final q = <String, String>{'page': '$page', 'per_page': '30'};
    if (search.trim().isNotEmpty) q['search'] = search.trim();
    if (status != null && status.isNotEmpty) q['status'] = status;
    return _request('GET', '/weapons/$weaponId', query: q);
  }

  Future<Map<String, dynamic>> histories({String? type, String search = '', int page = 1}) {
    final q = <String, String>{'page': '$page', 'per_page': '20'};
    if (type != null && type.isNotEmpty) q['type'] = type;
    if (search.trim().isNotEmpty) q['search'] = search.trim();
    return _request('GET', '/histories', query: q);
  }

  Future<Map<String, dynamic>> notificationsFeed({int afterId = 0}) {
    return _request('GET', '/notifications/feed', query: {'after_id': '$afterId'});
  }

  Future<Map<String, dynamic>> lookupUnit(String code, String mode) async {
    final data = await _request('GET', '/units/lookup', query: {
      'code': code.trim(),
      'mode': mode,
    });
    return data['unit'] as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> checkout({
    required String unitCode,
    required String borrowerName,
    String? borrowerUnit,
    String? notes,
    required String idempotencyKey,
  }) {
    return _request('POST', '/transactions/checkout', body: {
      'unit_code': unitCode.trim(),
      'borrower_name': borrowerName.trim(),
      'borrower_unit': borrowerUnit?.trim(),
      'notes': notes?.trim(),
      'idempotency_key': idempotencyKey,
    });
  }

  Future<Map<String, dynamic>> checkin({
    required String unitCode,
    String? notes,
    required String idempotencyKey,
  }) {
    return _request('POST', '/transactions/checkin', body: {
      'unit_code': unitCode.trim(),
      'notes': notes?.trim(),
      'idempotency_key': idempotencyKey,
    });
  }
}
