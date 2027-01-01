import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';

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
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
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
                    prefixIcon: Icon(Icons.search_rounded, size: 19),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                width: 138,
                child: ArmoryBottomSheetPicker<String?>(
                  title: 'Filter Aktivitas',
                  selectedValue: _typeFilter,
                  icon: Icons.filter_list_rounded,
                  options: const [
                    ArmoryPickerOption(value: null, label: 'Semua'),
                    ArmoryPickerOption(value: 'pinjam', label: 'Pinjam'),
                    ArmoryPickerOption(value: 'kembali', label: 'Kembali'),
                    ArmoryPickerOption(value: 'masuk', label: 'Masuk'),
                    ArmoryPickerOption(value: 'keluar', label: 'Keluar'),
                  ],
                  onSelected: (v) {
                    setState(() => _typeFilter = v);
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
                              onPressed: () => _load(page: _page),
                            ),
                          ],
                        ),
                      ),
                    )
                  : _items.isEmpty
                      ? const Center(child: Text('Belum ada catatan riwayat.'))
                      : RefreshIndicator(
                          onRefresh: () => _load(page: _page),
                          child: ListView.separated(
                            padding: const EdgeInsets.fromLTRB(16, 2, 16, 18),
                            itemCount: _items.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 14),
                            itemBuilder: (context, idx) => _buildHistoryCard(_items[idx] as Map<String, dynamic>),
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
                    onPressed: _page > 1 ? () => _load(page: _page - 1) : null,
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
                    onPressed: _page < _lastPage ? () => _load(page: _page + 1) : null,
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }

  Widget _buildHistoryCard(Map<String, dynamic> h) {
    final type = (h['type'] as String?) ?? 'masuk';
    final isOut = type == 'keluar' || type == 'pinjam';
    final isReturn = type == 'kembali';
    final badgeBg = isOut
        ? ArmoryTheme.amberSoft
        : isReturn
            ? ArmoryTheme.blueSoft
            : ArmoryTheme.greenSoft;
    final badgeFg = isOut
        ? ArmoryTheme.amber
        : isReturn
            ? ArmoryTheme.blue
            : ArmoryTheme.green;

    final imgUrl = h['weapon_image_url'] as String?;
    final custody = (h['custody'] as Map<String, dynamic>?) ?? {};

    final checkedOutBy = custody['checked_out_by'] as String?;
    final checkedOutAt = custody['checked_out_at'] as String?;
    final borrowerName = custody['borrower_name'] as String?;
    final borrowerUnit = custody['borrower_unit'] as String?;
    final returnedBy = custody['returned_by'] as String?;
    final checkedInBy = custody['checked_in_by'] as String?;
    final checkedInAt = custody['checked_in_at'] as String?;

    final hasCustodyChain = isOut || isReturn || checkedOutBy != null || borrowerName != null;

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: ArmoryTheme.softShadow,
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 78,
                height: 56,
                decoration: BoxDecoration(
                  color: ArmoryTheme.canvas,
                  borderRadius: BorderRadius.circular(14),
                ),
                padding: const EdgeInsets.all(6),
                child: imgUrl != null
                    ? Image.network(
                        imgUrl,
                        fit: BoxFit.contain,
                        errorBuilder: (_, _, _) => const Icon(Icons.gps_fixed, size: 22, color: ArmoryTheme.textMuted),
                      )
                    : const Icon(Icons.gps_fixed, size: 22, color: ArmoryTheme.textMuted),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                          decoration: BoxDecoration(color: badgeBg, borderRadius: BorderRadius.circular(20)),
                          child: Text(
                            type.toUpperCase(),
                            style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: badgeFg),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            (h['occurred_at'] as String?) ?? '-',
                            textAlign: TextAlign.right,
                            style: const TextStyle(fontSize: 11.5, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      (h['weapon_name'] as String?) ?? '-',
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15, color: ArmoryTheme.navy),
                    ),
                    const SizedBox(height: 3),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                      decoration: BoxDecoration(color: ArmoryTheme.canvas, borderRadius: BorderRadius.circular(8)),
                      child: Text(
                        (h['unit_code'] as String?) ?? '-',
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 12, fontWeight: FontWeight.w700, color: ArmoryTheme.navy),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: ArmoryTheme.surfaceAlt,
              borderRadius: BorderRadius.circular(14),
            ),
            child: hasCustodyChain
                ? Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'PENANGGUNG JAWAB & WAKTU',
                        style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: ArmoryTheme.textMuted, letterSpacing: 0.5),
                      ),
                      const SizedBox(height: 8),
                      _custodyLine(
                        icon: Icons.qr_code_scanner,
                        color: ArmoryTheme.orange,
                        label: 'Scan Keluar',
                        value: checkedOutBy ?? '-',
                        time: checkedOutAt,
                      ),
                      const SizedBox(height: 8),
                      _custodyLine(
                        icon: Icons.person_pin_circle_outlined,
                        color: ArmoryTheme.amber,
                        label: 'Membawa',
                        value: borrowerName != null
                            ? (borrowerUnit != null && borrowerUnit.isNotEmpty ? '$borrowerName ($borrowerUnit)' : borrowerName)
                            : '-',
                      ),
                      const SizedBox(height: 8),
                      _custodyLine(
                        icon: Icons.assignment_return_outlined,
                        color: ArmoryTheme.blue,
                        label: 'Mengembalikan',
                        value: returnedBy ?? 'Belum dikembalikan',
                      ),
                      const SizedBox(height: 8),
                      _custodyLine(
                        icon: Icons.verified_user_outlined,
                        color: ArmoryTheme.green,
                        label: 'Scan Kembali',
                        value: checkedInBy ?? 'Menunggu scan kembali',
                        time: checkedInAt,
                      ),
                    ],
                  )
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _custodyLine(
                        icon: Icons.inventory_2_outlined,
                        color: ArmoryTheme.green,
                        label: 'Dicatat Oleh',
                        value: checkedInBy ?? (h['operator_name'] as String?) ?? 'Sistem',
                        time: checkedInAt,
                      ),
                      if ((h['notes'] as String?)?.isNotEmpty == true) ...[
                        const SizedBox(height: 6),
                        Text(
                          h['notes'] as String,
                          style: const TextStyle(fontSize: 12.5, color: ArmoryTheme.textMuted),
                        ),
                      ],
                    ],
                  ),
          ),
        ],
      ),
    );
  }

  Widget _custodyLine({
    required IconData icon,
    required Color color,
    required String label,
    required String value,
    String? time,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 1),
          child: Icon(icon, size: 15, color: color),
        ),
        const SizedBox(width: 8),
        SizedBox(
          width: 96,
          child: Text(
            label,
            style: const TextStyle(fontSize: 12, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600),
          ),
        ),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                value,
                style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: ArmoryTheme.navy),
              ),
              if (time != null && time.isNotEmpty)
                Text(
                  time,
                  style: const TextStyle(fontSize: 11, color: ArmoryTheme.textMuted),
                ),
            ],
          ),
        ),
      ],
    );
  }
}
