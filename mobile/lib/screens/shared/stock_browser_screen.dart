import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';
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
    _debounce = Timer(const Duration(milliseconds: 350), () => _loadWeapons(page: 1));
  }

  @override
  Widget build(BuildContext context) {
    final categoryOptions = <ArmoryPickerOption<int?>>[
      ArmoryPickerOption<int?>(value: null, label: 'Semua Kategori', badge: '${_categories.length}'),
      ..._categories.map(
        (c) => ArmoryPickerOption<int?>(
          value: c['id'] as int,
          label: (c['name'] as String?) ?? '-',
          badge: '${c['weapons_count'] ?? 0}',
        ),
      ),
    ];

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
          child: Column(
            children: [
              TextField(
                controller: _searchCtrl,
                onChanged: _onSearchChanged,
                decoration: InputDecoration(
                  hintText: 'Cari nama atau kode senjata...',
                  prefixIcon: const Icon(Icons.search_rounded, size: 21),
                  suffixIcon: _searchCtrl.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.close_rounded, size: 18),
                          onPressed: () {
                            _searchCtrl.clear();
                            _loadWeapons(page: 1);
                          },
                        )
                      : null,
                ),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: ArmoryBottomSheetPicker<int?>(
                      title: 'Pilih Kategori Senjata',
                      selectedValue: _selectedCategoryId,
                      options: categoryOptions,
                      icon: Icons.category_outlined,
                      onSelected: (val) {
                        setState(() => _selectedCategoryId = val);
                        _loadWeapons(page: 1);
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    height: 48,
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: ArmoryTheme.navy,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Text(
                      '$_total Jenis',
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 12.5),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(_error!, textAlign: TextAlign.center),
                            const SizedBox(height: 12),
                            ArmoryButton(
                              label: 'Muat Ulang',
                              backgroundColor: ArmoryTheme.navy,
                              onPressed: () => _loadWeapons(page: _page),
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
                            padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
                            itemCount: _weapons.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 12),
                            itemBuilder: (context, idx) {
                              final w = _weapons[idx] as Map<String, dynamic>;
                              final imgUrl = w['image_url'] as String?;
                              final total = (w['total_units'] as int?) ?? 0;
                              final avail = (w['available_units'] as int?) ?? 0;
                              final out = (w['out_units'] as int?) ?? 0;

                              return GestureDetector(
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
                                child: Container(
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(20),
                                    boxShadow: ArmoryTheme.softShadow,
                                  ),
                                  padding: const EdgeInsets.all(14),
                                  child: Row(
                                    children: [
                                      Container(
                                        width: 88,
                                        height: 62,
                                        decoration: BoxDecoration(
                                          color: ArmoryTheme.canvas,
                                          borderRadius: BorderRadius.circular(14),
                                        ),
                                        padding: const EdgeInsets.all(6),
                                        child: imgUrl != null
                                            ? Image.network(imgUrl, fit: BoxFit.contain)
                                            : const Icon(Icons.gps_fixed, color: ArmoryTheme.textMuted),
                                      ),
                                      const SizedBox(width: 14),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              (w['category']?['name'] as String?) ?? '-',
                                              style: const TextStyle(
                                                fontSize: 11,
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
                                                fontSize: 15,
                                                fontWeight: FontWeight.w800,
                                                color: ArmoryTheme.navy,
                                              ),
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                            ),
                                            const SizedBox(height: 8),
                                            Wrap(
                                              spacing: 6,
                                              runSpacing: 4,
                                              children: [
                                                _pill('Total ${ArmoryTheme.formatNumber(total)}', ArmoryTheme.canvas, ArmoryTheme.navy),
                                                _pill('Ada ${ArmoryTheme.formatNumber(avail)}', ArmoryTheme.greenSoft, ArmoryTheme.green),
                                                if (out > 0) _pill('Keluar $out', ArmoryTheme.amberSoft, ArmoryTheme.amber),
                                              ],
                                            ),
                                          ],
                                        ),
                                      ),
                                      const SizedBox(width: 6),
                                      Container(
                                        width: 34,
                                        height: 34,
                                        decoration: BoxDecoration(
                                          color: ArmoryTheme.canvas,
                                          borderRadius: BorderRadius.circular(12),
                                        ),
                                        child: const Icon(Icons.north_east_rounded, size: 17, color: ArmoryTheme.navy),
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
        ),
        if (_lastPage > 1)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                SizedBox(
                  width: 120,
                  child: ArmoryButton(
                    label: 'Prev',
                    height: 40,
                    backgroundColor: Colors.white,
                    foregroundColor: ArmoryTheme.navy,
                    borderColor: ArmoryTheme.border,
                    onPressed: _page > 1 ? () => _loadWeapons(page: _page - 1) : null,
                  ),
                ),
                Text('$_page / $_lastPage', style: const TextStyle(fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
                SizedBox(
                  width: 120,
                  child: ArmoryButton(
                    label: 'Next',
                    height: 40,
                    backgroundColor: Colors.white,
                    foregroundColor: ArmoryTheme.navy,
                    borderColor: ArmoryTheme.border,
                    onPressed: _page < _lastPage ? () => _loadWeapons(page: _page + 1) : null,
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }

  Widget _pill(String label, Color bg, Color fg) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(20)),
      child: Text(label, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: fg)),
    );
  }
}
