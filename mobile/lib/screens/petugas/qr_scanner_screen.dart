import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';
import 'transaction_confirm_screen.dart';

class QrScannerScreen extends StatefulWidget {
  final String mode; // 'checkout' or 'checkin'

  const QrScannerScreen({super.key, required this.mode});

  @override
  State<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends State<QrScannerScreen> {
  late MobileScannerController _scanner;
  bool _processing = false;
  bool _torchOn = false;

  @override
  void initState() {
    super.initState();
    _scanner = _createController();
  }

  MobileScannerController _createController() {
    return MobileScannerController(
      facing: CameraFacing.back,
      formats: const [BarcodeFormat.qrCode],
      detectionSpeed: DetectionSpeed.normal,
      detectionTimeoutMs: 350,
      autoStart: true,
    );
  }

  @override
  void dispose() {
    _scanner.dispose();
    super.dispose();
  }

  Future<void> _restartCamera() async {
    try {
      await _scanner.stop();
    } catch (_) {}
    try {
      await _scanner.start();
    } catch (_) {}
  }

  Future<void> _handleCode(String rawCode) async {
    final code = rawCode.trim();
    if (_processing || code.isEmpty) return;

    setState(() => _processing = true);
    try {
      await _scanner.stop();
    } catch (_) {}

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
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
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
        try {
          await _scanner.start();
        } catch (_) {}
      }
    }
  }

  Future<void> _openManualInput() async {
    final ctrl = TextEditingController();
    final code = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(color: ArmoryTheme.border, borderRadius: BorderRadius.circular(4)),
                ),
              ),
              const SizedBox(height: 14),
              const Text(
                'Input Kode Unit Manual',
                style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
              ),
              const SizedBox(height: 6),
              const Text(
                'Gunakan bila label QR pada unit senjata rusak atau sulit terbaca.',
                style: TextStyle(fontSize: 13, color: ArmoryTheme.textMuted),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: ctrl,
                autofocus: true,
                textCapitalization: TextCapitalization.characters,
                decoration: const InputDecoration(hintText: 'Contoh: BH.EA 017771'),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: ArmoryButton(
                      label: 'Batal',
                      backgroundColor: Colors.white,
                      foregroundColor: ArmoryTheme.navy,
                      borderColor: ArmoryTheme.border,
                      onPressed: () => Navigator.pop(ctx),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: ArmoryButton(
                      label: 'Cek Unit',
                      onPressed: () => Navigator.pop(ctx, ctrl.text),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
    ctrl.dispose();
    if (code != null && code.trim().isNotEmpty) {
      await _handleCode(code);
    }
  }

  String _describeCameraError(MobileScannerException error) {
    final detail = error.errorDetails?.message;
    switch (error.errorCode) {
      case MobileScannerErrorCode.permissionDenied:
        return 'Izin kamera ditolak oleh sistem. Aktifkan izin kamera ArmorySync di Pengaturan HP lalu tekan Coba Ulangi.';
      case MobileScannerErrorCode.unsupported:
        return 'Kamera belakang tidak tersedia atau tidak didukung di perangkat ini.';
      case MobileScannerErrorCode.controllerAlreadyInitialized:
        return 'Sesi kamera sebelumnya masih aktif. Tekan Coba Ulangi untuk mereset kamera.';
      case MobileScannerErrorCode.controllerDisposed:
        return 'Controller kamera terhenti. Tekan Coba Ulangi.';
      case MobileScannerErrorCode.controllerUninitialized:
        return 'Kamera belum siap diinisialisasi.';
      case MobileScannerErrorCode.controllerInitializing:
        return 'Kamera sedang dalam proses inisialisasi. Tunggu sebentar lalu coba lagi.';
      default:
        return detail != null && detail.isNotEmpty
            ? 'Gagal membuka kamera ($detail). Pastikan tidak ada aplikasi lain yang memakai kamera.'
            : 'Kamera gagal diinisialisasi (${error.errorCode.name}). Pastikan izin aktif dan kamera tidak dipakai aplikasi lain.';
    }
  }

  @override
  Widget build(BuildContext context) {
    final isOut = widget.mode == 'checkout';
    final accent = isOut ? ArmoryTheme.orange : ArmoryTheme.green;

    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: ArmoryTheme.navy,
        foregroundColor: Colors.white,
        title: Text(
          isOut ? 'Scan Barang Keluar' : 'Scan Barang Masuk',
          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800),
        ),
        actions: [
          IconButton(
            tooltip: 'Putar Kamera',
            icon: const Icon(Icons.cameraswitch_rounded),
            onPressed: () async {
              try {
                await _scanner.switchCamera();
              } catch (_) {}
            },
          ),
          IconButton(
            tooltip: 'Senter',
            icon: Icon(_torchOn ? Icons.flash_on_rounded : Icons.flash_off_rounded),
            onPressed: () async {
              try {
                await _scanner.toggleTorch();
                setState(() => _torchOn = !_torchOn);
              } catch (_) {}
            },
          ),
        ],
      ),
      body: Stack(
        children: [
          MobileScanner(
            controller: _scanner,
            tapToFocus: true,
            useAppLifecycleState: true,
            errorBuilder: (ctx, error) {
              return Container(
                color: ArmoryTheme.navyDark,
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Center(
                  child: Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: ArmoryTheme.navySoft,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 52,
                          height: 52,
                          decoration: BoxDecoration(color: ArmoryTheme.redSoft, shape: BoxShape.circle),
                          child: const Icon(Icons.videocam_off_rounded, color: ArmoryTheme.red, size: 28),
                        ),
                        const SizedBox(height: 14),
                        const Text(
                          'Kamera Tidak Dapat Dibuka',
                          style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w800),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          _describeCameraError(error),
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white70, fontSize: 13, height: 1.4),
                        ),
                        const SizedBox(height: 16),
                        ArmoryButton(
                          label: 'Coba Ulangi Kamera',
                          icon: Icons.refresh_rounded,
                          height: 46,
                          onPressed: _restartCamera,
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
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
          IgnorePointer(
            child: Center(
              child: Container(
                width: 246,
                height: 246,
                decoration: BoxDecoration(
                  border: Border.all(color: accent, width: 3),
                  borderRadius: BorderRadius.circular(22),
                ),
              ),
            ),
          ),
          Positioned(
            left: 16,
            right: 16,
            bottom: 24,
            child: SafeArea(
              top: false,
              child: Column(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: ArmoryTheme.navy.withValues(alpha: 0.92),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Text(
                      _processing
                          ? 'Memeriksa kode unit ke server...'
                          : 'Arahkan kamera belakang ke QR unit senjata (ketuk layar untuk fokus)',
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 12.5),
                      textAlign: TextAlign.center,
                    ),
                  ),
                  const SizedBox(height: 10),
                  ArmoryButton(
                    label: 'Ketik Kode Unit Manual',
                    icon: Icons.keyboard_alt_outlined,
                    backgroundColor: Colors.white,
                    foregroundColor: ArmoryTheme.navy,
                    onPressed: _processing ? null : _openManualInput,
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
