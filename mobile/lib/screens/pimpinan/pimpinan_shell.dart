import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/notification_service.dart';
import '../../core/theme.dart';
import '../shared/history_screen.dart';
import '../shared/stock_browser_screen.dart';

class PimpinanShell extends StatefulWidget {
  final Map<String, dynamic> user;
  final VoidCallback onLoggedOut;

  const PimpinanShell({super.key, required this.user, required this.onLoggedOut});

  @override
  State<PimpinanShell> createState() => _PimpinanShellState();
}

class _PimpinanShellState extends State<PimpinanShell> {
  int _tab = 0;
  Map<String, dynamic>? _dashboard;
  bool _loading = true;
  bool _soundEnabled = true;

  @override
  void initState() {
    super.initState();
    _soundEnabled = NotificationService.instance.soundEnabled;
    _loadDashboard();
    NotificationService.instance.startPolling(onAlerts: (_) {
      if (mounted) _loadDashboard();
    });
  }

  @override
  void dispose() {
    NotificationService.instance.stopPolling();
    super.dispose();
  }

  Future<void> _loadDashboard() async {
    try {
      final res = await ApiClient.instance.dashboard();
      if (mounted) setState(() => _dashboard = res);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _logout() async {
    NotificationService.instance.stopPolling();
    await ApiClient.instance.logout();
    widget.onLoggedOut();
  }

  @override
  Widget build(BuildContext context) {
    final titles = ['MONITORING PIMPINAN', 'STOK SENJATA', 'RIWAYAT TRANSAKSI', 'NOTIFIKASI & AKUN'];

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[_tab]),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_active_outlined),
            tooltip: 'Tes Suara Notifikasi',
            onPressed: () => NotificationService.instance.testAlert(),
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Keluar',
            onPressed: _logout,
          ),
        ],
      ),
      body: IndexedStack(
        index: _tab,
        children: [
          _buildDashboardTab(),
          const StockBrowserScreen(),
          const HistoryScreen(),
          _buildSettingsTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        backgroundColor: Colors.white,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard_outlined), label: 'Dashboard'),
          NavigationDestination(icon: Icon(Icons.inventory_2_outlined), label: 'Stok'),
          NavigationDestination(icon: Icon(Icons.history), label: 'Riwayat'),
          NavigationDestination(icon: Icon(Icons.tune), label: 'Notifikasi'),
        ],
      ),
    );
  }

  Widget _buildDashboardTab() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    final stats = (_dashboard?['stats'] as Map<String, dynamic>?) ?? {};
    final cats = (_dashboard?['top_categories'] as List<dynamic>?) ?? [];
    final recent = (_dashboard?['recent_histories'] as List<dynamic>?) ?? [];

    return RefreshIndicator(
      onRefresh: _loadDashboard,
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: ArmoryTheme.navy,
              borderRadius: BorderRadius.circular(4),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'PEMANTAUAN REAL-TIME • ${(widget.user['name'] as String?) ?? '-'}',
                  style: const TextStyle(color: ArmoryTheme.orange, fontSize: 11, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 4),
                Text(
                  '${ArmoryTheme.formatNumber((stats['jenis_count'] as int?) ?? 0)} JENIS SENJATA',
                  style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 2),
                Text(
                  '${stats['kategori_count'] ?? 0} kategori • ${ArmoryTheme.formatNumber((stats['total_unit'] as int?) ?? 0)} unit terdaftar',
                  style: const TextStyle(color: Colors.white70, fontSize: 12.5),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 2.1,
            children: [
              _statCard('Total Unit', (stats['total_unit'] as int?) ?? 0, ArmoryTheme.navy),
              _statCard('Tersedia', (stats['tersedia'] as int?) ?? 0, ArmoryTheme.green),
              _statCard('Sedang Keluar', (stats['sedang_keluar'] as int?) ?? 0, ArmoryTheme.amber),
              _statCard('Transaksi Hari Ini', (stats['transaksi_hari_ini'] as int?) ?? 0, ArmoryTheme.orange),
            ],
          ),
          const SizedBox(height: 16),
          const Text('KATEGORI UTAMA', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: ArmoryTheme.textMuted)),
          const SizedBox(height: 8),
          Card(
            child: Column(
              children: cats.map((c) {
                final cat = c as Map<String, dynamic>;
                return ListTile(
                  dense: true,
                  title: Text((cat['name'] as String?) ?? '-', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                  trailing: Text('${cat['weapons_count'] ?? 0} jenis', style: const TextStyle(fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 16),
          const Text('RIWAYAT TERBARU', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: ArmoryTheme.textMuted)),
          const SizedBox(height: 8),
          ...recent.map((item) {
            final h = item as Map<String, dynamic>;
            final isOut = h['type'] == 'keluar' || h['type'] == 'pinjam';
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Card(
                child: ListTile(
                  dense: true,
                  title: Text('${h['weapon_name']} (${h['unit_code']})', style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text('${h['occurred_at']} • ${h['borrower_name'] ?? h['notes'] ?? '-'}'),
                  trailing: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                    decoration: BoxDecoration(
                      color: isOut ? ArmoryTheme.amberSoft : ArmoryTheme.greenSoft,
                      borderRadius: BorderRadius.circular(3),
                    ),
                    child: Text(
                      ((h['type'] as String?) ?? '').toUpperCase(),
                      style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: isOut ? ArmoryTheme.amber : ArmoryTheme.green),
                    ),
                  ),
                ),
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _statCard(String label, int value, Color color) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(label, style: const TextStyle(fontSize: 11.5, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600)),
            const SizedBox(height: 2),
            Text(ArmoryTheme.formatNumber(value), style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: color)),
          ],
        ),
      ),
    );
  }

  Widget _buildSettingsTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('AKUN PIMPINAN', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: ArmoryTheme.orange)),
                const SizedBox(height: 8),
                Text((widget.user['name'] as String?) ?? '-', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                Text((widget.user['email'] as String?) ?? '-', style: const TextStyle(color: ArmoryTheme.textMuted)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: SwitchListTile(
            title: const Text('Suara Notifikasi Transaksi', style: TextStyle(fontWeight: FontWeight.w700)),
            subtitle: const Text('Bunyikan notifikasi saat ada senjata keluar atau masuk'),
            value: _soundEnabled,
            onChanged: (v) async {
              await NotificationService.instance.setSoundEnabled(v);
              setState(() => _soundEnabled = v);
            },
          ),
        ),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          onPressed: () => NotificationService.instance.testAlert(),
          icon: const Icon(Icons.volume_up),
          label: const Text('Tes Bunyi Notifikasi Sekarang'),
        ),
        const SizedBox(height: 20),
        ElevatedButton.icon(
          onPressed: _logout,
          style: ElevatedButton.styleFrom(backgroundColor: ArmoryTheme.red, foregroundColor: Colors.white),
          icon: const Icon(Icons.logout),
          label: const Text('Keluar dari Aplikasi'),
        ),
      ],
    );
  }
}
