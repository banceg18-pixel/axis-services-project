import 'package:flutter/material.dart';

import 'format.dart';
import 'models.dart';
import 'screens/auth.dart';
import 'state.dart';
import 'theme.dart';

const relLabels = {
  'A': 'Vérifié en direct',
  'B': 'Vérifié récemment',
  'C': 'Vérifié ce mois-ci',
  'D': 'Estimation à confirmer',
};

/// Effet d'appui à 0,97 (maquette).
class Press extends StatefulWidget {
  const Press({super.key, required this.child, this.onTap, this.semanticLabel});
  final Widget child;
  final VoidCallback? onTap;
  final String? semanticLabel;
  @override
  State<Press> createState() => _PressState();
}

class _PressState extends State<Press> {
  bool _down = false;
  @override
  Widget build(BuildContext context) => Semantics(
    button: widget.onTap != null,
    label: widget.semanticLabel,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: widget.onTap,
      onTapDown: widget.onTap == null
          ? null
          : (_) => setState(() => _down = true),
      onTapUp: (_) => setState(() => _down = false),
      onTapCancel: () => setState(() => _down = false),
      child: AnimatedScale(
        scale: _down ? 0.97 : 1,
        duration: const Duration(milliseconds: 150),
        child: widget.child,
      ),
    ),
  );
}

/// Entrée en cascade : fondu + montée de 14 px (maquette).
class Stagger extends StatelessWidget {
  const Stagger({
    super.key,
    required this.children,
    this.gap = 0,
    this.crossAxisAlignment = CrossAxisAlignment.stretch,
  });
  final List<Widget> children;
  final double gap;
  final CrossAxisAlignment crossAxisAlignment;

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.of(context).disableAnimations;
    return Column(
      crossAxisAlignment: crossAxisAlignment,
      children: [
        for (var i = 0; i < children.length; i++) ...[
          if (i > 0 && gap > 0) SizedBox(height: gap),
          still
              ? children[i]
              : TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0, end: 1),
                  duration: Duration(milliseconds: 500 + 60 * i.clamp(0, 6)),
                  curve: Interval(
                    (60 * i.clamp(0, 6)) / (500 + 60 * i.clamp(0, 6)),
                    1,
                    curve: motionCurve,
                  ),
                  builder: (_, t, child) => Opacity(
                    opacity: t,
                    child: Transform.translate(
                      offset: Offset(0, 14 * (1 - t)),
                      child: child,
                    ),
                  ),
                  child: children[i],
                ),
        ],
      ],
    );
  }
}

enum BtnStyle { forest, accent, white, outline, danger, ghost }

class Btn extends StatelessWidget {
  const Btn(
    this.label, {
    super.key,
    this.onPressed,
    this.icon,
    this.leading,
    this.radius = R.md,
    this.style = BtnStyle.forest,
    this.height = 56,
    this.busy = false,
    this.expand = true,
  });
  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;

  /// Logo affiché avant le libellé (ex. Google).
  final Widget? leading;
  final double radius;
  final BtnStyle style;
  final double height;
  final bool busy, expand;

  @override
  Widget build(BuildContext context) {
    final (bg, fg, border) = switch (style) {
      BtnStyle.forest => (C.forest, Colors.white, null),
      BtnStyle.accent => (C.accent, C.forest, null),
      BtnStyle.white => (Colors.white, C.forest, null),
      BtnStyle.outline => (Colors.white, C.ink, C.line),
      BtnStyle.danger => (C.dangerSoft, C.danger, null),
      BtnStyle.ghost => (Colors.transparent, C.leaf, null),
    };
    final disabled = onPressed == null || busy;
    return Press(
      onTap: disabled ? null : onPressed,
      child: Opacity(
        opacity: onPressed == null ? 0.5 : 1,
        child: Container(
          height: height,
          width: expand ? double.infinity : null,
          padding: const EdgeInsets.symmetric(horizontal: 24),
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(radius),
            border: border == null ? null : Border.all(color: border),
          ),
          alignment: Alignment.center,
          child: busy
              ? SizedBox(
                  width: 22,
                  height: 22,
                  child: CircularProgressIndicator(strokeWidth: 2.5, color: fg),
                )
              : Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (leading != null) ...[
                      leading!,
                      const SizedBox(width: 10),
                    ],
                    Flexible(
                      child: Text(
                        label,
                        overflow: TextOverflow.ellipsis,
                        style: T.button.copyWith(color: fg),
                      ),
                    ),
                    if (icon != null) ...[
                      const SizedBox(width: 8),
                      Icon(icon, color: fg, size: 20),
                    ],
                  ],
                ),
        ),
      ),
    );
  }
}

class RoundIconButton extends StatelessWidget {
  const RoundIconButton(
    this.icon, {
    super.key,
    required this.tooltip,
    this.onTap,
    this.bg = Colors.transparent,
    this.fg = C.ink,
    this.size = 44,
  });
  final IconData icon;
  final String tooltip;
  final VoidCallback? onTap;
  final Color bg, fg;
  final double size;
  @override
  Widget build(BuildContext context) => Tooltip(
    message: tooltip,
    child: Press(
      onTap: onTap,
      semanticLabel: tooltip,
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
        child: Icon(icon, color: fg, size: 24),
      ),
    ),
  );
}

/// En-tête d'écran (56 px) : chevron de retour à gauche, titre centré, action facultative à droite.
class TopBar extends StatelessWidget {
  const TopBar({
    super.key,
    this.title,
    this.subtitle,
    this.close = false,
    this.action,
    this.onBack,
  });
  final String? title, subtitle;
  final bool close;
  final Widget? action;
  final VoidCallback? onBack;

  @override
  Widget build(BuildContext context) {
    final canPop = Navigator.of(context).canPop();
    return SizedBox(
      height: subtitle == null ? 56 : 64,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8),
        child: Row(
          children: [
            SizedBox(
              width: 48,
              child: canPop || onBack != null
                  ? IconButton(
                      tooltip: close ? 'Fermer' : 'Retour',
                      onPressed:
                          onBack ?? () => Navigator.of(context).maybePop(),
                      icon: Icon(
                        close
                            ? Icons.close_rounded
                            : Icons.chevron_left_rounded,
                        size: close ? 24 : 30,
                        color: C.ink,
                      ),
                    )
                  : null,
            ),
            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (title != null)
                    Semantics(
                      header: true,
                      child: Text(
                        title!,
                        textAlign: TextAlign.center,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: T.heading,
                      ),
                    ),
                  if (subtitle != null)
                    Text(
                      subtitle!,
                      textAlign: TextAlign.center,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: T.bodyS.copyWith(color: C.muted),
                    ),
                ],
              ),
            ),
            SizedBox(width: 48, child: action),
          ],
        ),
      ),
    );
  }
}

class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.color = C.surface,
    this.onTap,
    this.radius = R.lg,
    this.border = C.line,
  });
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color color;
  final VoidCallback? onTap;
  final double radius;
  final Color? border;
  @override
  Widget build(BuildContext context) {
    final box = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(radius),
        border: border == null ? null : Border.all(color: border!),
      ),
      child: child,
    );
    return onTap == null ? box : Press(onTap: onTap, child: box);
  }
}

/// Pastille d'initiales (logos sans image, drapeaux).
class Initials extends StatelessWidget {
  const Initials(
    this.text, {
    super.key,
    this.size = 40,
    this.bg = C.sand,
    this.fg = C.muted,
    this.square = false,
    this.border,
  });
  final String text;
  final double size;
  final Color bg, fg;
  final bool square;
  final Color? border;
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        shape: square ? BoxShape.rectangle : BoxShape.circle,
        borderRadius: square ? BorderRadius.circular(R.md) : null,
        border: border == null ? null : Border.all(color: border!, width: 2),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: size * 0.3,
          fontWeight: FontWeight.w700,
          color: fg,
        ),
      ),
    ),
  );
}

/// Deux pastilles de pays superposées (FR → ML).
class CorridorBadge extends StatelessWidget {
  const CorridorBadge(this.from, this.to, {super.key, this.size = 36});
  final String from, to;
  final double size;
  @override
  Widget build(BuildContext context) => SizedBox(
    width: size * 2 - 12,
    height: size,
    child: Stack(
      children: [
        Flag(from, size: size, border: Colors.white),
        Positioned(
          left: size - 12,
          child: Flag(to, size: size, border: Colors.white),
        ),
      ],
    ),
  );
}

class RelBadge extends StatelessWidget {
  const RelBadge(this.letter, {super.key, this.full = false});
  final String letter;
  final bool full;
  @override
  Widget build(BuildContext context) {
    final (fg, bg) = C.rel[letter]!;
    return Semantics(
      label: 'Fiabilité $letter : ${relLabels[letter]}',
      child: ExcludeSemantics(
        child: Container(
          height: 24,
          padding: const EdgeInsets.symmetric(horizontal: 8),
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(R.sm),
            border: letter == 'D'
                ? Border.all(
                    color: fg,
                    width: 1,
                    strokeAlign: BorderSide.strokeAlignInside,
                  )
                : null,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 7,
                height: 7,
                decoration: BoxDecoration(color: fg, shape: BoxShape.circle),
              ),
              const SizedBox(width: 5),
              Text(
                full ? '$letter · ${relLabels[letter]}' : letter,
                style: TextStyle(
                  color: fg,
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class Tag extends StatelessWidget {
  const Tag(
    this.text, {
    super.key,
    this.bg = C.lime,
    this.fg = C.forest,
    this.icon,
  });
  final String text;
  final Color bg, fg;
  final IconData? icon;
  @override
  Widget build(BuildContext context) => Container(
    height: 26,
    padding: const EdgeInsets.symmetric(horizontal: 10),
    decoration: BoxDecoration(
      color: bg,
      borderRadius: BorderRadius.circular(R.pill),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (icon != null) ...[
          Icon(icon, size: 14, color: fg),
          const SizedBox(width: 4),
        ],
        Text(
          text,
          style: TextStyle(
            color: fg,
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    ),
  );
}

/// Puce sélectionnable (filtres, modes de réception).
class Pill extends StatelessWidget {
  const Pill(
    this.label, {
    super.key,
    required this.selected,
    required this.onTap,
    this.icon,
    this.leading,
  });
  final String label;
  final bool selected;
  final VoidCallback onTap;
  final IconData? icon;

  /// Logo affiché avant le libellé (opérateur).
  final Widget? leading;
  @override
  Widget build(BuildContext context) => Semantics(
    selected: selected,
    child: Press(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        height: 40,
        padding: EdgeInsets.only(left: leading == null ? 16 : 8, right: 16),
        decoration: BoxDecoration(
          color: selected ? C.forest : C.surface,
          borderRadius: BorderRadius.circular(R.pill),
          border: selected ? null : Border.all(color: C.line),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (leading != null) ...[leading!, const SizedBox(width: 8)],
            if (icon != null) ...[
              Icon(icon, size: 16, color: selected ? Colors.white : C.ink),
              const SizedBox(width: 6),
            ],
            Text(
              label,
              style: TextStyle(
                color: selected ? Colors.white : C.ink,
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

/// Onglets en pilule (J'envoie / Il reçoit, Alertes / Favoris / Historique).
class PillTabs extends StatelessWidget {
  const PillTabs({
    super.key,
    required this.labels,
    required this.index,
    required this.onChanged,
    this.track = C.surface,
  });
  final List<String> labels;
  final int index;
  final ValueChanged<int> onChanged;
  final Color track;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(4),
    decoration: BoxDecoration(
      color: track,
      borderRadius: BorderRadius.circular(R.md),
      border: Border.all(color: C.line),
    ),
    child: Row(
      children: [
        for (var i = 0; i < labels.length; i++)
          Expanded(
            child: Semantics(
              selected: i == index,
              button: true,
              child: GestureDetector(
                onTap: () => onChanged(i),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 150),
                  height: 44,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: i == index ? C.forest : Colors.transparent,
                    borderRadius: BorderRadius.circular(R.md - 4),
                  ),
                  child: Text(
                    labels[i],
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: i == index ? Colors.white : C.muted,
                    ),
                  ),
                ),
              ),
            ),
          ),
      ],
    ),
  );
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.title, {super.key, this.action, this.onAction});
  final String title;
  final String? action;
  final VoidCallback? onAction;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 4),
    child: Row(
      children: [
        Expanded(
          child: Semantics(header: true, child: Text(title, style: T.heading)),
        ),
        if (action != null)
          TextButton(
            onPressed: onAction,
            style: TextButton.styleFrom(
              foregroundColor: C.leaf,
              minimumSize: const Size(48, 44),
            ),
            child: Row(
              children: [
                Text(
                  action!,
                  style: const TextStyle(fontWeight: FontWeight.w600),
                ),
                const Icon(Icons.chevron_right_rounded, size: 18),
              ],
            ),
          ),
      ],
    ),
  );
}

/// Ligne de réglage ou de liste.
class RowItem extends StatelessWidget {
  const RowItem({
    super.key,
    required this.title,
    this.subtitle,
    this.icon,
    this.trailing,
    this.onTap,
    this.color = C.ink,
    this.divider = true,
  });
  final String title;
  final String? subtitle;
  final IconData? icon;
  final Widget? trailing;
  final VoidCallback? onTap;
  final Color color;
  final bool divider;
  @override
  Widget build(BuildContext context) => InkWell(
    onTap: onTap,
    child: Container(
      constraints: const BoxConstraints(minHeight: 60),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      decoration: BoxDecoration(
        border: divider
            ? const Border(bottom: BorderSide(color: C.line))
            : null,
      ),
      child: Row(
        children: [
          if (icon != null) ...[
            Container(
              width: 40,
              height: 40,
              decoration: const BoxDecoration(
                color: C.mint,
                shape: BoxShape.circle,
              ),
              child: Icon(
                icon,
                size: 20,
                color: color == C.ink ? C.forest : color,
              ),
            ),
            const SizedBox(width: 14),
          ],
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: T.bodyStrong.copyWith(color: color)),
                if (subtitle != null)
                  Text(subtitle!, style: T.bodyS.copyWith(color: C.muted)),
              ],
            ),
          ),
          trailing ??
              (onTap != null
                  ? const Icon(Icons.chevron_right_rounded, color: C.muted)
                  : const SizedBox()),
        ],
      ),
    ),
  );
}

/// Grand montant : partie principale, devise à 60 % (maquette « amount »).
class BigAmount extends StatelessWidget {
  const BigAmount(
    this.value,
    this.currency, {
    super.key,
    this.size = 40,
    this.color = C.ink,
  });
  final double value;
  final String currency;
  final double size;
  final Color color;
  @override
  Widget build(BuildContext context) {
    final s = amount(value, currency);
    final comma = s.indexOf(',');
    final main = comma < 0 ? s : s.substring(0, comma);
    final tail = '${comma < 0 ? '' : s.substring(comma)} ${symbol(currency)}';
    return Semantics(
      label: money(value, currency),
      child: ExcludeSemantics(
        child: Text.rich(
          TextSpan(
            children: [
              TextSpan(
                text: main,
                style: TextStyle(fontSize: size, height: 1.1),
              ),
              TextSpan(
                text: tail,
                style: TextStyle(fontSize: size * 0.6, letterSpacing: -0.5),
              ),
            ],
          ),
          style: TextStyle(
            fontWeight: FontWeight.w700,
            letterSpacing: -1.5,
            color: color,
            fontFeatures: tabular,
          ),
        ),
      ),
    );
  }
}

class InfoBanner extends StatelessWidget {
  const InfoBanner({
    super.key,
    required this.icon,
    required this.title,
    this.text,
    this.color = C.mint,
    this.fg = C.forest,
    this.onTap,
    this.action,
  });
  final IconData icon;
  final String title;
  final String? text, action;
  final Color color, fg;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => AppCard(
    color: color,
    onTap: onTap,
    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: const BoxDecoration(
            color: Colors.white,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, size: 20, color: fg),
        ),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: T.bodyStrong),
              if (text != null)
                Text(text!, style: T.bodyS.copyWith(color: C.muted)),
              if (action != null)
                Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Row(
                    children: [
                      Text(
                        action!,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: C.leaf,
                        ),
                      ),
                      const Icon(
                        Icons.chevron_right_rounded,
                        size: 16,
                        color: C.leaf,
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ],
    ),
  );
}

class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.text,
    this.action,
    this.onAction,
  });
  final IconData icon;
  final String title, text;
  final String? action;
  final VoidCallback? onAction;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 32, horizontal: 12),
    child: Column(
      children: [
        Container(
          width: 96,
          height: 96,
          decoration: const BoxDecoration(
            color: C.mint,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, size: 40, color: C.forest),
        ),
        const SizedBox(height: 16),
        Text(title, textAlign: TextAlign.center, style: T.heading),
        const SizedBox(height: 6),
        Text(
          text,
          textAlign: TextAlign.center,
          style: const TextStyle(color: C.muted, fontSize: 14, height: 1.45),
        ),
        if (action != null) ...[
          const SizedBox(height: 18),
          Btn(action!, onPressed: onAction, expand: false, height: 48),
        ],
      ],
    ),
  );
}

/// Contenu de page défilant avec marges latérales de 20 px.
class Screen extends StatelessWidget {
  const Screen({
    super.key,
    required this.children,
    this.top,
    this.bottom,
    this.gap = 16,
    this.padding = const EdgeInsets.fromLTRB(20, 8, 20, 24),
  });
  final List<Widget> children;
  final Widget? top, bottom;
  final double gap;
  final EdgeInsets padding;
  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      bottom: bottom == null,
      child: Column(
        children: [
          ?top,
          Expanded(
            child: ListView(
              padding: padding,
              children: [Stagger(gap: gap, children: children)],
            ),
          ),
          if (bottom != null)
            Container(
              padding: EdgeInsets.fromLTRB(
                20,
                12,
                20,
                12 + MediaQuery.of(context).padding.bottom,
              ),
              decoration: const BoxDecoration(
                color: Colors.white,
                boxShadow: shadowSheet,
                borderRadius: BorderRadius.vertical(top: Radius.circular(R.lg)),
              ),
              child: bottom,
            ),
        ],
      ),
    ),
  );
}

Future<T?> push<T>(BuildContext context, Widget page) =>
    Navigator.of(context).push<T>(MaterialPageRoute(builder: (_) => page));

void toast(BuildContext context, String text) => ScaffoldMessenger.of(context)
  ..hideCurrentSnackBar()
  ..showSnackBar(SnackBar(content: Text(text)));

/// Ouvre la connexion si l'utilisateur n'a pas de compte (F9-01). Renvoie true s'il est connecté.
Future<bool> requireAccount(
  BuildContext context, {
  String reason = 'Créez des alertes et retrouvez vos favoris.',
}) async {
  final s = App.read(context);
  if (s.user != null) return true;
  await push(context, AuthScreen(reason: reason));
  return s.user != null;
}

/// Sélecteur de pays en feuille du bas.
Future<String?> pickCountry(
  BuildContext context, {
  required String title,
  bool Function(String code)? where,
}) {
  final s = App.read(context);
  final list = s.repo.countryList
      .where((c) => where == null || where(c.code))
      .toList();
  return showModalBottomSheet<String>(
    context: context,
    isScrollControlled: true,
    builder: (ctx) => DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.75,
      maxChildSize: 0.92,
      builder: (_, ctrl) => Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
            child: Text(title, style: Theme.of(ctx).textTheme.titleMedium),
          ),
          Expanded(
            child: ListView(
              controller: ctrl,
              children: [
                for (final group in [
                  ('Afrique de l\'Ouest', false),
                  ('Europe', true),
                ])
                  if (list.any((c) => c.europe == group.$2)) ...[
                    Padding(
                      padding: const EdgeInsets.fromLTRB(20, 12, 20, 4),
                      child: Text(
                        group.$1.toUpperCase(),
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: C.muted,
                          letterSpacing: 0.6,
                        ),
                      ),
                    ),
                    for (final c in list.where((c) => c.europe == group.$2))
                      ListTile(
                        minTileHeight: 56,
                        leading: Flag(c.code, size: 36),
                        title: Text(
                          c.name,
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                        subtitle: Text(
                          c.uemoa ? '${c.currency} · UEMOA' : c.currency,
                        ),
                        onTap: () => Navigator.pop(ctx, c.code),
                      ),
                  ],
              ],
            ),
          ),
        ],
      ),
    ),
  );
}

/// Interrupteur avec libellé, lu d'un seul tenant par les lecteurs d'écran.
class SwitchRow extends StatelessWidget {
  const SwitchRow({
    super.key,
    required this.title,
    this.subtitle,
    required this.value,
    required this.onChanged,
  });
  final String title;
  final String? subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;
  @override
  Widget build(BuildContext context) => MergeSemantics(
    child: InkWell(
      onTap: () => onChanged(!value),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: T.bodyStrong),
                  if (subtitle != null)
                    Text(subtitle!, style: T.bodyS.copyWith(color: C.muted)),
                ],
              ),
            ),
            Switch(value: value, onChanged: onChanged),
          ],
        ),
      ),
    ),
  );
}

/// Bloc gris d'un squelette de chargement.
class Bone extends StatelessWidget {
  const Bone({
    super.key,
    this.width,
    this.height = 12,
    this.radius = 6,
    this.circle = false,
  });
  final double? width;
  final double height, radius;
  final bool circle;
  @override
  Widget build(BuildContext context) => Container(
    width: circle ? height : width,
    height: height,
    decoration: BoxDecoration(
      color: C.sand,
      shape: circle ? BoxShape.circle : BoxShape.rectangle,
      borderRadius: circle ? null : BorderRadius.circular(radius),
    ),
  );
}

/// Reflet qui balaie un squelette (1,5 s). Immobile si l'utilisateur a réduit les animations.
class Shimmer extends StatefulWidget {
  const Shimmer({super.key, required this.child});
  final Widget child;
  @override
  State<Shimmer> createState() => _ShimmerState();
}

class _ShimmerState extends State<Shimmer> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: Mo.shimmer)
    ..repeat();
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.of(context).disableAnimations) return widget.child;
    return Semantics(
      label: 'Chargement',
      child: ExcludeSemantics(
        child: AnimatedBuilder(
          animation: c,
          child: widget.child,
          builder: (_, child) => ShaderMask(
            blendMode: BlendMode.srcATop,
            shaderCallback: (r) => LinearGradient(
              begin: Alignment(-1.5 + 3 * c.value, 0),
              end: Alignment(-0.5 + 3 * c.value, 0),
              colors: const [
                Color(0x00FFFFFF),
                Color(0x99FFFFFF),
                Color(0x00FFFFFF),
              ],
            ).createShader(r),
            child: child,
          ),
        ),
      ),
    );
  }
}

/// Squelette d'une liste de cartes (logo, deux lignes, montant).
class SkeletonCards extends StatelessWidget {
  const SkeletonCards({super.key, this.count = 4, this.hero = false});
  final int count;
  final bool hero;
  @override
  Widget build(BuildContext context) => Shimmer(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (hero) ...[
          const Bone(height: 190, radius: R.xl),
          const SizedBox(height: 16),
        ],
        for (var i = 0; i < count; i++) ...[
          if (i > 0) const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              border: Border.all(color: C.line),
              borderRadius: BorderRadius.circular(R.lg),
            ),
            child: Row(
              children: [
                const Bone(width: 44, height: 44, radius: R.md),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      FractionallySizedBox(
                        widthFactor: [0.7, 0.5, 0.6][i % 3],
                        child: const Bone(height: 13),
                      ),
                      const SizedBox(height: 8),
                      FractionallySizedBox(
                        widthFactor: [0.45, 0.35, 0.4][i % 3],
                        child: const Bone(height: 10),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),
                const Bone(width: 64, height: 14),
              ],
            ),
          ),
        ],
      ],
    ),
  );
}

/// Affiche [skeleton] le temps d'un chargement simulé, puis [child] en fondu.
/// shortcut: délai fixe tant qu'il n'y a pas d'API ; à remplacer par l'état réel de la requête.
class Loaded extends StatefulWidget {
  const Loaded({super.key, required this.skeleton, required this.child});
  final Widget skeleton, child;
  @override
  State<Loaded> createState() => _LoadedState();
}

class _LoadedState extends State<Loaded> {
  bool ready = false;
  @override
  void initState() {
    super.initState();
    Future<void>.delayed(Mo.load, () {
      if (mounted) setState(() => ready = true);
    });
  }

  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
    duration: Mo.state,
    child: ready
        ? KeyedSubtree(key: const ValueKey(1), child: widget.child)
        : widget.skeleton,
  );
}

/// Effet d'une promotion en clair : frais ajoutés → l'expéditeur paie moins ; frais déduits → le destinataire reçoit plus.
String promoEffect(Quote q) {
  final p = q.promo!;
  if (p.received > q.received)
    return 'Il recevrait ${money(p.received, q.receiveCurrency)} au lieu de ${money(q.received, q.receiveCurrency)}.';
  return 'Vous paieriez ${money(p.debited, q.sendCurrency)} au lieu de ${money(q.debited, q.sendCurrency)} (coût total ${pct(p.costPct)}).';
}

/// Logos des opérateurs réels (identification nominative). Sources : Wikimedia Commons (MTN et Orange en domaine
/// public, Moov Money en CC BY-SA 4.0) et icônes des sites officiels (Wave, Celtiis).
const _logos = {
  'mtn': ('assets/logos/mtn.png', Color(0xFFFFCC00)),
  'moov': ('assets/logos/moov.png', Colors.white),
  'orange': ('assets/logos/orange.png', Color(0xFFFF7900)),
  'wave': ('assets/logos/wave.png', Color(0xFF1DC8FF)),
  'celtiis': ('assets/logos/celtiis.png', Color(0xFF1B3F7C)),
};

/// Logo d'un prestataire ; ses initiales s'il n'en a pas (prestataires de démonstration).
class Logo extends StatelessWidget {
  const Logo(
    this.provider, {
    super.key,
    this.size = 40,
    this.square = true,
    this.bg = C.sand,
    this.fg = C.muted,
  });
  final Provider provider;
  final double size;
  final bool square;
  final Color bg, fg;
  @override
  Widget build(BuildContext context) {
    final l = _logos[provider.id];
    if (l == null)
      return Initials(
        provider.initials,
        size: size,
        square: square,
        bg: bg,
        fg: fg,
      );
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(provider.id == 'mtn' ? size * 0.12 : 0),
        decoration: BoxDecoration(
          color: l.$2,
          borderRadius: BorderRadius.circular(size <= 28 ? size / 2 : R.md),
          border: Border.all(color: C.line),
        ),
        clipBehavior: Clip.antiAlias,
        child: Image.asset(
          l.$1,
          fit: BoxFit.contain,
          filterQuality: FilterQuality.medium,
        ),
      ),
    );
  }
}

/// Drapeau carré aux coins légèrement arrondis (PNG du domaine public, flagcdn.com). Le nom du pays est toujours écrit à côté.
class Flag extends StatelessWidget {
  const Flag(this.code, {super.key, this.size = 40, this.border});
  final String code;
  final double size;
  final Color? border;
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(R.sm),
        border: Border.all(
          color: border ?? C.line,
          width: border == null ? 1 : 2,
        ),
        image: DecorationImage(
          image: AssetImage('assets/flags/${code.toLowerCase()}.png'),
          fit: BoxFit.cover,
        ),
      ),
    ),
  );
}
