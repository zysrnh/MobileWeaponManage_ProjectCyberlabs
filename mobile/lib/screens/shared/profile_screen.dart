import 'dart:io';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/api_client.dart';
import '../../core/notification_service.dart';
import '../../core/theme.dart';
import '../../widgets/armory_ui.dart';

class ProfileScreen extends StatefulWidget {
  final Map<String, dynamic> user;
  final void Function(Map<String, dynamic> updatedUser) onUserUpdated;
  final VoidCallback onLoggedOut;

  const ProfileScreen({
    super.key,
    required this.user,
    required this.onUserUpdated,
    required this.onLoggedOut,
  });

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _profileFormKey = GlobalKey<FormState>();
  final _passwordFormKey = GlobalKey<FormState>();

  late final TextEditingController _nameCtrl;
  late final TextEditingController _phoneCtrl;

  final _currentPwdCtrl = TextEditingController();
  final _newPwdCtrl = TextEditingController();
  final _confirmPwdCtrl = TextEditingController();

  File? _pickedAvatar;
  bool _savingProfile = false;
  bool _savingPassword = false;
  bool _soundEnabled = true;
  bool _bgMonitorEnabled = true;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: (widget.user['name'] as String?) ?? '');
    _phoneCtrl = TextEditingController(text: (widget.user['phone'] as String?) ?? '');
    _soundEnabled = NotificationService.instance.soundEnabled;
    _bgMonitorEnabled = NotificationService.instance.bgMonitorEnabled;
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _currentPwdCtrl.dispose();
    _newPwdCtrl.dispose();
    _confirmPwdCtrl.dispose();
    super.dispose();
  }

  bool get _isPimpinan {
    final role = (widget.user['role'] as String?) ?? '';
    return role == 'petinggi' || role == 'super_admin';
  }

  Future<void> _pickAvatar() async {
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Ubah Foto Profil', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
            const SizedBox(height: 14),
            ArmoryButton(
              label: 'Ambil Foto Kamera',
              icon: Icons.camera_alt_outlined,
              backgroundColor: ArmoryTheme.navy,
              onPressed: () => Navigator.pop(ctx, ImageSource.camera),
            ),
            const SizedBox(height: 10),
            ArmoryButton(
              label: 'Pilih dari Galeri',
              icon: Icons.photo_library_outlined,
              backgroundColor: Colors.white,
              foregroundColor: ArmoryTheme.navy,
              borderColor: ArmoryTheme.border,
              onPressed: () => Navigator.pop(ctx, ImageSource.gallery),
            ),
          ],
        ),
      ),
    );
    if (source == null) return;

    final picked = await ImagePicker().pickImage(source: source, maxWidth: 900, imageQuality: 85);
    if (picked != null && mounted) {
      setState(() => _pickedAvatar = File(picked.path));
    }
  }

  Future<void> _saveProfile() async {
    if (!_profileFormKey.currentState!.validate()) return;
    setState(() => _savingProfile = true);

    try {
      final updated = await ApiClient.instance.updateProfile(
        name: _nameCtrl.text,
        phone: _phoneCtrl.text,
        avatarFile: _pickedAvatar,
      );
      if (!mounted) return;
      setState(() => _pickedAvatar = null);
      widget.onUserUpdated(updated);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Profil berhasil disimpan.'), backgroundColor: ArmoryTheme.green),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message), backgroundColor: ArmoryTheme.red),
      );
    } finally {
      if (mounted) setState(() => _savingProfile = false);
    }
  }

  Future<void> _savePassword() async {
    if (!_passwordFormKey.currentState!.validate()) return;
    setState(() => _savingPassword = true);

    try {
      await ApiClient.instance.updatePassword(
        currentPassword: _currentPwdCtrl.text,
        newPassword: _newPwdCtrl.text,
        confirmPassword: _confirmPwdCtrl.text,
      );
      if (!mounted) return;
      _currentPwdCtrl.clear();
      _newPwdCtrl.clear();
      _confirmPwdCtrl.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Kata sandi berhasil diperbarui.'), backgroundColor: ArmoryTheme.green),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message), backgroundColor: ArmoryTheme.red),
      );
    } finally {
      if (mounted) setState(() => _savingPassword = false);
    }
  }

  Future<void> _logout() async {
    NotificationService.instance.stopPolling();
    await NotificationService.instance.stopNativeMonitor();
    await ApiClient.instance.logout();
    widget.onLoggedOut();
  }

  @override
  Widget build(BuildContext context) {
    final avatarUrl = widget.user['avatar_url'] as String?;
    final role = ((widget.user['role'] as String?) ?? '-').toUpperCase();

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(22),
            boxShadow: ArmoryTheme.softShadow,
          ),
          child: Form(
            key: _profileFormKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    GestureDetector(
                      onTap: _pickAvatar,
                      child: Stack(
                        children: [
                          Container(
                            width: 74,
                            height: 74,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: ArmoryTheme.navy,
                              border: Border.all(color: ArmoryTheme.orange, width: 2.5),
                            ),
                            clipBehavior: Clip.antiAlias,
                            child: _pickedAvatar != null
                                ? Image.file(_pickedAvatar!, fit: BoxFit.cover)
                                : (avatarUrl != null && avatarUrl.isNotEmpty)
                                    ? Image.network(avatarUrl, fit: BoxFit.cover)
                                    : const Icon(Icons.person, color: Colors.white, size: 36),
                          ),
                          Positioned(
                            right: 0,
                            bottom: 0,
                            child: Container(
                              padding: const EdgeInsets.all(6),
                              decoration: const BoxDecoration(color: ArmoryTheme.orange, shape: BoxShape.circle),
                              child: const Icon(Icons.camera_alt, color: Colors.white, size: 14),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            (widget.user['name'] as String?) ?? '-',
                            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            (widget.user['email'] as String?) ?? '-',
                            style: const TextStyle(fontSize: 13, color: ArmoryTheme.textMuted),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(color: ArmoryTheme.orangeSoft, borderRadius: BorderRadius.circular(20)),
                            child: Text(
                              role,
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: ArmoryTheme.orange),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                const Text('Nama Lengkap', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: ArmoryTheme.navy)),
                const SizedBox(height: 6),
                TextFormField(
                  controller: _nameCtrl,
                  decoration: const InputDecoration(hintText: 'Nama lengkap Anda'),
                  validator: (v) => (v == null || v.trim().isEmpty) ? 'Nama wajib diisi' : null,
                ),
                const SizedBox(height: 12),
                const Text('Kontak / No. HP', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: ArmoryTheme.navy)),
                const SizedBox(height: 6),
                TextFormField(
                  controller: _phoneCtrl,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(hintText: 'Contoh: 0812xxxxxxxx'),
                ),
                const SizedBox(height: 16),
                ArmoryButton(
                  label: 'Simpan Profil',
                  icon: Icons.check_circle_outline,
                  loading: _savingProfile,
                  backgroundColor: ArmoryTheme.navy,
                  onPressed: _saveProfile,
                ),
              ],
            ),
          ),
        ),
        if (_isPimpinan) ...[
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(22),
              boxShadow: ArmoryTheme.softShadow,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('Notifikasi Real-Time', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
                const SizedBox(height: 12),
                _switchRow(
                  title: 'Pantau di Latar Belakang',
                  subtitle: 'Tetap terima notifikasi saat aplikasi diminimize',
                  value: _bgMonitorEnabled,
                  onChanged: (v) async {
                    await NotificationService.instance.setBackgroundMonitorEnabled(v);
                    setState(() => _bgMonitorEnabled = v);
                  },
                ),
                const SizedBox(height: 10),
                _switchRow(
                  title: 'Suara Notifikasi',
                  subtitle: 'Bunyikan audio peringatan transaksi baru',
                  value: _soundEnabled,
                  onChanged: (v) async {
                    await NotificationService.instance.setSoundEnabled(v);
                    setState(() => _soundEnabled = v);
                  },
                ),
                const SizedBox(height: 12),
                ArmoryButton(
                  label: 'Tes Suara & Notifikasi',
                  icon: Icons.notifications_active_outlined,
                  backgroundColor: ArmoryTheme.orangeSoft,
                  foregroundColor: ArmoryTheme.orange,
                  onPressed: () => NotificationService.instance.testAlert(),
                ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(22),
            boxShadow: ArmoryTheme.softShadow,
          ),
          child: Form(
            key: _passwordFormKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('Ganti Kata Sandi', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _currentPwdCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(hintText: 'Kata sandi saat ini'),
                  validator: (v) => (v == null || v.isEmpty) ? 'Wajib diisi' : null,
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _newPwdCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(hintText: 'Kata sandi baru (min. 6 karakter)'),
                  validator: (v) => (v == null || v.length < 6) ? 'Minimal 6 karakter' : null,
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _confirmPwdCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(hintText: 'Ulangi kata sandi baru'),
                  validator: (v) => (v != _newPwdCtrl.text) ? 'Konfirmasi sandi tidak cocok' : null,
                ),
                const SizedBox(height: 16),
                ArmoryButton(
                  label: 'Perbarui Kata Sandi',
                  icon: Icons.lock_reset_rounded,
                  loading: _savingPassword,
                  backgroundColor: Colors.white,
                  foregroundColor: ArmoryTheme.navy,
                  borderColor: ArmoryTheme.border,
                  onPressed: _savePassword,
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            boxShadow: ArmoryTheme.softShadow,
          ),
          child: Row(
            children: [
              Container(
                width: 42,
                height: 42,
                padding: const EdgeInsets.all(5),
                decoration: BoxDecoration(color: ArmoryTheme.canvas, borderRadius: BorderRadius.circular(12)),
                child: Image.asset('assets/images/logo.png'),
              ),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('ArmorySync Mobile', style: TextStyle(fontWeight: FontWeight.w800, color: ArmoryTheme.navy)),
                    Text('Versi ${ArmoryTheme.appVersion}', style: TextStyle(fontSize: 12.5, color: ArmoryTheme.textMuted)),
                  ],
                ),
              ),
              TextButton(
                onPressed: () => showChangelogSheet(context),
                child: const Text('Changelog', style: TextStyle(fontWeight: FontWeight.w700, color: ArmoryTheme.orange)),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        ArmoryButton(
          label: 'Keluar dari Aplikasi',
          icon: Icons.logout_rounded,
          backgroundColor: ArmoryTheme.red,
          onPressed: _logout,
        ),
      ],
    );
  }

  Widget _switchRow({
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: ArmoryTheme.navy)),
              const SizedBox(height: 2),
              Text(subtitle, style: const TextStyle(fontSize: 12, color: ArmoryTheme.textMuted)),
            ],
          ),
        ),
        const SizedBox(width: 8),
        Switch.adaptive(
          value: value,
          activeTrackColor: ArmoryTheme.orange,
          onChanged: onChanged,
        ),
      ],
    );
  }
}
