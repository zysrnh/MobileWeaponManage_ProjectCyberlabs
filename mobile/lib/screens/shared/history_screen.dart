import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  final _searchCtrl = TextEditingController();
  Timer? _debounce;
  String? _typeFilter;
  List<dynamic> _items = [];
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
      final res = await ApiClient.instance.histories(
        type: _typeFilter,
        search: _searchCtrl.text,
        page: page,
      );
      if (!mounted) return;
      final meta = (res['meta'] as Map<String, dynamic>?) ?? {};
      setState(() {
        _items = (res['data'] as List<dynamic>?) ?? [];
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
    return Column(
      children: [
        Container(
          color: Colors.white,
          padding: const EdgeInsets.all(12),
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
                    hintText: 'Cari kode, senjata, peminjam...',
                    prefixIcon: Icon(Icons.search, size: 18),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                width: 125,
                child: DropdownButtonFormField<String?>(
                  initialValue: _typeFilter,
                  decoration: const InputDecoration(contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 10)),
                  items: const [
                    DropdownMenuItem<String?>(value: null, child: Text('Semua')),
                    DropdownMenuItem<String?>(value: 'pinjam', child: Text('Pinjam')),
                    DropdownMenuItem<String?>(value: 'kembali', child: Text('Kembali')),
                    DropdownMenuItem<String?>(value: 'masuk', child: Text('Masuk')),
                    DropdownMenuItem<String?>(value: 'keluar', child: Text('Keluar')),
                  ],
                  onChanged: (v) {
                    setState(() => _typeFilter = v);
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
                  : _items.isEmpty
                      ? const Center(child: Text('Belum ada catatan riwayat.'))
                      : RefreshIndicator(
                          onRefresh: () => _load(page: _page),
                          child: ListView.separated(
                            padding: const EdgeInsets.all(12),
                            itemCount: _items.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 8),
                            itemBuilder: (context, idx) {
                              final h = _items[idx] as Map<String, dynamic>;
                              final type = (h['type'] as String?) ?? 'masuk';
                              final isOut = type == 'keluar' || type == 'pinjam';
                              final badgeBg = isOut ? ArmoryTheme.amberSoft : ArmoryTheme.greenSoft;
                              final badgeFg = isOut ? ArmoryTheme.amber : ArmoryTheme.green;
                              final imgUrl = h['weapon_image_url'] as String?;

                              return Card(
                                child: Padding(
                                  padding: const EdgeInsets.all(10),
                                  child: Row(
                                    children: [
                                      Container(
                                        width: 56,
                                        height: 44,
                                        decoration: BoxDecoration(
                                          color: ArmoryTheme.bg,
                                          borderRadius: BorderRadius.circular(4),
                                          border: Border.all(color: ArmoryTheme.border),
                                        ),
                                        padding: const EdgeInsets.all(3),
                                        child: imgUrl != null
                                            ? Image.network(imgUrl, fit: BoxFit.contain)
                                            : const Icon(Icons.gps_fixed, size: 18),
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Row(
                                              children: [
                                                Expanded(
                                                  child: Text(
                                                    (h['weapon_name'] as String?) ?? '-',
                                                    style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5),
                                                    maxLines: 1,
                                                    overflow: TextOverflow.ellipsis,
                                                  ),
                                                ),
                                                Container(
                                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                                  decoration: BoxDecoration(
                                                    color: badgeBg,
                                                    borderRadius: BorderRadius.circular(3),
                                                  ),
                                                  child: Text(
                                                    type.toUpperCase(),
                                                    style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: badgeFg),
                                                  ),
                                                ),
                                              ],
                                            ),
                                            const SizedBox(height: 2),
                                            Text(
                                              'Kode: ${h['unit_code']} • ${h['occurred_at']}',
                                              style: const TextStyle(fontSize: 11.5, color: ArmoryTheme.textMuted),
                                            ),
                                            if ((h['borrower_name'] as String?)?.isNotEmpty == true)
                                              Text(
                                                'Peminjam: ${h['borrower_name']} (${h['borrower_unit'] ?? '-'})',
                                                style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600),
                                              ),
                                          ],
                                        ),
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
    );
  }
}
