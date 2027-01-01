import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';

class WeaponDetailScreen extends StatefulWidget {
  final int weaponId;
  final String weaponName;

  const WeaponDetailScreen({
    super.key,
    required this.weaponId,
    required this.weaponName,
  });

  @override
  State<WeaponDetailScreen> createState() => _WeaponDetailScreenState();
}

class _WeaponDetailScreenState extends State<WeaponDetailScreen> {
  final _searchCtrl = TextEditingController();
  Timer? _debounce;

  Map<String, dynamic>? _weapon;
  List<dynamic> _units = [];
  String? _statusFilter;
  int _page = 1;
  int _lastPage = 1;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load(page: 1);
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _load({required int page}) async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final res = await ApiClient.instance.weaponDetail(
        widget.weaponId,
        search: _searchCtrl.text,
        status: _statusFilter,
        page: page,
      );
      if (!mounted) return;
      final meta = (res['meta'] as Map<String, dynamic>?) ?? {};
      setState(() {
        _weapon = res['weapon'] as Map<String, dynamic>?;
        _units = (res['units'] as List<dynamic>?) ?? [];
        _page = (meta['current_page'] as int?) ?? 1;
        _lastPage = (meta['last_page'] as int?) ?? 1;
      });
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final w = _weapon;

    return Scaffold(
      appBar: AppBar(title: Text(widget.weaponName)),
      body: Column(
        children: [
          if (w != null)
            Container(
              color: Colors.white,
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Container(
                    width: 96,
                    height: 64,
                    decoration: BoxDecoration(
                      color: ArmoryTheme.bg,
                      borderRadius: BorderRadius.circular(4),
                      border: Border.all(color: ArmoryTheme.border),
                    ),
                    padding: const EdgeInsets.all(4),
                    child: w['image_url'] != null
                        ? Image.network(w['image_url'] as String, fit: BoxFit.contain)
                        : const Icon(Icons.gps_fixed),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          (w['category'] as String?) ?? '-',
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: ArmoryTheme.orange),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          w['name'] as String,
                          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Total: ${w['total_units']}  •  Tersedia: ${w['available_units']}  •  Keluar: ${w['out_units']}',
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: ArmoryTheme.textMuted),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          Container(
            color: Colors.white,
            padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _searchCtrl,
                    onChanged: (_) {
                      _debounce?.cancel();
                      _debounce = Timer(const Duration(milliseconds: 350), () => _load(page: 1));
                    },
                    decoration: const InputDecoration(
                      hintText: 'Cari kode unit...',
                      prefixIcon: Icon(Icons.search, size: 18),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                SizedBox(
                  width: 130,
                  child: DropdownButtonFormField<String?>(
                    initialValue: _statusFilter,
                    decoration: const InputDecoration(contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 10)),
                    items: const [
                      DropdownMenuItem<String?>(value: null, child: Text('Semua')),
                      DropdownMenuItem<String?>(value: 'tersedia', child: Text('Tersedia')),
                      DropdownMenuItem<String?>(value: 'keluar', child: Text('Keluar')),
                    ],
                    onChanged: (v) {
                      setState(() => _statusFilter = v);
                      _load(page: 1);
                    },
                  ),
                ),
              ],
            ),
          ),
          const Divider(height: 1, color: ArmoryTheme.border),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _error != null
                    ? Center(child: Text(_error!))
                    : _units.isEmpty
                        ? const Center(child: Text('Tidak ada unit ditemukan.'))
                        : ListView.separated(
                            padding: const EdgeInsets.all(12),
                            itemCount: _units.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 8),
                            itemBuilder: (context, idx) {
                              final u = _units[idx] as Map<String, dynamic>;
                              final isOut = u['status'] == 'keluar';
                              return Card(
                                child: ListTile(
                                  leading: Icon(
                                    Icons.qr_code_2,
                                    color: isOut ? ArmoryTheme.amber : ArmoryTheme.navy,
                                  ),
                                  title: Text(
                                    u['code'] as String,
                                    style: const TextStyle(fontWeight: FontWeight.w800, fontFamily: 'monospace'),
                                  ),
                                  subtitle: Text(
                                    'Transaksi terakhir: ${u['last_transaction_at'] ?? '-'}',
                                    style: const TextStyle(fontSize: 11.5),
                                  ),
                                  trailing: Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: isOut ? ArmoryTheme.amberSoft : ArmoryTheme.greenSoft,
                                      borderRadius: BorderRadius.circular(4),
                                    ),
                                    child: Text(
                                      isOut ? 'KELUAR' : 'TERSEDIA',
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w800,
                                        color: isOut ? ArmoryTheme.amber : ArmoryTheme.green,
                                      ),
                                    ),
                                  ),
                                ),
                              );
                            },
                          ),
          ),
          if (_lastPage > 1)
            Container(
              color: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  OutlinedButton(
                    onPressed: _page > 1 ? () => _load(page: _page - 1) : null,
                    child: const Text('Prev'),
                  ),
                  Text('$_page / $_lastPage', style: const TextStyle(fontWeight: FontWeight.w700)),
                  OutlinedButton(
                    onPressed: _page < _lastPage ? () => _load(page: _page + 1) : null,
                    child: const Text('Next'),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
