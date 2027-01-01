import 'package:flutter/material.dart';

import 'core/api_client.dart';
import 'core/notification_service.dart';
import 'core/theme.dart';
import 'screens/login_screen.dart';
import 'screens/petugas/petugas_shell.dart';
import 'screens/pimpinan/pimpinan_shell.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiClient.instance.init();
  await NotificationService.instance.init();
  runApp(const ArmorySyncApp());
}

class ArmorySyncApp extends StatelessWidget {
  const ArmorySyncApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ArmorySync',
      debugShowCheckedModeBanner: false,
      theme: ArmoryTheme.theme(),
      home: const _RootGate(),
    );
  }
}

class _RootGate extends StatefulWidget {
  const _RootGate();

  @override
  State<_RootGate> createState() => _RootGateState();
}

class _RootGateState extends State<_RootGate> {
  Map<String, dynamic>? _user;
  bool _checking = true;

  @override
  void initState() {
    super.initState();
    _restoreSession();
  }

  Future<void> _restoreSession() async {
    if (ApiClient.instance.token != null) {
      try {
        final user = await ApiClient.instance.me();
        if (mounted) setState(() => _user = user);
      } catch (_) {
        if (mounted) setState(() => _user = ApiClient.instance.user);
      }
    }
    if (mounted) setState(() => _checking = false);
  }

  @override
  Widget build(BuildContext context) {
    if (_checking) {
      return const Scaffold(
        backgroundColor: ArmoryTheme.navy,
        body: Center(
          child: CircularProgressIndicator(color: ArmoryTheme.orange),
        ),
      );
    }

    if (_user == null) {
      return LoginScreen(onLoggedIn: (user) => setState(() => _user = user));
    }

    final role = (_user!['role'] as String?) ?? '';
    if (role == 'petugas') {
      return PetugasShell(
        user: _user!,
        onLoggedOut: () => setState(() => _user = null),
      );
    }

    return PimpinanShell(
      user: _user!,
      onLoggedOut: () => setState(() => _user = null),
    );
  }
}
