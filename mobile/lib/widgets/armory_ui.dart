import 'package:flutter/material.dart';

import '../core/theme.dart';

class ArmoryButton extends StatefulWidget {
  final String label;
  final IconData? icon;
  final VoidCallback? onPressed;
  final bool loading;
  final Color backgroundColor;
  final Color foregroundColor;
  final Color? borderColor;
  final double height;

  const ArmoryButton({
    super.key,
    required this.label,
    this.icon,
    required this.onPressed,
    this.loading = false,
    this.backgroundColor = ArmoryTheme.orange,
    this.foregroundColor = Colors.white,
    this.borderColor,
    this.height = 52,
  });

  @override
  State<ArmoryButton> createState() => _ArmoryButtonState();
}

class _ArmoryButtonState extends State<ArmoryButton> {
  bool _pressed = false;

  bool get _disabled => widget.onPressed == null || widget.loading;

  @override
  Widget build(BuildContext context) {
    final bg = _disabled ? widget.backgroundColor.withValues(alpha: 0.45) : widget.backgroundColor;
    final fg = _disabled ? widget.foregroundColor.withValues(alpha: 0.75) : widget.foregroundColor;

    return GestureDetector(
      onTapDown: _disabled ? null : (_) => setState(() => _pressed = true),
      onTapUp: _disabled ? null : (_) => setState(() => _pressed = false),
      onTapCancel: _disabled ? null : () => setState(() => _pressed = false),
      onTap: _disabled ? null : widget.onPressed,
      child: AnimatedScale(
        scale: _pressed ? 0.97 : 1.0,
        duration: const Duration(milliseconds: 110),
        curve: Curves.easeOutCubic,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 160),
          height: widget.height,
          padding: const EdgeInsets.symmetric(horizontal: 18),
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(16),
            border: widget.borderColor != null ? Border.all(color: widget.borderColor!, width: 1.4) : null,
            boxShadow: _disabled
                ? []
                : [
                    BoxShadow(
                      color: widget.backgroundColor == Colors.white
                          ? ArmoryTheme.navy.withValues(alpha: 0.06)
                          : widget.backgroundColor.withValues(alpha: 0.25),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (widget.loading) ...[
                SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2.2, color: fg),
                ),
                const SizedBox(width: 10),
              ] else if (widget.icon != null) ...[
                Icon(widget.icon, size: 20, color: fg),
                const SizedBox(width: 8),
              ],
              Flexible(
                child: Text(
                  widget.loading ? 'Memproses...' : widget.label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: fg,
                    fontSize: 14.5,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.1,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class ArmoryUserHeader extends StatelessWidget {
  final Map<String, dynamic> user;
  final String subtitle;
  final VoidCallback? onAvatarTap;
  final Widget? trailing;

  const ArmoryUserHeader({
    super.key,
    required this.user,
    required this.subtitle,
    this.onAvatarTap,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    final name = (user['name'] as String?) ?? 'Pengguna';
    final avatarUrl = user['avatar_url'] as String?;
    final initials = name
        .trim()
        .split(RegExp(r'\s+'))
        .where((s) => s.isNotEmpty)
        .take(2)
        .map((s) => s[0].toUpperCase())
        .join();

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 10),
      child: Row(
        children: [
          GestureDetector(
            onTap: onAvatarTap,
            child: Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: ArmoryTheme.navy,
                border: Border.all(color: ArmoryTheme.orange, width: 2),
                boxShadow: ArmoryTheme.softShadow,
              ),
              clipBehavior: Clip.antiAlias,
              child: avatarUrl != null && avatarUrl.isNotEmpty
                  ? Image.network(
                      avatarUrl,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => Center(
                        child: Text(
                          initials.isEmpty ? 'AS' : initials,
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800),
                        ),
                      ),
                    )
                  : Center(
                      child: Text(
                        initials.isEmpty ? 'AS' : initials,
                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15),
                      ),
                    ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 12, color: ArmoryTheme.textMuted, fontWeight: FontWeight.w600),
                ),
                Text(
                  name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                    color: ArmoryTheme.navy,
                    letterSpacing: -0.2,
                  ),
                ),
              ],
            ),
          ),
          ?trailing,
        ],
      ),
    );
  }
}

class ArmoryNavItem {
  final IconData icon;
  final IconData activeIcon;
  final String label;

  const ArmoryNavItem({
    required this.icon,
    required this.activeIcon,
    required this.label,
  });
}

class ArmoryFloatingNav extends StatelessWidget {
  final int currentIndex;
  final List<ArmoryNavItem> items;
  final ValueChanged<int> onChanged;

  const ArmoryFloatingNav({
    super.key,
    required this.currentIndex,
    required this.items,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      top: false,
      child: Container(
        margin: const EdgeInsets.fromLTRB(16, 4, 16, 12),
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
        decoration: BoxDecoration(
          color: ArmoryTheme.navy,
          borderRadius: BorderRadius.circular(30),
          boxShadow: [
            BoxShadow(
              color: ArmoryTheme.navy.withValues(alpha: 0.25),
              blurRadius: 20,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: Row(
          children: List.generate(items.length, (i) {
            final item = items[i];
            final active = i == currentIndex;
            return Expanded(
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => onChanged(i),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  curve: Curves.easeOutCubic,
                  padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
                  decoration: BoxDecoration(
                    color: active ? ArmoryTheme.orange : Colors.transparent,
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        active ? item.activeIcon : item.icon,
                        size: 20,
                        color: active ? Colors.white : Colors.white70,
                      ),
                      if (active) ...[
                        const SizedBox(width: 6),
                        Flexible(
                          child: Text(
                            item.label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w700,
                              fontSize: 12.5,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            );
          }),
        ),
      ),
    );
  }
}

class ArmoryPickerOption<T> {
  final T value;
  final String label;
  final String? badge;

  const ArmoryPickerOption({
    required this.value,
    required this.label,
    this.badge,
  });
}

class ArmoryBottomSheetPicker<T> extends StatelessWidget {
  final String title;
  final T selectedValue;
  final List<ArmoryPickerOption<T>> options;
  final ValueChanged<T> onSelected;
  final IconData icon;

  const ArmoryBottomSheetPicker({
    super.key,
    required this.title,
    required this.selectedValue,
    required this.options,
    required this.onSelected,
    this.icon = Icons.tune_rounded,
  });

  String get _selectedLabel {
    for (final opt in options) {
      if (opt.value == selectedValue) {
        return opt.badge != null ? '${opt.label} (${opt.badge})' : opt.label;
      }
    }
    return title;
  }

  Future<void> _openSheet(BuildContext context) async {
    String query = '';
    final picked = await showModalBottomSheet<_PickerResult<T>>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            final filtered = query.trim().isEmpty
                ? options
                : options.where((o) => o.label.toLowerCase().contains(query.toLowerCase())).toList();

            return Container(
              constraints: BoxConstraints(maxHeight: MediaQuery.of(ctx).size.height * 0.72),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
              ),
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: ArmoryTheme.border,
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          title,
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, color: ArmoryTheme.textMuted),
                        onPressed: () => Navigator.pop(ctx),
                      ),
                    ],
                  ),
                  if (options.length > 6) ...[
                    const SizedBox(height: 8),
                    TextField(
                      onChanged: (v) => setModalState(() => query = v),
                      decoration: const InputDecoration(
                        hintText: 'Cari...',
                        prefixIcon: Icon(Icons.search, size: 19),
                        isDense: true,
                      ),
                    ),
                  ],
                  const SizedBox(height: 10),
                  Flexible(
                    child: ListView.separated(
                      shrinkWrap: true,
                      itemCount: filtered.length,
                      separatorBuilder: (_, _) => const SizedBox(height: 6),
                      itemBuilder: (_, idx) {
                        final opt = filtered[idx];
                        final active = opt.value == selectedValue;
                        return InkWell(
                          borderRadius: BorderRadius.circular(14),
                          onTap: () => Navigator.pop(ctx, _PickerResult<T>(opt.value)),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
                            decoration: BoxDecoration(
                              color: active ? ArmoryTheme.orangeSoft : ArmoryTheme.surfaceAlt,
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                color: active ? ArmoryTheme.orange : Colors.transparent,
                                width: 1.4,
                              ),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    opt.label,
                                    style: TextStyle(
                                      fontSize: 13.5,
                                      fontWeight: active ? FontWeight.w800 : FontWeight.w600,
                                      color: ArmoryTheme.navy,
                                    ),
                                  ),
                                ),
                                if (opt.badge != null) ...[
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                    decoration: BoxDecoration(
                                      color: active ? ArmoryTheme.orange : Colors.white,
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: Text(
                                      opt.badge!,
                                      style: TextStyle(
                                        fontSize: 11.5,
                                        fontWeight: FontWeight.w800,
                                        color: active ? Colors.white : ArmoryTheme.navy,
                                      ),
                                    ),
                                  ),
                                ],
                                const SizedBox(width: 8),
                                Icon(
                                  active ? Icons.check_circle : Icons.circle_outlined,
                                  size: 20,
                                  color: active ? ArmoryTheme.orange : ArmoryTheme.border,
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );

    if (picked != null && picked.value != selectedValue) {
      onSelected(picked.value);
    }
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => _openSheet(context),
      child: Container(
        height: 48,
        padding: const EdgeInsets.symmetric(horizontal: 14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: ArmoryTheme.border),
        ),
        child: Row(
          children: [
            Icon(icon, size: 18, color: ArmoryTheme.orange),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                _selectedLabel,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: ArmoryTheme.navy),
              ),
            ),
            const Icon(Icons.keyboard_arrow_down_rounded, color: ArmoryTheme.navy),
          ],
        ),
      ),
    );
  }
}

void showChangelogSheet(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    backgroundColor: Colors.transparent,
    builder: (ctx) => Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(color: ArmoryTheme.border, borderRadius: BorderRadius.circular(4)),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(color: ArmoryTheme.orange, borderRadius: BorderRadius.circular(20)),
                child: const Text(
                  ArmoryTheme.appVersion,
                  style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 12),
                ),
              ),
              const SizedBox(width: 10),
              const Text(
                'Catatan Rilis ArmorySync',
                style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ArmoryTheme.navy),
              ),
            ],
          ),
          const SizedBox(height: 14),
          const _ChangelogBullet('Desain ulang UI modern dengan navigasi pill, tombol interaktif, dan pemilih kategori bottom-sheet anti-terpotong.'),
          const _ChangelogBullet('Perbaikan kamera QR Scanner (upgrade plugin R8 keep rules, fokus kamera belakang, pesan error jelas & retry).'),
          const _ChangelogBullet('Notifikasi latar belakang Android + audio alert bebas lisensi (CC0) yang berbunyi meski aplikasi diminimize.'),
          const _ChangelogBullet('Pembaruan layar Riwayat: spasi lega, gambar senjata di tiap baris, dan penanggung jawab lengkap 4 tahap + waktu.'),
          const _ChangelogBullet('Fitur Profil baru: ubah foto profil, nama, kontak, dan ganti kata sandi.'),
          const _ChangelogBullet('Ikon aplikasi adaptif, maskable, splash screen, serta ikon notifikasi resmi ArmorySync.'),
          const SizedBox(height: 16),
          ArmoryButton(
            label: 'Tutup',
            backgroundColor: ArmoryTheme.navy,
            onPressed: () => Navigator.pop(ctx),
          ),
        ],
      ),
    ),
  );
}

class _PickerResult<T> {
  final T value;
  const _PickerResult(this.value);
}

class _ChangelogBullet extends StatelessWidget {
  final String text;
  const _ChangelogBullet(this.text);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            margin: const EdgeInsets.only(top: 6),
            width: 6,
            height: 6,
            decoration: const BoxDecoration(color: ArmoryTheme.orange, shape: BoxShape.circle),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(text, style: const TextStyle(fontSize: 13, color: ArmoryTheme.textPrimary, height: 1.4)),
          ),
        ],
      ),
    );
  }
}
