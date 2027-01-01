import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../shared/history_screen.dart';
import '../shared/stock_browser_screen.dart';
import 'qr_scanner_screen.dart';

class PetugasShell extends StatefulWidget {
  final Map<String, dynamic> user;
  final VoidCallback onLoggedOut;

  const PetugasShell({super.key, required this.user, required this.onLoggedOut});

  @override
  State<PetugasShell> createState() => _PetugasShellState();
}

class _PetugasShellState extends State<PetugasShell> {
  int _tab = 0;
  Map<String, dynamic>? _dashboard;
  bool _loadingDash = true;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    setState(() => _loadingDash = true);
    try {
      final res = await ApiClient.instance.dashboard();
      if (mounted) setState(() => _dashboard = res);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loadingDash = false);
    }
  }

  Future<void> _openScanner(String mode) async {
    final changed = await Navigator.push<bool>(
      context,
      MaterialPageRoute(builder: (_) => QrScannerScreen(mode: mode)),
    );
    if (changed == true) {
      _loadDashboard();
    }
  }

  Future<void> _logout() async {
    await ApiClient.instance.logout();
    widget.onLoggedOut();
  }

  @override
  Widget build(BuildContext context) {
    final titles = ['SCANNER PETUGAS', 'CEK STOK SENJATA', 'RIWAYAT TRANSAKSI', 'PROFIL AKUN'];

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[_tab]),
        actions: [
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
          _buildHomeTab(),
          const StockBrowserScreen(),
          const HistoryScreen(),
          _buildProfileTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        backgroundColor: Colors.white,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.qr_code_scanner), label: 'Scan'),
          NavigationDestination(icon: Icon(Icons.inventory_2_outlined), label: 'Cek Stok'),
          NavigationDestination(icon: Icon(Icons.history), label: 'Riwayat'),
          NavigationDestination(icon: Icon(Icons.person_outline), label: 'Profil'),
        ],
      ),
    );
  }

  Widget _buildHomeTab() {
    final stats = (_dashboard?['stats'] as Map<String, dynamic>?) ?? {};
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
                  'PETUGAS GUDANG • ${(widget.user['name'] as String?) ?? '-'}',
                  style: const TextStyle(color: ArmoryTheme.orange, fontSize: 11, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Pilih Arah Transaksi QR',
                  style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => _openScanner('checkout'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: ArmoryTheme.orange,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                        ),
                        icon: const Icon(Icons.upload_outlined),
                        label: const Text('BARANG KELUAR'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => _openScanner('checkin'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: ArmoryTheme.green,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                        ),
                        icon: const Icon(Icons.download_outlined),
                        label: const Text('BARANG MASUK'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          if (_loadingDash)
            const Padding(padding: EdgeInsets.all(20), child: Center(child: CircularProgressIndicator()))
          else ...[
            Row(
              children: [
                _miniStat('Tersedia', (stats['tersedia'] as int?) ?? 0, ArmoryTheme.green),
                const SizedBox(width: 8),
                _miniStat('Keluar', (stats['sedang_keluar'] as int?) ?? 0, ArmoryTheme.amber),
                const SizedBox(width: 8),
                _miniStat('Hari Ini', (stats['transaksi_hari_ini'] as int?) ?? 0, ArmoryTheme.navy),
              ],
            ),
            const SizedBox(height: 16),
            const Text(
              'AKTIVITAS TERBARU',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: ArmoryTheme.textMuted),
            ),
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
        ],
      ),
    );
  }

  Widget _miniStat(String label, int val, Color color) {
    return Expanded(
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(fontSize: 11, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600)),
              const SizedBox(height: 4),
              Text(
                ArmoryTheme.formatNumber(val),
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: color),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildProfileTab() {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('INFORMASI AKUN', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: ArmoryTheme.orange)),
                  const SizedBox(height: 8),
                  Text((widget.user['name'] as String?) ?? '-', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  Text((widget.user['email'] as String?) ?? '-', style: const TextStyle(color: ArmoryTheme.textMuted)),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: ArmoryTheme.orangeSoft, borderRadius: BorderRadius.circular(3)),
                    child: Text(
                      'ROLE: ${((widget.user['role'] as String?) ?? '-').toUpperCase()}',
                      style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: ArmoryTheme.orange),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: _logout,
            style: ElevatedButton.styleFrom(backgroundColor: ArmoryTheme.red, foregroundColor: Colors.white),
            icon: const Icon(Icons.logout),
            label: const Text('Keluar dari Aplikasi'),
          ),
        ],
      ),
    );
  }
}
