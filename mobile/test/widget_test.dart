import 'package:armorysync_mobile/main.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('ArmorySyncApp renders', (WidgetTester tester) async {
    await tester.pumpWidget(const ArmorySyncApp());
    expect(find.byType(ArmorySyncApp), findsOneWidget);
  });
}
