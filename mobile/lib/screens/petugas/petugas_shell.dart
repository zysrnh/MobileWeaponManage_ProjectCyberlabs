import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';
import '../shared/history_screen.dart';
import '../shared/profile_screen.dart';
import '../shared/stock_browser_screen.dart';
import 'qr_scanner_screen.dart';

class PetugasShell extends StatefulWidget {
  final Map<String, dynamic> user;
  final void Function(Map<String, dynamic> updated) onUserUpdated;
  final VoidCallback onLoggedOut;

  const PetugasShell({
    super.key,
    required this.user,
    required this.onUserUpdated,
    required this.onLoggedOut,
  });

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

  @override
  Widget build(BuildContext context) {
    final subtitles = [
      'Petugas Scan Gudang',
      'Katalog & Ketersediaan',
      'Jejak Keluar / Masuk',
      'Pengaturan Akun',
    ];
    final titles = [
      (widget.user['name'] as String?) ?? 'Petugas Scan',
      'Cek Stok Senjata',
      'Riwayat Transaksi',
      'Profil Saya',
    ];

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            ArmoryUserHeader(
              user: widget.user,
              subtitle: subtitles[_tab],
              onAvatarTap: () => setState(() => _tab = 3),
              trailing: _tab == 0
                  ? Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: ArmoryTheme.softShadow,
                      ),
                      child: const Text(
                        ArmoryTheme.appVersion,
                        style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                      ),
                    )
                  : null,
            ),
            if (_tab != 0)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    titles[_tab],
                    style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                  ),
                ),
              ),
            Expanded(
              child: IndexedStack(
                index: _tab,
                children: [
                  _buildHomeTab(),
                  const StockBrowserScreen(),
                  const HistoryScreen(),
                  ProfileScreen(
                    user: widget.user,
                    onUserUpdated: widget.onUserUpdated,
                    onLoggedOut: widget.onLoggedOut,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: ArmoryFloatingNav(
        currentIndex: _tab,
        onChanged: (i) => setState(() => _tab = i),
        items: const [
          ArmoryNavItem(icon: Icons.qr_code_scanner_outlined, activeIcon: Icons.qr_code_scanner, label: 'Scan'),
          ArmoryNavItem(icon: Icons.inventory_2_outlined, activeIcon: Icons.inventory_2, label: 'Stok'),
          ArmoryNavItem(icon: Icons.history_outlined, activeIcon: Icons.history, label: 'Riwayat'),
          ArmoryNavItem(icon: Icons.person_outline, activeIcon: Icons.person, label: 'Profil'),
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
        padding: const EdgeInsets.fromLTRB(16, 6, 16, 20),
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: ArmoryTheme.navy,
              borderRadius: BorderRadius.circular(24),
              boxShadow: ArmoryTheme.softShadow,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'SCAN TRANSAKSI QR',
                  style: TextStyle(color: ArmoryTheme.orange, fontSize: 11.5, fontWeight: FontWeight.w800, letterSpacing: 0.8),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Pilih arah transaksi unit sebelum memindai label QR.',
                  style: TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w700, height: 1.3),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: ArmoryButton(
                        label: 'Keluar',
                        icon: Icons.upload_rounded,
                        backgroundColor: ArmoryTheme.orange,
                        onPressed: () => _openScanner('checkout'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: ArmoryButton(
                        label: 'Masuk',
                        icon: Icons.download_rounded,
                        backgroundColor: Colors.white,
                        foregroundColor: ArmoryTheme.navy,
                        onPressed: () => _openScanner('checkin'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          if (_loadingDash)
            const Padding(padding: EdgeInsets.all(24), child: Center(child: CircularProgressIndicator()))
          else ...[
            Row(
              children: [
                _metricCard('Tersedia', (stats['tersedia'] as int?) ?? 0, ArmoryTheme.green),
                const SizedBox(width: 10),
                _metricCard('Keluar', (stats['sedang_keluar'] as int?) ?? 0, ArmoryTheme.amber),
                const SizedBox(width: 10),
                _metricCard('Hari Ini', (stats['transaksi_hari_ini'] as int?) ?? 0, ArmoryTheme.navy),
              ],
            ),
            const SizedBox(height: 18),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Aktivitas Terbaru',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                ),
                TextButton(
                  onPressed: () => setState(() => _tab = 2),
                  child: const Text('Lihat Semua', style: TextStyle(fontWeight: FontWeight.w700, color: ArmoryTheme.orange)),
                ),
              ],
            ),
            const SizedBox(height: 6),
            ...recent.map((item) {
              final h = item as Map<String, dynamic>;
              final isOut = h['type'] == 'keluar' || h['type'] == 'pinjam';
              final imgUrl = h['weapon_image_url'] as String?;
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  boxShadow: ArmoryTheme.softShadow,
                ),
                padding: const EdgeInsets.all(12),
                child: Row(
                  children: [
                    Container(
                      width: 58,
                      height: 44,
                      decoration: BoxDecoration(color: ArmoryTheme.canvas, borderRadius: BorderRadius.circular(12)),
                      padding: const EdgeInsets.all(5),
                      child: imgUrl != null
                          ? Image.network(imgUrl, fit: BoxFit.contain)
                          : const Icon(Icons.gps_fixed, size: 18, color: ArmoryTheme.textMuted),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${h['weapon_name']}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14, color: ArmoryTheme.navy),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${h['unit_code']} • ${h['occurred_at']}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 12, color: ArmoryTheme.textMuted),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                      decoration: BoxDecoration(
                        color: isOut ? ArmoryTheme.amberSoft : ArmoryTheme.greenSoft,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        ((h['type'] as String?) ?? '').toUpperCase(),
                        style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: isOut ? ArmoryTheme.amber : ArmoryTheme.green),
                      ),
                    ),
                  ],
                ),
              );
            }),
          ],
        ],
      ),
    );
  }

  Widget _metricCard(String label, int val, Color color) {
    return Expanded(
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(18),
          boxShadow: ArmoryTheme.softShadow,
        ),
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 11.5, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600)),
            const SizedBox(height: 4),
            Text(
              ArmoryTheme.formatNumber(val),
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: color),
            ),
          ],
        ),
      ),
    );
  }
}
