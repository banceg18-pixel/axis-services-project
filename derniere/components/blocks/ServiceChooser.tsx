import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { Section } from '@/components/ui/Section';
import styles from './ServiceChooser.module.css';

interface Service {
  label: string;
  href: string;
  iconFile: string;
  modifier: string;
}

const defaultServices: Service[] = [
  { label: 'Acheter', href: '/acheter/', iconFile: 'service-kopen.svg', modifier: 'kopen' },
  { label: 'Vendre', href: '/vendre/', iconFile: 'service-verkopen.svg', modifier: 'verkopen' },
  {
    label: 'Enchères',
    href: '/vente-aux-encheres/',
    iconFile: 'service-veiling.svg',
    modifier: 'veiling',
  },
];

function readSvg(file: string): string {
  try {
    return fs.readFileSync(path.join(process.cwd(), 'public', 'icons', file), 'utf8');
  } catch {
    return '';
  }
}

export function ServiceChooser({
  title = "Qu'est-ce que vous voulez faire ?",
  services = defaultServices,
}: {
  title?: string;
  services?: Service[];
}) {
  return (
    <Section background="grijs-100">
      <h2 className={styles.heading}>{title}</h2>
      <div className={styles.grid}>
        {services.map((s) => {
          const svg = readSvg(s.iconFile);
          return (
            <Link key={s.href} href={s.href} className={styles.card} data-service={s.modifier}>
              <span
                className={styles.icon}
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: svg }}
              />
              <span className={styles.label}>{s.label}</span>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

export default ServiceChooser;
