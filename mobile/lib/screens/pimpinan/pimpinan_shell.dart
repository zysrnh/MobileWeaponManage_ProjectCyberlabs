import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/notification_service.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';
import '../shared/history_screen.dart';
import '../shared/profile_screen.dart';
import '../shared/stock_browser_screen.dart';

class PimpinanShell extends StatefulWidget {
  final Map<String, dynamic> user;
  final void Function(Map<String, dynamic> updated) onUserUpdated;
  final VoidCallback onLoggedOut;

  const PimpinanShell({
    super.key,
    required this.user,
    required this.onUserUpdated,
    required this.onLoggedOut,
  });

  @override
  State<PimpinanShell> createState() => _PimpinanShellState();
}

class _PimpinanShellState extends State<PimpinanShell> {
  int _tab = 0;
  Map<String, dynamic>? _dashboard;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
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

  @override
  Widget build(BuildContext context) {
    final subtitles = [
      'Pemantauan Real-Time',
      'Katalog & Ketersediaan',
      'Log Penanggung Jawab',
      'Profil & Notifikasi',
    ];
    final titles = [
      (widget.user['name'] as String?) ?? 'Pimpinan',
      'Stok Senjata',
      'Riwayat Transaksi',
      'Profil & Pengaturan',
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
              trailing: Row(
                children: [
                  GestureDetector(
                    onTap: () => NotificationService.instance.testAlert(),
                    child: Container(
                      width: 42,
                      height: 42,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                        boxShadow: ArmoryTheme.softShadow,
                      ),
                      child: const Icon(Icons.notifications_active_outlined, size: 20, color: ArmoryTheme.navy),
                    ),
                  ),
                ],
              ),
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
                  _buildDashboardTab(),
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
          ArmoryNavItem(icon: Icons.dashboard_outlined, activeIcon: Icons.dashboard, label: 'Beranda'),
          ArmoryNavItem(icon: Icons.inventory_2_outlined, activeIcon: Icons.inventory_2, label: 'Stok'),
          ArmoryNavItem(icon: Icons.history_outlined, activeIcon: Icons.history, label: 'Riwayat'),
          ArmoryNavItem(icon: Icons.person_outline, activeIcon: Icons.person, label: 'Profil'),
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
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(color: ArmoryTheme.orange, borderRadius: BorderRadius.circular(20)),
                      child: const Text(
                        'LIVE • B-16',
                        style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w800),
                      ),
                    ),
                    const Spacer(),
                    const Text(
                      ArmoryTheme.appVersion,
                      style: TextStyle(color: Colors.white70, fontSize: 11.5, fontWeight: FontWeight.w700),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Text(
                  '${ArmoryTheme.formatNumber((stats['jenis_count'] as int?) ?? 0)} Jenis Senjata',
                  style: const TextStyle(color: Colors.white, fontSize: 23, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 4),
                Text(
                  '${stats['kategori_count'] ?? 0} kategori • ${ArmoryTheme.formatNumber((stats['total_unit'] as int?) ?? 0)} pucuk terdaftar',
                  style: const TextStyle(color: Colors.white70, fontSize: 13.5),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.95,
            children: [
              _statCard('Total Unit', (stats['total_unit'] as int?) ?? 0, ArmoryTheme.navy),
              _statCard('Tersedia', (stats['tersedia'] as int?) ?? 0, ArmoryTheme.green),
              _statCard('Sedang Keluar', (stats['sedang_keluar'] as int?) ?? 0, ArmoryTheme.amber),
              _statCard('Transaksi Hari Ini', (stats['transaksi_hari_ini'] as int?) ?? 0, ArmoryTheme.orange),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Kategori Utama', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
              TextButton(
                onPressed: () => setState(() => _tab = 1),
                child: const Text('Buka Stok', style: TextStyle(fontWeight: FontWeight.w700, color: ArmoryTheme.orange)),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              boxShadow: ArmoryTheme.softShadow,
            ),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Column(
              children: cats.map((c) {
                final cat = c as Map<String, dynamic>;
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(
                          (cat['name'] as String?) ?? '-',
                          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: ArmoryTheme.navy),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(color: ArmoryTheme.canvas, borderRadius: BorderRadius.circular(20)),
                        child: Text(
                          '${cat['weapons_count'] ?? 0} jenis',
                          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 11.5, color: ArmoryTheme.navy),
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 18),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Riwayat Terbaru', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
              TextButton(
                onPressed: () => setState(() => _tab = 2),
                child: const Text('Semua Riwayat', style: TextStyle(fontWeight: FontWeight.w700, color: ArmoryTheme.orange)),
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
      ),
    );
  }

  Widget _statCard(String label, int value, Color color) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: ArmoryTheme.softShadow,
      ),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600)),
          const SizedBox(height: 4),
          Text(ArmoryTheme.formatNumber(value), style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: color)),
        ],
      ),
    );
  }
}
