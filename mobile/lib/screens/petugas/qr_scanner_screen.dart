import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import 'transaction_confirm_screen.dart';

class QrScannerScreen extends StatefulWidget {
  final String mode; // 'checkout' or 'checkin'

  const QrScannerScreen({super.key, required this.mode});

  @override
  State<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends State<QrScannerScreen> {
  final MobileScannerController _scanner = MobileScannerController();
  bool _processing = false;
  bool _torchOn = false;

  @override
  void dispose() {
    _scanner.dispose();
    super.dispose();
  }

  Future<void> _handleCode(String rawCode) async {
    final code = rawCode.trim();
    if (_processing || code.isEmpty) return;

    setState(() => _processing = true);
    await _scanner.stop();

    try {
      final unit = await ApiClient.instance.lookupUnit(code, widget.mode);
      if (!mounted) return;
      final completed = await Navigator.push<bool>(
        context,
        MaterialPageRoute(
          builder: (_) => TransactionConfirmScreen(mode: widget.mode, unit: unit),
        ),
      );
      if (!mounted) return;
      if (completed == true) {
        Navigator.pop(context, true);
        return;
      }
    } on ApiException catch (e) {
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: Text(
            widget.mode == 'checkout' ? 'Gagal Scan Keluar' : 'Gagal Scan Masuk',
            style: const TextStyle(color: ArmoryTheme.red, fontWeight: FontWeight.w800),
          ),
          content: Text(e.message),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Tutup')),
          ],
        ),
      );
    } finally {
      if (mounted) {
        setState(() => _processing = false);
        await _scanner.start();
      }
    }
  }

  Future<void> _openManualInput() async {
    final ctrl = TextEditingController();
    final code = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Input Kode Unit Manual', style: TextStyle(fontWeight: FontWeight.w800)),
        content: TextField(
          controller: ctrl,
          autofocus: true,
          decoration: const InputDecoration(hintText: 'Contoh: BH.EA 017771'),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Batal')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: ArmoryTheme.orange, foregroundColor: Colors.white),
            onPressed: () => Navigator.pop(ctx, ctrl.text),
            child: const Text('Cek Unit'),
          ),
        ],
      ),
    );
    ctrl.dispose();
    if (code != null && code.trim().isNotEmpty) {
      await _handleCode(code);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isOut = widget.mode == 'checkout';
    return Scaffold(
      appBar: AppBar(
        title: Text(isOut ? 'SCAN BARANG KELUAR' : 'SCAN BARANG MASUK'),
        actions: [
          IconButton(
            icon: Icon(_torchOn ? Icons.flash_on : Icons.flash_off),
            onPressed: () async {
              await _scanner.toggleTorch();
              setState(() => _torchOn = !_torchOn);
            },
          ),
        ],
      ),
      body: Stack(
        children: [
          MobileScanner(
            controller: _scanner,
            onDetect: (capture) {
              for (final barcode in capture.barcodes) {
                final val = barcode.rawValue;
                if (val != null && val.trim().isNotEmpty) {
                  _handleCode(val);
                  break;
                }
              }
            },
          ),
          Center(
            child: Container(
              width: 240,
              height: 240,
              decoration: BoxDecoration(
                border: Border.all(color: isOut ? ArmoryTheme.orange : ArmoryTheme.green, width: 3),
                borderRadius: BorderRadius.circular(4),
              ),
            ),
          ),
          Positioned(
            left: 16,
            right: 16,
            bottom: 24,
            child: Column(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  decoration: BoxDecoration(
                    color: ArmoryTheme.navy.withValues(alpha: 0.9),
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text(
                    _processing
                        ? 'Memeriksa kode unit ke server...'
                        : 'Arahkan kamera ke label QR pada unit senjata',
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
                    textAlign: TextAlign.center,
                  ),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _processing ? null : _openManualInput,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: ArmoryTheme.navy,
                    ),
                    icon: const Icon(Icons.keyboard),
                    label: const Text('Ketik Kode Unit Manual'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
