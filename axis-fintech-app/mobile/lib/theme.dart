import 'package:flutter/material.dart';

/// Design system — voir docs/design-system.md.
abstract final class C {
  static const bg = Color(0xFFFFFFFF);

  /// Cartes et champs : gris très doux, pour se détacher du fond blanc.
  static const surface = Color(0xFFF9F7F2);

  /// Vert citron vif : action principale sur fond sombre uniquement. Texte forest dessus.
  static const accent = Color(0xFFE6FF2B);
  static const sand = Color(0xFFEFECE4);
  static const line = Color(0xFFE8E5DD);

  /// Gris de la palette : traits, bordures, icônes inactives. Jamais pour du texte (3,4:1).
  static const lineStrong = Color(0xFF898A8D);
  static const ink = Color(0xFF0F2529);

  /// Texte secondaire : gris de la palette assombri pour rester lisible (6,3:1 sur blanc).
  static const muted = Color(0xFF5C5E62);

  /// Couleur de marque (palette) : bleu-vert profond.
  static const forest = Color(0xFF0B4650);
  static const forestPressed = Color(0xFF07333A);

  /// Liens et icônes actives sur fond clair.
  static const leaf = Color(0xFF0E5F6B);
  static const sage = Color(0xFF9CC3C8);
  static const mint = Color(0xFFE4EFF0);

  /// Mise en valeur sur fond de marque (mot du titre, étiquette « Moins cher »).
  static const lime = Color(0xFFE6FF2B);
  static const onForestMuted = Color(0xFFB4CCD0);
  static const promo = Color(0xFF6E4E00);
  static const promoSoft = Color(0xFFF3E6C4);
  static const danger = Color(0xFFB3261E);
  static const dangerSoft = Color(0xFFF8E6E3);
  static const focus = Color(0xFF2F5D8A);

  // Fiabilité A à D (texte, fond).
  static const rel = {
    'A': (Color(0xFF14674F), Color(0xFFE2F1EA)),
    'B': (Color(0xFF2F5D8A), Color(0xFFE5ECF3)),
    'C': (Color(0xFF865300), Color(0xFFF6ECD6)),
    'D': (Color(0xFF5F6360), Color(0xFFECEBE7)),
  };
}

/// Rayons sobres : badges 6, contrôles (boutons, champs) 10, cartes 12, feuilles et cartes héros 16, puces en pilule.
abstract final class R {
  static const sm = 6.0, md = 10.0, lg = 12.0, xl = 16.0, pill = 999.0;
}

/// Échelle typographique (Plus Jakarta Sans, intégrée à l'app). Couleur : celle du thème, sauf `copyWith`.
abstract final class T {
  static TextStyle _s(
    double size,
    double line,
    FontWeight w, [
    double tracking = 0,
  ]) => TextStyle(
    fontSize: size,
    height: line / size,
    fontWeight: w,
    letterSpacing: tracking,
  );

  /// Titres d'accueil sur photo.
  static final display = _s(30, 34, FontWeight.w800, -0.3);

  /// Titre de page (connexion, article, grand titre d'onglet).
  static final title = _s(24, 30, FontWeight.w700, -0.3);

  /// Titre de l'en-tête, titres de section, nom de prestataire.
  static final heading = _s(17, 24, FontWeight.w600, -0.1);
  static final body = _s(15, 22, FontWeight.w500);
  static final bodyStrong = _s(15, 20, FontWeight.w600);

  /// Texte secondaire : 13 px minimum pour rester lisible.
  static final bodyS = _s(13, 18, FontWeight.w500);
  static final label = _s(13, 16, FontWeight.w600);
  static final caption = _s(12, 16, FontWeight.w600);
  static final button = _s(16, 20, FontWeight.w700);

  /// Montants : chiffres tabulaires pour qu'ils s'alignent.
  static final amount = _s(
    17,
    22,
    FontWeight.w700,
  ).copyWith(fontFeatures: tabular);
}

/// Mouvement : 160 ms pour un appui, 300 ms pour un changement d'état, 500 ms pour une entrée.
abstract final class Mo {
  static const press = Duration(milliseconds: 160);
  static const state = Duration(milliseconds: 300);
  static const enter = Duration(milliseconds: 500);
  static const shimmer = Duration(milliseconds: 1500);

  /// Durée simulée d'un chargement de données (squelette visible).
  static const load = Duration(milliseconds: 900);
}

const motionCurve = Cubic(0.2, 0, 0, 1);

const shadowFloat = [
  BoxShadow(color: Color(0x2E0B4650), blurRadius: 32, offset: Offset(0, 12)),
];
const shadowSheet = [
  BoxShadow(color: Color(0x1F0F2529), blurRadius: 32, offset: Offset(0, -8)),
];

const tabular = [FontFeature.tabularFigures()];

ThemeData buildTheme() {
  final base = ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: C.forest,
      primary: C.forest,
      onPrimary: Colors.white,
      surface: C.surface,
      onSurface: C.ink,
      error: C.danger,
    ),
    scaffoldBackgroundColor: C.bg,
    fontFamily: 'PlusJakartaSans',
  );
  final text = base.textTheme.apply(bodyColor: C.ink, displayColor: C.ink);
  return base.copyWith(
    textTheme: text.copyWith(
      headlineLarge: text.headlineLarge?.merge(T.display),
      titleLarge: text.titleLarge?.merge(T.title),
      titleMedium: text.titleMedium?.merge(T.heading),
      bodyLarge: text.bodyLarge?.merge(T.body),
      bodyMedium: text.bodyMedium?.merge(T.body),
      bodySmall: text.bodySmall?.merge(T.bodyS),
      labelLarge: text.labelLarge?.merge(T.bodyStrong),
      labelSmall: text.labelSmall?.merge(T.caption),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: C.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(R.md),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(R.md),
        borderSide: BorderSide.none,
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(R.md),
        borderSide: const BorderSide(color: C.forest, width: 2),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(R.md),
        borderSide: const BorderSide(color: C.danger, width: 1.5),
      ),
      labelStyle: const TextStyle(color: C.muted, fontWeight: FontWeight.w600),
      hintStyle: const TextStyle(color: C.muted),
    ),
    switchTheme: SwitchThemeData(
      trackColor: WidgetStateProperty.resolveWith(
        (s) => s.contains(WidgetState.selected) ? C.forest : C.lineStrong,
      ),
      thumbColor: const WidgetStatePropertyAll(Colors.white),
      trackOutlineColor: const WidgetStatePropertyAll(Colors.transparent),
    ),
    checkboxTheme: CheckboxThemeData(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: Colors.white,
      showDragHandle: true,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(R.xl)),
      ),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(R.xl)),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: C.ink,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(R.md)),
    ),
    dividerTheme: const DividerThemeData(color: C.line, thickness: 1, space: 1),
    pageTransitionsTheme: const PageTransitionsTheme(
      builders: {TargetPlatform.android: FadeForwardsPageTransitionsBuilder()},
    ),
  );
}
