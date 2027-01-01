import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';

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
  final _notesCtrl = TextEditingController();
  late final String _idempotencyKey;

  bool _submitting = false;
  String? _error;
  Map<String, dynamic>? _successResult;

  @override
  void initState() {
    super.initState();
    _idempotencyKey = const Uuid().v4();
  }

  @override
  void dispose() {
    _borrowerNameCtrl.dispose();
    _borrowerUnitCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (widget.mode == 'checkout' && !_formKey.currentState!.validate()) return;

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
        appBar: AppBar(title: const Text('TRANSAKSI BERHASIL')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.check_circle,
                      size: 64,
                      color: isOut ? ArmoryTheme.orange : ArmoryTheme.green,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      (_successResult!['message'] as String?) ?? 'Transaksi berhasil disimpan.',
                      style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 14),
                    _infoRow('Senjata', (tx['weapon_name'] as String?) ?? (u['weapon_name'] as String)),
                    _infoRow('Kode Unit', (tx['unit_code'] as String?) ?? (u['code'] as String)),
                    _infoRow('Arah', isOut ? 'KELUAR / PINJAM' : 'MASUK / KEMBALI'),
                    _infoRow('Waktu', (tx['occurred_at'] as String?) ?? '-'),
                    const SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(backgroundColor: ArmoryTheme.navy, foregroundColor: Colors.white),
                        onPressed: () => Navigator.pop(context, true),
                        child: const Text('Selesai & Kembali'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: Text(isOut ? 'KONFIRMASI KELUAR' : 'KONFIRMASI MASUK')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (u['image_url'] != null)
                        Container(
                          height: 110,
                          width: double.infinity,
                          margin: const EdgeInsets.only(bottom: 10),
                          decoration: BoxDecoration(
                            color: ArmoryTheme.bg,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          padding: const EdgeInsets.all(8),
                          child: Image.network(u['image_url'] as String, fit: BoxFit.contain),
                        ),
                      Text(
                        (u['category_name'] as String?) ?? '-',
                        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: ArmoryTheme.orange),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        (u['weapon_name'] as String?) ?? '-',
                        style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                      ),
                      const SizedBox(height: 8),
                      _infoRow('Kode Unit', (u['code'] as String?) ?? '-'),
                      _infoRow('Status Saat Ini', ((u['status'] as String?) ?? '-').toUpperCase()),
                      if (!isOut && (u['last_borrower_name'] as String?) != null)
                        _infoRow('Peminjam Sebelumnya', '${u['last_borrower_name']} (${u['last_borrower_unit'] ?? '-'})'),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 14),
              if (_error != null) ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: ArmoryTheme.redSoft,
                    borderRadius: BorderRadius.circular(4),
                    border: Border.all(color: ArmoryTheme.red.withValues(alpha: 0.4)),
                  ),
                  child: Text(
                    _error!,
                    style: const TextStyle(color: ArmoryTheme.red, fontWeight: FontWeight.w700),
                  ),
                ),
                const SizedBox(height: 12),
              ],
              if (isOut) ...[
                const Text('Nama Peminjam *', style: TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 6),
                TextFormField(
                  controller: _borrowerNameCtrl,
                  decoration: const InputDecoration(hintText: 'Contoh: Serka Budi Santoso'),
                  validator: (v) => (v == null || v.trim().isEmpty) ? 'Nama peminjam wajib diisi' : null,
                ),
                const SizedBox(height: 12),
                const Text('Satuan / Unit Peminjam', style: TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 6),
                TextFormField(
                  controller: _borrowerUnitCtrl,
                  decoration: const InputDecoration(hintText: 'Contoh: Denma / Tim Latihan'),
                ),
                const SizedBox(height: 12),
              ],
              const Text('Catatan / Keperluan', style: TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 6),
              TextFormField(
                controller: _notesCtrl,
                maxLines: 2,
                decoration: InputDecoration(
                  hintText: isOut ? 'Contoh: Latihan menembak' : 'Contoh: Kondisi lengkap & baik',
                ),
              ),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: _submitting ? null : _submit,
                style: ElevatedButton.styleFrom(
                  backgroundColor: isOut ? ArmoryTheme.orange : ArmoryTheme.green,
                  foregroundColor: Colors.white,
                ),
                child: _submitting
                    ? const SizedBox(
                        height: 18,
                        width: 18,
                        child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                      )
                    : Text(isOut ? 'Konfirmasi Barang Keluar' : 'Konfirmasi Barang Masuk'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _infoRow(String label, String val) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 12.5, color: ArmoryTheme.textMuted)),
          Text(val, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
        ],
      ),
    );
  }
}
