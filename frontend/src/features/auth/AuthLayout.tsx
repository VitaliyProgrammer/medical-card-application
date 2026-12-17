import type { ReactNode } from 'react';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/ui/Icon';
import { LanguageSwitch } from '../../shared/ui/LanguageSwitch';
import { Logo } from '../../shared/ui/Logo';
import styles from './AuthLayout.module.css';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  /** A second centred line under the subtitle, e.g. the product name. */
  tagline?: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, tagline, children }: AuthLayoutProps) {
  const t = useT();
  return (
    <main className={styles.page}>
      <div className={`${styles.glow} ${styles.glowTop}`} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowBottom}`} aria-hidden="true" />
      <svg className={styles.pulseLine} viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="-40,460 180,460 230,340 280,560 330,300 380,460 1480,460" />
      </svg>

      <LanguageSwitch className={styles.language} />

      <div className={styles.column}>
        <div className={styles.logo}>
          <Logo size={136} />
        </div>
        <div className={styles.card}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {tagline && <p className={styles.tagline}>{tagline}</p>}
          {children}
        </div>
        <p className={styles.footnote}>
          <Icon name="lock" size={12} />
          {t.auth.secureNote}
        </p>
      </div>
    </main>
  );
}
