import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';

class TransactionConfirmScreen extends StatefulWidget {
  final String mode; // 'checkout' or 'checkin'
  final Map<String, dynamic> unit;

  const TransactionConfirmScreen({
    super.key,
    required this.mode,
    required this.unit,
  });

  @override
  State<TransactionConfirmScreen> createState() => _TransactionConfirmScreenState();
}

class _TransactionConfirmScreenState extends State<TransactionConfirmScreen> {
  final _formKey = GlobalKey<FormState>();
  final _borrowerNameCtrl = TextEditingController();
  final _borrowerUnitCtrl = TextEditingController();
  final _returnerNameCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  late final String _idempotencyKey;

  bool _submitting = false;
  String? _error;
  Map<String, dynamic>? _successResult;

  @override
  void initState() {
    super.initState();
    _idempotencyKey = const Uuid().v4();
    if (widget.mode == 'checkin') {
      _returnerNameCtrl.text = (widget.unit['last_borrower_name'] as String?) ?? '';
    }
  }

  @override
  void dispose() {
    _borrowerNameCtrl.dispose();
    _borrowerUnitCtrl.dispose();
    _returnerNameCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _submitting = true;
      _error = null;
    });

    try {
      final code = widget.unit['code'] as String;
      final res = widget.mode == 'checkout'
          ? await ApiClient.instance.checkout(
              unitCode: code,
              borrowerName: _borrowerNameCtrl.text,
              borrowerUnit: _borrowerUnitCtrl.text,
              notes: _notesCtrl.text,
              idempotencyKey: _idempotencyKey,
            )
          : await ApiClient.instance.checkin(
              unitCode: code,
              returnerName: _returnerNameCtrl.text,
              notes: _notesCtrl.text,
              idempotencyKey: _idempotencyKey,
            );

      if (!mounted) return;
      setState(() => _successResult = res);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isOut = widget.mode == 'checkout';
    final u = widget.unit;

    if (_successResult != null) {
      final tx = (_successResult!['transaction'] as Map<String, dynamic>?) ?? {};
      return Scaffold(
        appBar: AppBar(title: const Text('Transaksi Berhasil')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Container(
              padding: const EdgeInsets.all(22),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(24),
                boxShadow: ArmoryTheme.softShadow,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 68,
                    height: 68,
                    decoration: BoxDecoration(
                      color: isOut ? ArmoryTheme.orangeSoft : ArmoryTheme.greenSoft,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.check_rounded,
                      size: 38,
                      color: isOut ? ArmoryTheme.orange : ArmoryTheme.green,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    (_successResult!['message'] as String?) ?? 'Transaksi berhasil disimpan.',
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 16),
                  _infoRow('Senjata', (tx['weapon_name'] as String?) ?? (u['weapon_name'] as String)),
                  _infoRow('Kode Unit', (tx['unit_code'] as String?) ?? (u['code'] as String)),
                  _infoRow('Arah', isOut ? 'KELUAR / PINJAM' : 'MASUK / KEMBALI'),
                  _infoRow('Waktu', (tx['occurred_at'] as String?) ?? '-'),
                  const SizedBox(height: 22),
                  ArmoryButton(
                    label: 'Selesai & Kembali',
                    backgroundColor: ArmoryTheme.navy,
                    onPressed: () => Navigator.pop(context, true),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: Text(isOut ? 'Konfirmasi Barang Keluar' : 'Konfirmasi Barang Masuk')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(22),
                  boxShadow: ArmoryTheme.softShadow,
                ),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (u['image_url'] != null)
                      Container(
                        height: 120,
                        width: double.infinity,
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: ArmoryTheme.canvas,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        padding: const EdgeInsets.all(10),
                        child: Image.network(u['image_url'] as String, fit: BoxFit.contain),
                      ),
                    Text(
                      (u['category_name'] as String?) ?? '-',
                      style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: ArmoryTheme.orange),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      (u['weapon_name'] as String?) ?? '-',
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                    ),
                    const SizedBox(height: 10),
                    _infoRow('Kode Unit', (u['code'] as String?) ?? '-'),
                    _infoRow('Status Saat Ini', ((u['status'] as String?) ?? '-').toUpperCase()),
                    if (!isOut && (u['last_borrower_name'] as String?) != null)
                      _infoRow('Dibawa Oleh', '${u['last_borrower_name']} (${u['last_borrower_unit'] ?? '-'})'),
                  ],
                ),
              ),
              const SizedBox(height: 14),
              if (_error != null) ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(color: ArmoryTheme.redSoft, borderRadius: BorderRadius.circular(14)),
                  child: Text(_error!, style: const TextStyle(color: ArmoryTheme.red, fontWeight: FontWeight.w700)),
                ),
                const SizedBox(height: 12),
              ],
              Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(22),
                  boxShadow: ArmoryTheme.softShadow,
                ),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (isOut) ...[
                      const Text('Nama Pembawa / Peminjam *', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextFormField(
                        controller: _borrowerNameCtrl,
                        decoration: const InputDecoration(hintText: 'Contoh: Serka Budi Santoso'),
                        validator: (v) => (v == null || v.trim().isEmpty) ? 'Nama peminjam wajib diisi' : null,
                      ),
                      const SizedBox(height: 12),
                      const Text('Satuan / Unit Peminjam', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextFormField(
                        controller: _borrowerUnitCtrl,
                        decoration: const InputDecoration(hintText: 'Contoh: Denma / Tim Latihan'),
                      ),
                      const SizedBox(height: 12),
                    ] else ...[
                      const Text('Nama Yang Mengembalikan *', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextFormField(
                        controller: _returnerNameCtrl,
                        decoration: const InputDecoration(hintText: 'Nama personel yang menyerahkan kembali'),
                        validator: (v) => (v == null || v.trim().isEmpty) ? 'Nama pengembali wajib diisi' : null,
                      ),
                      const SizedBox(height: 12),
                    ],
                    const Text('Catatan / Kondisi', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                    const SizedBox(height: 6),
                    TextFormField(
                      controller: _notesCtrl,
                      maxLines: 2,
                      decoration: InputDecoration(
                        hintText: isOut ? 'Contoh: Latihan menembak' : 'Contoh: Kondisi lengkap & baik',
                      ),
                    ),
                    const SizedBox(height: 18),
                    ArmoryButton(
                      label: isOut ? 'Konfirmasi Barang Keluar' : 'Konfirmasi Barang Masuk',
                      icon: isOut ? Icons.upload_rounded : Icons.download_rounded,
                      loading: _submitting,
                      backgroundColor: isOut ? ArmoryTheme.orange : ArmoryTheme.green,
                      onPressed: _submit,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _infoRow(String label, String val) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, color: ArmoryTheme.textMuted)),
          Flexible(
            child: Text(
              val,
              textAlign: TextAlign.right,
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
            ),
          ),
        ],
      ),
    );
  }
}
