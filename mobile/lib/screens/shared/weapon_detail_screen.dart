import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';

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
              margin: const EdgeInsets.fromLTRB(16, 4, 16, 12),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                boxShadow: ArmoryTheme.softShadow,
              ),
              child: Row(
                children: [
                  Container(
                    width: 96,
                    height: 66,
                    decoration: BoxDecoration(
                      color: ArmoryTheme.canvas,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    padding: const EdgeInsets.all(6),
                    child: w['image_url'] != null
                        ? Image.network(w['image_url'] as String, fit: BoxFit.contain)
                        : const Icon(Icons.gps_fixed),
                  ),
                  const SizedBox(width: 14),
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
                          style: const TextStyle(fontSize: 15.5, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Total: ${w['total_units']}  •  Ada: ${w['available_units']}  •  Keluar: ${w['out_units']}',
                          style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: ArmoryTheme.textMuted),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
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
                      prefixIcon: Icon(Icons.search_rounded, size: 19),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                SizedBox(
                  width: 138,
                  child: ArmoryBottomSheetPicker<String?>(
                    title: 'Status Unit',
                    selectedValue: _statusFilter,
                    icon: Icons.filter_alt_outlined,
                    options: const [
                      ArmoryPickerOption(value: null, label: 'Semua Status'),
                      ArmoryPickerOption(value: 'tersedia', label: 'Tersedia'),
                      ArmoryPickerOption(value: 'keluar', label: 'Keluar'),
                    ],
                    onSelected: (v) {
                      setState(() => _statusFilter = v);
                      _load(page: 1);
                    },
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _error != null
                    ? Center(child: Text(_error!))
                    : _units.isEmpty
                        ? const Center(child: Text('Tidak ada unit ditemukan.'))
                        : ListView.separated(
                            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                            itemCount: _units.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 10),
                            itemBuilder: (context, idx) {
                              final u = _units[idx] as Map<String, dynamic>;
                              final isOut = u['status'] == 'keluar';
                              return Container(
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(18),
                                  boxShadow: ArmoryTheme.softShadow,
                                ),
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 40,
                                      height: 40,
                                      decoration: BoxDecoration(
                                        color: ArmoryTheme.canvas,
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                      child: Icon(Icons.qr_code_2, color: isOut ? ArmoryTheme.amber : ArmoryTheme.navy),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            u['code'] as String,
                                            style: const TextStyle(
                                              fontWeight: FontWeight.w800,
                                              fontFamily: 'monospace',
                                              fontSize: 14.5,
                                              color: ArmoryTheme.navy,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            'Terakhir: ${u['last_transaction_at'] ?? '-'}',
                                            style: const TextStyle(fontSize: 12, color: ArmoryTheme.textMuted),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                                      decoration: BoxDecoration(
                                        color: isOut ? ArmoryTheme.amberSoft : ArmoryTheme.greenSoft,
                                        borderRadius: BorderRadius.circular(20),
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
                                  ],
                                ),
                              );
                            },
                          ),
          ),
          if (_lastPage > 1)
            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    SizedBox(
                      width: 120,
                      child: ArmoryButton(
                        label: 'Prev',
                        height: 42,
                        backgroundColor: Colors.white,
                        foregroundColor: ArmoryTheme.navy,
                        borderColor: ArmoryTheme.border,
                        onPressed: _page > 1 ? () => _load(page: _page - 1) : null,
                      ),
                    ),
                    Text('$_page / $_lastPage', style: const TextStyle(fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
                    SizedBox(
                      width: 120,
                      child: ArmoryButton(
                        label: 'Next',
                        height: 42,
                        backgroundColor: Colors.white,
                        foregroundColor: ArmoryTheme.navy,
                        borderColor: ArmoryTheme.border,
                        onPressed: _page < _lastPage ? () => _load(page: _page + 1) : null,
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
