import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'data/repository.dart';
import 'screens/compare.dart';
import 'screens/follows.dart';
import 'screens/home.dart';
import 'screens/onboarding.dart';
import 'screens/profile.dart';
import 'screens/providers.dart';
import 'state.dart';
import 'theme.dart';
import 'widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await initializeDateFormatting('fr');
  final state = AppState(Repository(), await SharedPreferences.getInstance());
  runApp(App(state: state, child: const ComparateurApp()));
}

class ComparateurApp extends StatelessWidget {
  const ComparateurApp({super.key});

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    return MaterialApp(
      title: 'Comparateur de frais',
      debugShowCheckedModeBanner: false,
      theme: buildTheme(),
      // shortcut: seul le français est rédigé ; l'anglais et le portugais changent les formats système, pas encore les textes.
      locale: Locale(s.lang),
      supportedLocales: const [Locale('fr'), Locale('en'), Locale('pt')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: s.onboarded ? const Shell() : const Onboarding(),
    );
  }
}

/// Onglet actif de la barre de navigation ; modifiable depuis n'importe quel écran.
final tab = ValueNotifier<int>(0);

/// Sous-onglet de Suivis à ouvrir (0 alertes, 1 favoris, 2 historique).
final followsTab = ValueNotifier<int>(0);

class Shell extends StatelessWidget {
  const Shell({super.key});

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: tab,
    builder: (context, i, _) => Scaffold(
      body: IndexedStack(
        index: i,
        children: const [
          HomeScreen(),
          ProvidersScreen(),
          FollowsScreen(),
          ProfileScreen(),
        ],
      ),
      bottomNavigationBar: _NavBar(index: i),
    ),
  );
}

/// Barre de navigation (référence) : fond blanc, coins hauts arrondis, icône et libellé,
/// onglet actif en couleur de marque avec icône pleine. « Comparer » ouvre le simulateur.
class _NavBar extends StatelessWidget {
  const _NavBar({required this.index});
  final int index;

  @override
  Widget build(BuildContext context) {
    Widget item(
      IconData icon,
      IconData activeIcon,
      String label, {
      int? tabIndex,
      VoidCallback? onTap,
    }) {
      final active = tabIndex == index;
      final color = active ? C.forest : C.lineStrong;
      return Expanded(
        child: Semantics(
          selected: active,
          button: true,
          label: label,
          child: InkResponse(
            onTap: onTap ?? () => tab.value = tabIndex!,
            radius: 36,
            child: ExcludeSemantics(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  AnimatedSwitcher(
                    duration: Mo.press,
                    child: Icon(
                      active ? activeIcon : icon,
                      key: ValueKey(active),
                      color: color,
                      size: 26,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    label,
                    maxLines: 1,
                    style: T.caption.copyWith(
                      color: active ? C.forest : C.muted,
                      fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(R.xl)),
        boxShadow: [
          BoxShadow(
            color: Color(0x140F2529),
            blurRadius: 24,
            offset: Offset(0, -6),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 68,
          child: Row(
            children: [
              item(
                Icons.home_outlined,
                Icons.home_rounded,
                'Accueil',
                tabIndex: 0,
              ),
              item(
                Icons.storefront_outlined,
                Icons.storefront_rounded,
                'Prestataires',
                tabIndex: 1,
              ),
              item(
                Icons.compare_arrows_rounded,
                Icons.compare_arrows_rounded,
                'Comparer',
                onTap: () => push(context, const CompareScreen()),
              ),
              item(
                Icons.notifications_none_rounded,
                Icons.notifications_rounded,
                'Suivis',
                tabIndex: 2,
              ),
              item(
                Icons.account_circle_outlined,
                Icons.account_circle_rounded,
                'Profil',
                tabIndex: 3,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
