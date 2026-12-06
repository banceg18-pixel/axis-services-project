import { clsx } from 'clsx';
import styles from './Container.module.css';

export function Container({
  children,
  className,
  as: Tag = 'div',
  width = 'default',
}: {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  width?: 'default' | 'narrow' | 'wide';
}) {
  return <Tag className={clsx(styles.container, styles[width], className)}>{children}</Tag>;
}

export default Container;
