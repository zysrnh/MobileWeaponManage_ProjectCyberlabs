import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import 'weapon_detail_screen.dart';

class StockBrowserScreen extends StatefulWidget {
  const StockBrowserScreen({super.key});

  @override
  State<StockBrowserScreen> createState() => _StockBrowserScreenState();
}

class _StockBrowserScreenState extends State<StockBrowserScreen> {
  final _searchCtrl = TextEditingController();
  Timer? _debounce;

  List<dynamic> _categories = [];
  List<dynamic> _weapons = [];
  int? _selectedCategoryId;
  int _page = 1;
  int _lastPage = 1;
  int _total = 0;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadInitial();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadInitial() async {
    try {
      final cats = await ApiClient.instance.categories();
      if (mounted) setState(() => _categories = cats);
    } catch (_) {}
    await _loadWeapons(page: 1);
  }

  Future<void> _loadWeapons({required int page}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await ApiClient.instance.weapons(
        search: _searchCtrl.text,
        categoryId: _selectedCategoryId,
        page: page,
      );
      if (!mounted) return;
      final meta = (res['meta'] as Map<String, dynamic>?) ?? {};
      setState(() {
        _weapons = (res['data'] as List<dynamic>?) ?? [];
        _page = (meta['current_page'] as int?) ?? 1;
        _lastPage = (meta['last_page'] as int?) ?? 1;
        _total = (meta['total'] as int?) ?? _weapons.length;
      });
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _onSearchChanged(String _) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 350), () {
      _loadWeapons(page: 1);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          color: Colors.white,
          padding: const EdgeInsets.all(12),
          child: Column(
            children: [
              TextField(
                controller: _searchCtrl,
                onChanged: _onSearchChanged,
                decoration: InputDecoration(
                  hintText: 'Cari nama atau kode senjata...',
                  prefixIcon: const Icon(Icons.search, size: 20),
                  suffixIcon: _searchCtrl.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.close, size: 18),
                          onPressed: () {
                            _searchCtrl.clear();
                            _loadWeapons(page: 1);
                          },
                        )
                      : null,
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<int?>(
                      initialValue: _selectedCategoryId,
                      isExpanded: true,
                      decoration: const InputDecoration(
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      items: [
                        DropdownMenuItem<int?>(
                          value: null,
                          child: Text('Semua Kategori (${_categories.length})', overflow: TextOverflow.ellipsis),
                        ),
                        ..._categories.map((c) => DropdownMenuItem<int?>(
                              value: c['id'] as int,
                              child: Text(
                                '${c['name']} (${c['weapons_count']})',
                                overflow: TextOverflow.ellipsis,
                              ),
                            )),
                      ],
                      onChanged: (val) {
                        setState(() => _selectedCategoryId = val);
                        _loadWeapons(page: 1);
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
                    decoration: BoxDecoration(
                      color: ArmoryTheme.navy,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      '$_total Jenis',
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 12),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const Divider(height: 1, color: ArmoryTheme.border),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(_error!, textAlign: TextAlign.center),
                            const SizedBox(height: 12),
                            ElevatedButton(
                              onPressed: () => _loadWeapons(page: _page),
                              child: const Text('Coba Lagi'),
                            ),
                          ],
                        ),
                      ),
                    )
                  : _weapons.isEmpty
                      ? const Center(child: Text('Data senjata tidak ditemukan.'))
                      : RefreshIndicator(
                          onRefresh: () => _loadWeapons(page: _page),
                          child: ListView.separated(
                            padding: const EdgeInsets.all(12),
                            itemCount: _weapons.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 10),
                            itemBuilder: (context, idx) {
                              final w = _weapons[idx] as Map<String, dynamic>;
                              final imgUrl = w['image_url'] as String?;
                              final total = (w['total_units'] as int?) ?? 0;
                              final avail = (w['available_units'] as int?) ?? 0;
                              final out = (w['out_units'] as int?) ?? 0;

                              return InkWell(
                                onTap: () {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                      builder: (_) => WeaponDetailScreen(
                                        weaponId: w['id'] as int,
                                        weaponName: w['name'] as String,
                                      ),
                                    ),
                                  );
                                },
                                child: Card(
                                  child: Padding(
                                    padding: const EdgeInsets.all(12),
                                    child: Row(
                                      children: [
                                        Container(
                                          width: 84,
                                          height: 58,
                                          decoration: BoxDecoration(
                                            color: ArmoryTheme.bg,
                                            borderRadius: BorderRadius.circular(4),
                                            border: Border.all(color: ArmoryTheme.border),
                                          ),
                                          padding: const EdgeInsets.all(4),
                                          child: imgUrl != null
                                              ? Image.network(imgUrl, fit: BoxFit.contain)
                                              : const Icon(Icons.gps_fixed, color: ArmoryTheme.textMuted),
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                (w['category']?['name'] as String?) ?? '-',
                                                style: const TextStyle(
                                                  fontSize: 10.5,
                                                  fontWeight: FontWeight.w700,
                                                  color: ArmoryTheme.orange,
                                                ),
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                              const SizedBox(height: 2),
                                              Text(
                                                w['name'] as String,
                                                style: const TextStyle(
                                                  fontSize: 14,
                                                  fontWeight: FontWeight.w800,
                                                  color: ArmoryTheme.navy,
                                                ),
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                              const SizedBox(height: 6),
                                              Row(
                                                children: [
                                                  _statTag('Total: ${ArmoryTheme.formatNumber(total)}', ArmoryTheme.navy),
                                                  const SizedBox(width: 6),
                                                  _statTag('Ada: ${ArmoryTheme.formatNumber(avail)}', ArmoryTheme.green),
                                                  if (out > 0) ...[
                                                    const SizedBox(width: 6),
                                                    _statTag('Keluar: $out', ArmoryTheme.amber),
                                                  ],
                                                ],
                                              ),
                                            ],
                                          ),
                                        ),
                                        const Icon(Icons.chevron_right, color: ArmoryTheme.textMuted),
                                      ],
                                    ),
                                  ),
                                ),
                              );
                            },
                          ),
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
                  onPressed: _page > 1 ? () => _loadWeapons(page: _page - 1) : null,
                  child: const Text('Sebelumnya'),
                ),
                Text('Halaman $_page / $_lastPage', style: const TextStyle(fontWeight: FontWeight.w700)),
                OutlinedButton(
                  onPressed: _page < _lastPage ? () => _loadWeapons(page: _page + 1) : null,
                  child: const Text('Berikutnya'),
                ),
              ],
            ),
          ),
      ],
    );
  }

  Widget _statTag(String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(3),
      ),
      child: Text(
        label,
        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: color),
      ),
    );
  }
}
