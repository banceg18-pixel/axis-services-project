import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';

/// F0 — Premier lancement : bienvenue, pays et langue, opérateurs et mode économie (maquette 01 à 03).
class Onboarding extends StatefulWidget {
  const Onboarding({super.key});
  @override
  State<Onboarding> createState() => _OnboardingState();
}

class _OnboardingState extends State<Onboarding> {
  int step = 0;

  void finish() {
    final s = App.read(context);
    s.seedDemo();
    s.update(() => s.onboarded = true);
  }

  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
    duration: const Duration(milliseconds: 300),
    child: switch (step) {
      0 => _Welcome(
        key: const ValueKey(0),
        onNext: () => setState(() => step = 1),
      ),
      1 => _Preferences(
        key: const ValueKey(1),
        onBack: () => setState(() => step = 0),
        onNext: () => setState(() => step = 2),
      ),
      _ => _Networks(
        key: const ValueKey(2),
        onBack: () => setState(() => step = 1),
        onDone: finish,
      ),
    },
  );
}

class _Progress extends StatelessWidget {
  const _Progress(this.step);
  final int step;
  @override
  Widget build(BuildContext context) => Row(
    children: [
      Text(
        '0${step + 1} / 03',
        style: const TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: C.muted,
          fontFeatures: tabular,
        ),
      ),
      const SizedBox(width: 16),
      for (var i = 0; i < 3; i++) ...[
        if (i > 0) const SizedBox(width: 6),
        Expanded(
          child: ClipRRect(
            borderRadius: BorderRadius.circular(R.pill),
            child: LinearProgressIndicator(
              value: i <= step ? 1 : 0,
              minHeight: 4,
              backgroundColor: C.line,
              color: C.forest,
            ),
          ),
        ),
      ],
    ],
  );
}

/// Photos libres : Nannawa Badiya et The Chongaiman Ace (Pexels, Nigeria), Nathanaël Desmeules (Unsplash).
/// Chacune raconte une étape : payer au marché, vérifier un prix, recevoir en famille.
const _slides = [
  (
    'assets/images/onboarding_1.jpg',
    Alignment(0, 0),
    'ENVOYEZ PLUS,\nPAYEZ MOINS',
    'Le coût réel de chaque transfert, frais et taux de change compris.',
  ),
  (
    'assets/images/onboarding_2.jpg',
    Alignment(-0.1, 0),
    'DES PRIX VÉRIFIÉS\nET DATÉS',
    'Chaque offre indique sa source et la date de sa dernière vérification.',
  ),
  (
    'assets/images/onboarding_3.jpg',
    Alignment(0, 0),
    'DE L\'EUROPE À\nL\'AFRIQUE DE L\'OUEST',
    '16 pays, mobile money, banques et sociétés de transfert.',
  ),
];

/// Accueil en trois écrans qui défilent seuls toutes les 4 s (pause pendant un glissement du doigt).
class _Welcome extends StatefulWidget {
  const _Welcome({super.key, required this.onNext});
  final VoidCallback onNext;
  @override
  State<_Welcome> createState() => _WelcomeState();
}

class _WelcomeState extends State<_Welcome> {
  final pages = PageController();
  Timer? timer;
  int page = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    timer?.cancel();
    // Préchargées : sinon la photo suivante apparaît en retard pendant le défilement.
    for (final sl in _slides) {
      precacheImage(AssetImage(sl.$1), context);
    }
    if (!MediaQuery.of(context).disableAnimations) _start();
  }

  void _start() {
    timer?.cancel();
    timer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!pages.hasClients) return;
      final next = (page + 1) % _slides.length;
      next == 0
          ? pages.jumpToPage(0)
          : pages.animateToPage(
              next,
              duration: const Duration(milliseconds: 600),
              curve: motionCurve,
            );
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final saver = App.of(context).dataSaver;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: C.forestPressed,
        body: Stack(
          fit: StackFit.expand,
          children: [
            NotificationListener<ScrollStartNotification>(
              // Un glissement manuel relance le minuteur pour ne pas sauter l'écran choisi.
              onNotification: (n) {
                if (n.dragDetails != null && timer != null) _start();
                return false;
              },
              child: PageView(
                controller: pages,
                onPageChanged: (i) => setState(() => page = i),
                children: [
                  for (final s in _slides)
                    _Slide(
                      image: saver ? null : s.$1,
                      alignment: s.$2,
                      title: s.$3,
                      text: s.$4,
                    ),
                ],
              ),
            ),
            Positioned(
              left: 24,
              right: 24,
              bottom: 0,
              child: SafeArea(
                top: false,
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 16),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Semantics(
                        label: 'Écran ${page + 1} sur ${_slides.length}',
                        child: Row(
                          children: [
                            for (var i = 0; i < _slides.length; i++)
                              AnimatedContainer(
                                duration: const Duration(milliseconds: 300),
                                margin: const EdgeInsets.only(right: 6),
                                width: i == page ? 24 : 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  color: i == page
                                      ? C.accent
                                      : Colors.white.withValues(alpha: .45),
                                  borderRadius: BorderRadius.circular(R.pill),
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      Btn(
                        'COMMENCER',
                        style: BtnStyle.accent,
                        radius: R.md,
                        onPressed: widget.onNext,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Un écran : photo plein cadre assombrie vers le bas, titre et texte alignés à gauche.
class _Slide extends StatelessWidget {
  const _Slide({
    required this.image,
    required this.alignment,
    required this.title,
    required this.text,
  });
  final String? image;
  final Alignment alignment;
  final String title, text;
  @override
  Widget build(BuildContext context) => Stack(
    fit: StackFit.expand,
    children: [
      // Photo sur les deux tiers hauts : un cadre proche du format portrait des photos, donc presque pas recadré.
      if (image != null)
        FractionallySizedBox(
          alignment: Alignment.topCenter,
          heightFactor: 0.7,
          child: Stack(
            fit: StackFit.expand,
            children: [
              Image.asset(
                image!,
                fit: BoxFit.cover,
                alignment: alignment,
                excludeFromSemantics: true,
              ),
              const DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    stops: [0, 0.18, 0.78, 1],
                    colors: [
                      Color(0x55000000),
                      Color(0x00000000),
                      Color(0x0007333A),
                      C.forestPressed,
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      // Laisse la place aux points et au bouton fixes en bas.
      Positioned(
        left: 24,
        right: 24,
        bottom: 128 + MediaQuery.of(context).padding.bottom,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Semantics(
              header: true,
              child: Text(
                title,
                style: TextStyle(
                  fontSize: 30,
                  height: 1.1,
                  fontWeight: FontWeight.w800,
                  letterSpacing: -0.3,
                  color: Colors.white,
                ),
              ),
            ),
            const SizedBox(height: 10),
            Text(
              text,
              style: TextStyle(
                fontSize: 15,
                height: 1.45,
                fontWeight: FontWeight.w600,
                color: Colors.white.withValues(alpha: .9),
              ),
            ),
          ],
        ),
      ),
    ],
  );
}

class _Preferences extends StatelessWidget {
  const _Preferences({super.key, required this.onBack, required this.onNext});
  final VoidCallback onBack, onNext;

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    Widget choice(String label, String code, VoidCallback onTap) {
      final c = s.repo.country(code);
      return AppCard(
        onTap: onTap,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(
          children: [
            Flag(code, size: 44),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      color: C.muted,
                    ),
                  ),
                  Text(
                    c.name,
                    style: const TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(
                    'Devise : ${s.repo.currencyOf(code).name}',
                    style: const TextStyle(fontSize: 13, color: C.muted),
                  ),
                ],
              ),
            ),
            const Icon(Icons.expand_more_rounded, color: C.muted),
          ],
        ),
      );
    }

    return Screen(
      top: Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
        child: Row(
          children: [
            RoundIconButton(
              Icons.arrow_back_rounded,
              tooltip: 'Retour',
              onTap: onBack,
            ),
            const SizedBox(width: 16),
            const Expanded(child: _Progress(1)),
          ],
        ),
      ),
      bottom: Btn('Continuer', onPressed: onNext),
      children: [
        const SizedBox(height: 8),
        Semantics(header: true, child: Text('Où vivez-vous ?', style: T.title)),
        const Text(
          'Pour afficher votre devise et vos trajets habituels.',
          style: TextStyle(fontSize: 16, color: C.muted),
        ),
        choice('Je vis en', s.residence, () async {
          final c = await pickCountry(context, title: 'Je vis en');
          if (c != null) s.update(() => s.residence = c);
        }),
        choice('J\'envoie surtout vers', s.destination, () async {
          final c = await pickCountry(context, title: 'J\'envoie surtout vers');
          if (c != null) s.update(() => s.destination = c);
        }),
        const Text(
          'Langue',
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: C.muted,
          ),
        ),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final (code, label) in [
              ('fr', 'Français'),
              ('en', 'English'),
              ('pt', 'Português'),
            ])
              Pill(
                label,
                selected: s.lang == code,
                onTap: () => s.update(() => s.lang = code),
              ),
          ],
        ),
      ],
    );
  }
}

class _Networks extends StatelessWidget {
  const _Networks({super.key, required this.onBack, required this.onDone});
  final VoidCallback onBack, onDone;

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final nets = <Provider>{
      ...s.repo.networksIn(s.residence),
      ...s.repo.networksIn(s.destination),
    }.toList();
    return Screen(
      top: Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
        child: Row(
          children: [
            RoundIconButton(
              Icons.arrow_back_rounded,
              tooltip: 'Retour',
              onTap: onBack,
            ),
            const SizedBox(width: 16),
            const Expanded(child: _Progress(2)),
          ],
        ),
      ),
      bottom: Btn('C\'est parti', onPressed: onDone),
      children: [
        const SizedBox(height: 8),
        Semantics(header: true, child: Text('Vos opérateurs', style: T.title)),
        const Text(
          'Facultatif. Nous les présélectionnerons dans vos comparaisons.',
          style: TextStyle(fontSize: 16, color: C.muted),
        ),
        if (nets.isEmpty)
          const Text(
            'Aucun service de mobile money suivi pour ces pays.',
            style: TextStyle(color: C.muted),
          )
        else
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final n in nets)
                Pill(
                  n.name,
                  leading: Logo(n, size: 24),
                  selected: s.networks.contains(n.id),
                  icon: s.networks.contains(n.id) ? Icons.check_rounded : null,
                  onTap: () => s.update(
                    () => s.networks.contains(n.id)
                        ? s.networks.remove(n.id)
                        : s.networks.add(n.id),
                  ),
                ),
            ],
          ),
        const SizedBox(height: 8),
        AppCard(
          padding: EdgeInsets.zero,
          child: SwitchRow(
            title: 'Économie de données',
            subtitle: 'Pas d\'images, réponses compressées. Utile en 3G.',
            value: s.dataSaver,
            onChanged: (v) => s.update(() => s.dataSaver = v),
          ),
        ),
      ],
    );
  }
}
