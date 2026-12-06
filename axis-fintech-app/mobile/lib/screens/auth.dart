import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../format.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'content.dart';

final _emailRe = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');

/// Indicatifs téléphoniques des pays couverts.
const dialCodes = {
  'BJ': '+229',
  'BF': '+226',
  'CI': '+225',
  'GW': '+245',
  'ML': '+223',
  'NE': '+227',
  'SN': '+221',
  'TG': '+228', //
  'NG': '+234',
  'GH': '+233',
  'GN': '+224',
  'SL': '+232',
  'LR': '+231',
  'GM': '+220',
  'CV': '+238',
  'MR': '+222',
  'FR': '+33',
  'BE': '+32',
  'ES': '+34',
  'IT': '+39',
  'DE': '+49',
  'PT': '+351',
  'GB': '+44',
  'CH': '+41',
};

/// F9-01 — Inscription et connexion par e-mail, Google ou Apple.
/// shortcut: aucun serveur ; tout e-mail et mot de passe valides ouvrent une session de démonstration.
/// Le mot de passe n'est jamais enregistré sur l'appareil.
class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key, required this.reason, this.signUp = true});
  final String reason;
  final bool signUp;
  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  late bool signUp = widget.signUp;
  final name = TextEditingController(),
      email = TextEditingController(),
      password = TextEditingController(),
      phone = TextEditingController();
  bool cgu = false, hidden = true, busy = false;

  /// Étape de l'inscription : 0 numéro, 1 opérateurs, 2 informations.
  int step = 0;

  /// Pays de résidence et opérateurs, préremplis depuis l'accueil, pour présélectionner ses réseaux.
  late String country = App.read(context).residence;
  late final Set<String> nets = {...App.read(context).networks};
  String? error;

  @override
  void dispose() {
    for (final c in [name, email, password, phone]) {
      c.dispose();
    }
    super.dispose();
  }

  String? _validate() {
    if (signUp && name.text.trim().isEmpty) return 'Indiquez votre nom.';
    if (!_emailRe.hasMatch(email.text.trim()))
      return 'Adresse e-mail invalide.';
    if (password.text.length < 8)
      return 'Le mot de passe doit faire au moins 8 caractères.';
    if (signUp && !cgu) return 'Acceptez les conditions pour créer un compte.';
    return null;
  }

  Future<void> _submit() async {
    final e = _validate();
    if (e != null) return setState(() => error = e);
    setState(() {
      error = null;
      busy = true;
    });
    final s = App.read(context);
    await s.repo.submit();
    final mail = email.text.trim();
    _done(
      signUp ? name.text.trim() : mail.split('@').first,
      signUp ? _contact : mail,
      'E-mail',
    );
  }

  void _done(String userName, String contact, String method) {
    final s = App.read(context);
    s.update(() {
      s.user = UserAccount(userName, contact, method);
      s.consents = {...s.consents, 'cgu': true};
      if (signUp) {
        s.residence = country;
        s.networks = {...nets};
      }
    });
    s.seedAccountDemo();
    Navigator.pop(context);
    toast(context, signUp ? 'Compte créé.' : 'Vous êtes connecté.');
  }

  @override
  Widget build(BuildContext context) {
    final page = signUp ? _signUpStep() : _login();
    return PopScope(
      // Le retour système ramène à l'étape précédente plutôt que de quitter l'inscription.
      canPop: !signUp || step == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: Scaffold(
        body: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(8, 4, 24, 0),
                child: Row(
                  children: [
                    IconButton(
                      tooltip: 'Retour',
                      onPressed: _back,
                      icon: const Icon(
                        Icons.chevron_left_rounded,
                        size: 30,
                        color: C.ink,
                      ),
                    ),
                    if (signUp) ...[
                      const SizedBox(width: 8),
                      Expanded(child: _Steps(current: step, total: 3)),
                      const SizedBox(width: 12),
                      Text(
                        '${step + 1}/3',
                        style: T.label.copyWith(color: C.muted),
                      ),
                    ],
                  ],
                ),
              ),
              Expanded(
                child: AnimatedSwitcher(
                  duration: Mo.state,
                  transitionBuilder: (child, a) => FadeTransition(
                    opacity: a,
                    child: SlideTransition(
                      position: Tween(
                        begin: const Offset(0.06, 0),
                        end: Offset.zero,
                      ).animate(a),
                      child: child,
                    ),
                  ),
                  child: KeyedSubtree(
                    key: ValueKey('$signUp$step'),
                    child: page,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _back() {
    if (signUp && step > 0) {
      setState(() {
        step--;
        error = null;
      });
    } else {
      Navigator.maybePop(context);
    }
  }

  void _next() {
    final e = switch (step) {
      0 =>
        phone.text.replaceAll(RegExp(r'\D'), '').length < 8
            ? 'Numéro trop court : vérifiez-le.'
            : null,
      _ => null,
    };
    setState(() {
      error = e;
      if (e == null) step++;
    });
  }

  /// Gabarit commun d'une étape : titre, texte, contenu, action principale en bas.
  Widget _stepPage({
    required String title,
    required String text,
    required List<Widget> children,
    required Widget action,
    List<Widget> footer = const [],
  }) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(24, 24, 24, 24),
      children: [
        Semantics(header: true, child: Text(title, style: T.title)),
        const SizedBox(height: 6),
        Text(text, style: T.body.copyWith(color: C.muted)),
        const SizedBox(height: 28),
        ...children,
        if (error != null)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: Text(error!, style: T.bodyStrong.copyWith(color: C.danger)),
          ),
        const SizedBox(height: 24),
        action,
        ...footer,
      ],
    );
  }

  Widget _signUpStep() {
    final s = App.read(context);
    final c = s.repo.country(country);
    return switch (step) {
      // 1. Le numéro donne le pays, donc les opérateurs à proposer.
      0 => _stepPage(
        title: 'Votre numéro',
        text: 'Il nous indique votre pays et les opérateurs disponibles chez vous.',
        children: [
          Row(
            children: [
              Press(
                semanticLabel:
                    'Indicatif ${dialCodes[country]}, ${c.name}. Modifier',
                onTap: () async {
                  final picked = await pickCountry(
                    context,
                    title: 'Votre pays',
                  );
                  if (picked == null || !mounted) return;
                  final available = App.read(context).repo
                      .networksIn(picked)
                      .map((n) => n.id)
                      .toSet();
                  setState(() {
                    country = picked;
                    nets.retainWhere(available.contains);
                  });
                },
                child: ExcludeSemantics(
                  child: Container(
                    height: 56,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    decoration: BoxDecoration(
                      color: C.surface,
                      borderRadius: BorderRadius.circular(R.md),
                    ),
                    child: Row(
                      children: [
                        Flag(country, size: 26),
                        const SizedBox(width: 8),
                        Text(dialCodes[country]!, style: T.bodyStrong),
                        const Icon(
                          Icons.expand_more_rounded,
                          color: C.muted,
                          size: 20,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _Field(
                  controller: phone,
                  hint: 'Numéro de téléphone',
                  icon: Icons.phone_iphone_rounded,
                  autofill: AutofillHints.telephoneNumberNational,
                  keyboard: TextInputType.phone,
                  formatters: const [PhoneInput()],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            '${c.name} · ${c.currency}',
            style: T.bodyS.copyWith(color: C.muted),
          ),
        ],
        action: Btn('Continuer', onPressed: _next),
        footer: [const SizedBox(height: 20), _switchLink()],
      ),
      // 2. Les opérateurs du pays, avec leur logo.
      1 => _stepPage(
        title: 'Vos opérateurs',
        text:
            'Ceux que vous utilisez au ${c.name}. Nous les présélectionnerons dans vos comparaisons.',
        children: [_networks()],
        action: Btn(
          nets.isEmpty ? 'Passer cette étape' : 'Continuer',
          style: nets.isEmpty ? BtnStyle.outline : BtnStyle.forest,
          onPressed: _next,
        ),
      ),
      // 3. L'identité, ou Google / Apple.
      _ => _stepPage(
        title: 'Vos informations',
        text: 'Dernière étape. Ou continuez avec Google ou Apple.',
        children: [
          _Field(
            controller: name,
            hint: 'Votre nom',
            icon: Icons.person_rounded,
            autofill: AutofillHints.name,
          ),
          const SizedBox(height: 14),
          _Field(
            controller: email,
            hint: 'Votre e-mail',
            icon: Icons.mail_rounded,
            autofill: AutofillHints.email,
            keyboard: TextInputType.emailAddress,
          ),
          const SizedBox(height: 14),
          _passwordField(AutofillHints.newPassword),
          const SizedBox(height: 12),
          _cgu(),
        ],
        action: Btn('Créer mon compte', busy: busy, onPressed: _submit),
        footer: [const SizedBox(height: 24), _socials()],
      ),
    };
  }

  Widget _login() => _stepPage(
    title: 'Bon retour !',
    text: 'Connectez-vous pour retrouver vos alertes et vos favoris.',
    children: [
      _Field(
        controller: email,
        hint: 'Votre e-mail',
        icon: Icons.mail_rounded,
        autofill: AutofillHints.email,
        keyboard: TextInputType.emailAddress,
      ),
      const SizedBox(height: 14),
      _passwordField(AutofillHints.password),
      Align(
        alignment: Alignment.centerRight,
        child: TextButton(
          onPressed: _forgot,
          style: TextButton.styleFrom(
            foregroundColor: C.leaf,
            minimumSize: const Size(48, 44),
          ),
          child: const Text(
            'Mot de passe oublié ?',
            style: TextStyle(fontWeight: FontWeight.w700),
          ),
        ),
      ),
    ],
    action: Btn('Se connecter', busy: busy, onPressed: _submit),
    footer: [
      const SizedBox(height: 24),
      _socials(),
      const SizedBox(height: 24),
      _switchLink(),
    ],
  );

  Widget _passwordField(String autofill) => _Field(
    controller: password,
    hint: 'Votre mot de passe (8 caractères min.)',
    icon: Icons.password_rounded,
    autofill: autofill,
    obscure: hidden,
    suffix: IconButton(
      tooltip: hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe',
      onPressed: () => setState(() => hidden = !hidden),
      icon: Icon(
        hidden ? Icons.visibility_outlined : Icons.visibility_off_outlined,
        color: C.muted,
      ),
    ),
  );

  Widget _cgu() {
    final link = T.bodyS.copyWith(color: C.leaf, fontWeight: FontWeight.w700);
    return MergeSemantics(
      child: Row(
        children: [
          Checkbox(
            value: cgu,
            onChanged: (v) => setState(() => cgu = v!),
            activeColor: C.forest,
          ),
          Expanded(
            child: Text.rich(
              TextSpan(
                children: [
                  const TextSpan(text: "J'accepte les "),
                  TextSpan(
                    text: "conditions d'utilisation",
                    style: link,
                    recognizer: TapGestureRecognizer()
                      ..onTap = () => push(context, const LegalScreen()),
                  ),
                  const TextSpan(text: ' et la '),
                  TextSpan(
                    text: 'politique de confidentialité',
                    style: link,
                    recognizer: TapGestureRecognizer()
                      ..onTap = () => push(context, const LegalScreen()),
                  ),
                ],
              ),
              style: T.bodyS,
            ),
          ),
        ],
      ),
    );
  }

  Widget _socials() => Column(
    children: [
      const Row(
        children: [
          Expanded(child: Divider()),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 12),
            child: Text('ou', style: TextStyle(color: C.muted)),
          ),
          Expanded(child: Divider()),
        ],
      ),
      const SizedBox(height: 20),
      Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          _Social(
            label: 'Continuer avec Google',
            onTap: () => _done('Vous', _contact, 'Google'),
            child: Image.asset(
              'assets/images/google_g.png',
              width: 22,
              height: 22,
            ),
          ),
          const SizedBox(width: 20),
          _Social(
            label: 'Continuer avec Apple',
            onTap: () => _done('Vous', _contact, 'Apple'),
            child: const Icon(Icons.apple, size: 26, color: C.ink),
          ),
        ],
      ),
    ],
  );

  Widget _switchLink() => Center(
    child: Text.rich(
      TextSpan(
        children: [
          TextSpan(
            text: signUp ? 'Déjà un compte ? ' : 'Pas encore de compte ? ',
          ),
          TextSpan(
            text: signUp ? 'Se connecter' : "S'inscrire",
            style: T.bodyStrong.copyWith(color: C.leaf),
            recognizer: TapGestureRecognizer()
              ..onTap = () => setState(() {
                signUp = !signUp;
                step = 0;
                error = null;
              }),
          ),
        ],
      ),
      style: T.body,
    ),
  );

  /// Contact affiché dans le profil : le numéro saisi à l'inscription, sinon le compte externe.
  String get _contact => phone.text.trim().isEmpty
      ? 'Compte externe'
      : '${dialCodes[country]} ${phone.text.trim()}';

  /// Opérateurs mobile money du pays choisi, avec leur logo.
  Widget _networks() {
    final list = App.read(context).repo.networksIn(country);
    if (list.isEmpty) {
      return Text(
        "Aucun opérateur mobile money suivi dans ce pays pour l'instant.",
        style: T.bodyS.copyWith(color: C.muted),
      );
    }
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final n in list)
          Pill(
            n.name,
            leading: Logo(n, size: 24),
            selected: nets.contains(n.id),
            onTap: () => setState(
              () => nets.contains(n.id) ? nets.remove(n.id) : nets.add(n.id),
            ),
          ),
      ],
    );
  }

  /// Mot de passe oublié : parcours dédié, sans exiger l'e-mail au préalable.
  void _forgot() =>
      push(context, ForgotPasswordScreen(email: email.text.trim()));
}

/// Code accepté tant qu'aucun serveur n'envoie de vrai code.
const demoOtp = '123456';

/// Réinitialisation du mot de passe en trois pages : e-mail, code reçu, nouveau mot de passe.
/// shortcut: aucun e-mail n'est envoyé ; le code de démonstration est $demoOtp, à brancher sur l'API d'authentification.
class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key, this.email = ''});
  final String email;
  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  late final email = TextEditingController(text: widget.email);
  final code = TextEditingController(),
      password = TextEditingController(),
      confirm = TextEditingController();
  int step = 0;
  bool hidden = true, busy = false;
  String? error;

  @override
  void dispose() {
    for (final c in [email, code, password, confirm]) {
      c.dispose();
    }
    super.dispose();
  }

  void _back() {
    if (step == 0) {
      Navigator.maybePop(context);
      return;
    }
    setState(() {
      step--;
      error = null;
    });
  }

  Future<void> _next() async {
    final e = switch (step) {
      0 =>
        _emailRe.hasMatch(email.text.trim())
            ? null
            : 'Adresse e-mail invalide.',
      1 =>
        code.text == demoOtp
            ? null
            : 'Code incorrect. Vérifiez le dernier e-mail reçu.',
      _ =>
        password.text.length < 8
            ? 'Le mot de passe doit faire au moins 8 caractères.'
            : (confirm.text != password.text
                  ? 'Les mots de passe ne correspondent pas.'
                  : null),
    };
    if (e != null) return setState(() => error = e);
    setState(() {
      busy = true;
      error = null;
    });
    await App.read(context).repo.submit();
    if (!mounted) return;
    if (step < 2) {
      setState(() {
        busy = false;
        step++;
      });
      return;
    }
    // Retour à la connexion, prête à l'emploi.
    Navigator.pop(context);
    toast(context, 'Mot de passe modifié. Connectez-vous avec le nouveau.');
  }

  @override
  Widget build(BuildContext context) {
    final (title, text, field, cta) = switch (step) {
      0 => (
        'Mot de passe oublié',
        "Entrez l'e-mail de votre compte. Nous vous envoyons un code à 6 chiffres.",
        _Field(
          controller: email,
          hint: 'Votre e-mail',
          icon: Icons.mail_rounded,
          autofill: AutofillHints.email,
          keyboard: TextInputType.emailAddress,
        ),
        'Recevoir le code',
      ),
      1 => (
        'Saisissez le code',
        'Envoyé à ${email.text.trim()}. Mode démonstration : le code est $demoOtp.',
        TextField(
          controller: code,
          autofocus: true,
          keyboardType: TextInputType.number,
          maxLength: 6,
          textAlign: TextAlign.center,
          autofillHints: const [AutofillHints.oneTimeCode],
          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
          style: T.title.copyWith(letterSpacing: 14, fontFeatures: tabular),
          decoration: const InputDecoration(
            hintText: '••••••',
            counterText: '',
            labelText: 'Code à 6 chiffres',
          ),
        ),
        'Vérifier',
      ),
      _ => (
        'Nouveau mot de passe',
        "Choisissez-en un d'au moins 8 caractères.",
        Column(
          children: [
            _Field(
              controller: password,
              hint: 'Nouveau mot de passe',
              icon: Icons.password_rounded,
              autofill: AutofillHints.newPassword,
              obscure: hidden,
              suffix: IconButton(
                tooltip: hidden
                    ? 'Afficher le mot de passe'
                    : 'Masquer le mot de passe',
                onPressed: () => setState(() => hidden = !hidden),
                icon: Icon(
                  hidden
                      ? Icons.visibility_outlined
                      : Icons.visibility_off_outlined,
                  color: C.muted,
                ),
              ),
            ),
            const SizedBox(height: 14),
            _Field(
              controller: confirm,
              hint: 'Confirmez le mot de passe',
              icon: Icons.password_rounded,
              autofill: AutofillHints.newPassword,
              obscure: hidden,
            ),
          ],
        ),
        'Enregistrer',
      ),
    };
    return PopScope(
      canPop: step == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: Scaffold(
        body: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(8, 4, 24, 0),
                child: Row(
                  children: [
                    IconButton(
                      tooltip: 'Retour',
                      onPressed: _back,
                      icon: const Icon(
                        Icons.chevron_left_rounded,
                        size: 30,
                        color: C.ink,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(child: _Steps(current: step, total: 3)),
                    const SizedBox(width: 12),
                    Text(
                      '${step + 1}/3',
                      style: T.label.copyWith(color: C.muted),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: AnimatedSwitcher(
                  duration: Mo.state,
                  child: ListView(
                    key: ValueKey(step),
                    padding: const EdgeInsets.all(24),
                    children: [
                      Semantics(
                        header: true,
                        child: Text(title, style: T.title),
                      ),
                      const SizedBox(height: 6),
                      Text(text, style: T.body.copyWith(color: C.muted)),
                      const SizedBox(height: 28),
                      field,
                      if (error != null)
                        Padding(
                          padding: const EdgeInsets.only(top: 10),
                          child: Text(
                            error!,
                            style: T.bodyStrong.copyWith(color: C.danger),
                          ),
                        ),
                      const SizedBox(height: 24),
                      Btn(cta, busy: busy, onPressed: _next),
                      if (step == 1)
                        TextButton(
                          onPressed: () =>
                              toast(context, 'Un nouveau code a été envoyé.'),
                          style: TextButton.styleFrom(
                            foregroundColor: C.leaf,
                            minimumSize: const Size(48, 44),
                          ),
                          child: const Text(
                            'Renvoyer le code',
                            style: TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ),
                    ],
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

/// Champ en pilule, fond gris doux, icône à gauche (référence de l'utilisateur).
class _Field extends StatelessWidget {
  const _Field({
    required this.controller,
    required this.hint,
    required this.icon,
    required this.autofill,
    this.keyboard,
    this.formatters,
    this.obscure = false,
    this.suffix,
  });
  final TextEditingController controller;
  final String hint, autofill;
  final IconData icon;
  final TextInputType? keyboard;
  final List<TextInputFormatter>? formatters;
  final bool obscure;
  final Widget? suffix;
  @override
  Widget build(BuildContext context) {
    final pill = OutlineInputBorder(
      borderRadius: BorderRadius.circular(R.md),
      borderSide: BorderSide.none,
    );
    return TextField(
      controller: controller,
      obscureText: obscure,
      keyboardType: keyboard,
      inputFormatters: formatters,
      autofillHints: [autofill],
      decoration: InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(color: C.muted),
        prefixIcon: Padding(
          padding: const EdgeInsets.only(left: 18, right: 10),
          child: Icon(icon, color: C.leaf, size: 20),
        ),
        suffixIcon: suffix,
        contentPadding: const EdgeInsets.symmetric(
          vertical: 18,
          horizontal: 20,
        ),
        border: pill,
        enabledBorder: pill,
        focusedBorder: pill.copyWith(
          borderSide: const BorderSide(color: C.forest, width: 2),
        ),
      ),
    );
  }
}

class _Social extends StatelessWidget {
  const _Social({
    required this.label,
    required this.onTap,
    required this.child,
  });
  final String label;
  final VoidCallback onTap;
  final Widget child;
  @override
  Widget build(BuildContext context) => Tooltip(
    message: label,
    child: Press(
      onTap: onTap,
      semanticLabel: label,
      child: Container(
        width: 56,
        height: 56,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: Colors.white,
          border: Border.all(color: C.lineStrong, width: 1.5),
        ),
        child: child,
      ),
    ),
  );
}

/// Segments de progression de l'inscription.
class _Steps extends StatelessWidget {
  const _Steps({required this.current, required this.total});
  final int current, total;
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: Row(
      children: [
        for (var i = 0; i < total; i++) ...[
          if (i > 0) const SizedBox(width: 4),
          Expanded(
            child: AnimatedContainer(
              duration: Mo.enter,
              curve: motionCurve,
              height: 4,
              decoration: BoxDecoration(
                color: i <= current ? C.forest : C.line,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
        ],
      ],
    ),
  );
}
