import 'package:armorysync_mobile/core/theme.dart';
import 'package:armorysync_mobile/screens/login_screen.dart';
import 'package:armorysync_mobile/screens/shared/profile_screen.dart';
import 'package:armorysync_mobile/widgets/armory_ui.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('LoginScreen displays v1.1.0 branding and login controls', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(
      MaterialApp(
        theme: ArmoryTheme.theme(),
        home: LoginScreen(onLoggedIn: (_) {}),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Masuk ke Akun'), findsOneWidget);
    expect(find.text('Masuk Sekarang'), findsOneWidget);
    expect(find.textContaining('v1.1.0'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('ProfileScreen renders profile fields, password section, and v1.1.0', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(
      MaterialApp(
        theme: ArmoryTheme.theme(),
        home: Scaffold(
          body: ProfileScreen(
            user: const {
              'id': 4,
              'name': 'Petinggi',
              'email': 'petinggi@weapon.local',
              'role': 'petinggi',
              'phone': '08123456789',
            },
            onUserUpdated: (_) {},
            onLoggedOut: () {},
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Simpan Profil'), findsOneWidget);
    expect(find.text('Notifikasi Real-Time'), findsOneWidget);
    expect(find.text('Tes Suara & Notifikasi'), findsOneWidget);

    await tester.drag(find.byType(ListView), const Offset(0, -500));
    await tester.pumpAndSettle();
    expect(find.text('Ganti Kata Sandi'), findsOneWidget);
    expect(find.textContaining('v1.1.0'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('ArmoryBottomSheetPicker opens clean modal without truncation', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    int? selected;
    await tester.pumpWidget(
      MaterialApp(
        theme: ArmoryTheme.theme(),
        home: Scaffold(
          body: Padding(
            padding: const EdgeInsets.all(16),
            child: ArmoryBottomSheetPicker<int?>(
              title: 'Pilih Kategori Senjata',
              selectedValue: selected,
              options: const [
                ArmoryPickerOption(value: null, label: 'Semua Kategori', badge: '14'),
                ArmoryPickerOption(value: 1, label: 'JAT PENDIDIKAN - SENAPAN ANGIN', badge: '1'),
              ],
              onSelected: (v) => selected = v,
            ),
          ),
        ),
      ),
    );

    await tester.tap(find.textContaining('Semua Kategori'));
    await tester.pumpAndSettle();
    expect(find.text('JAT PENDIDIKAN - SENAPAN ANGIN'), findsOneWidget);
    await tester.tap(find.text('JAT PENDIDIKAN - SENAPAN ANGIN'));
    await tester.pumpAndSettle();
    expect(selected, 1);
    expect(tester.takeException(), isNull);
  });
}
