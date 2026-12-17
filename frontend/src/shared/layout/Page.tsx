import type { ReactNode } from 'react';
import styles from './Page.module.css';

interface PageProps {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  narrow?: boolean;
}

/** Top bar (64px, white) + padded content area, as in every mockup screen. */
export function Page({ title, meta, actions, children, narrow = false }: PageProps) {
  return (
    <>
      <header className={styles.topbar}>
        {/* Title and meta share one text baseline, whatever their font sizes. */}
        <div className={styles.heading}>
          <h1 className={styles.title}>{title}</h1>
          {meta && <span className={styles.meta}>{meta}</span>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      <div className={`${styles.content} ${narrow ? styles.narrow : ''}`}>{children}</div>
    </>
  );
}
