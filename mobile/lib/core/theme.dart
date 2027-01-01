import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class ArmoryTheme {
  static const String appVersion = 'v1.1.0';
  static const int buildNumber = 2;

  static const Color navy = Color(0xFF0F1B2D);
  static const Color navyDark = Color(0xFF0A1220);
  static const Color navySoft = Color(0xFF1A2942);
  static const Color orange = Color(0xFFEA580C);
  static const Color orangeSoft = Color(0xFFFFF1E8);
  static const Color canvas = Color(0xFFF5F4F0);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceAlt = Color(0xFFF8F8F6);
  static const Color border = Color(0xFFE5E7EB);
  static const Color textPrimary = Color(0xFF111827);
  static const Color textMuted = Color(0xFF6B7280);
  static const Color green = Color(0xFF15803D);
  static const Color greenSoft = Color(0xFFDCFCE7);
  static const Color red = Color(0xFFDC2626);
  static const Color redSoft = Color(0xFFFEE2E2);
  static const Color amber = Color(0xFFD97706);
  static const Color amberSoft = Color(0xFFFEF3C7);
  static const Color blue = Color(0xFF1D4ED8);
  static const Color blueSoft = Color(0xFFDBEAFE);

  static List<BoxShadow> softShadow = [
    BoxShadow(
      color: navy.withValues(alpha: 0.055),
      blurRadius: 20,
      offset: const Offset(0, 6),
    ),
    BoxShadow(
      color: navy.withValues(alpha: 0.025),
      blurRadius: 6,
      offset: const Offset(0, 2),
    ),
  ];

  static String formatNumber(int value) {
    return NumberFormat.decimalPattern('id_ID').format(value);
  }

  static ThemeData theme() {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: canvas,
      colorScheme: const ColorScheme.light(
        primary: navy,
        secondary: orange,
        surface: surface,
        error: red,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: canvas,
        foregroundColor: navy,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.2,
          color: navy,
        ),
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: Color(0xFFEBEAE6)),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        hintStyle: const TextStyle(color: textMuted, fontSize: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: orange, width: 1.6),
        ),
      ),
    );
  }
}
