import Link from 'next/link';
import { clsx } from 'clsx';
import styles from './Button.module.css';
import { Icon } from './Icon';

type Variant = 'primary' | 'secondary' | 'diap' | 'ghost' | 'cta';
type Size = 'small' | 'default' | 'large';

interface CommonProps {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: string;
  iconRight?: boolean;
  className?: string;
  children: React.ReactNode;
}

type ButtonAsLink = CommonProps & {
  href: string;
  external?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className'>;

type ButtonAsButton = CommonProps & {
  href?: undefined;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'>;

export function Button(props: ButtonAsLink | ButtonAsButton) {
  const {
    variant = 'primary',
    size = 'default',
    block,
    icon,
    iconRight,
    className,
    children,
    ...rest
  } = props;

  const cls = clsx(
    styles.button,
    styles[variant],
    size !== 'default' && styles[size],
    block && styles.block,
    className,
  );

  const content = (
    <>
      {icon && !iconRight && <Icon name={icon} />}
      <span>{children}</span>
      {icon && iconRight && <Icon name={icon} />}
    </>
  );

  if ('href' in props && props.href !== undefined) {
    const { href, external, ...anchorRest } = rest as ButtonAsLink;
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      return (
        <a
          href={href}
          className={cls}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          {...anchorRest}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} {...anchorRest}>
        {content}
      </Link>
    );
  }

  return (
    <button className={cls} {...(rest as ButtonAsButton)}>
      {content}
    </button>
  );
}

export default Button;
