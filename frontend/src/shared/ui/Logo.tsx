import styles from './Logo.module.css';

/** The round Taborovets Medical Card emblem; it already contains the name, so no wordmark next to it. */
export function Logo({ size = 140 }: { size?: number }) {
  return (
    <img
      src="/logo.png"
      width={size}
      height={size}
      className={styles.emblem}
      alt="Taborovets Medical Card"
    />
  );
}
