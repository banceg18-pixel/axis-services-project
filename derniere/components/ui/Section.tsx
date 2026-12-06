import { clsx } from 'clsx';
import { Container } from './Container';
import styles from './Section.module.css';

export function Section({
  children,
  className,
  background = 'white',
  padding = 'default',
  contain = true,
  id,
  'aria-label': ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  background?: 'white' | 'grijs-100' | 'blauw';
  padding?: 'default' | 'large' | 'none';
  contain?: boolean;
  id?: string;
  'aria-label'?: string;
}) {
  const inner = contain ? <Container>{children}</Container> : children;
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={clsx(styles.section, styles[`bg-${background}`], styles[`pad-${padding}`], className)}
    >
      {inner}
    </section>
  );
}

export default Section;
