import styles from './Logo.module.css';

interface LogoProps {
  /** Diameter of the round emblem in px. */
  size?: number;
  /** Show the "Taborovets / Medical Card" wordmark next to the emblem (the emblem's own text is unreadable when small). */
  withName?: boolean;
}

export function Logo({ size = 40, withName = true }: LogoProps) {
  return (
    <span className={styles.logo}>
      <img
        src="/logo.png"
        width={size}
        height={size}
        className={styles.emblem}
        alt={withName ? '' : 'Taborovets Medical Card'}
      />
      {withName && (
        <span className={styles.name}>
          <span className={styles.title}>Taborovets</span>
          <span className={styles.subtitle}>Medical Card</span>
        </span>
      )}
    </span>
  );
}
