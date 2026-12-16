import { useId } from 'react';
import styles from './Logo.module.css';

export function Logo({ size = 28 }: { size?: number }) {
  // useId keeps the gradient id unique when the logo appears twice on one page.
  const gradientId = useId();
  return (
    <span className={styles.logo}>
      <svg width={size} height={size} viewBox="0 0 30 30" fill="none" aria-hidden="true">
        <rect width="30" height="30" rx="9" fill={`url(#${gradientId})`} />
        <path
          d="M5 15h4l2.5-7 4 14 2.5-7H25"
          stroke="#fff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF6B4A" />
            <stop offset="1" stopColor="#DA2A2A" />
          </linearGradient>
        </defs>
      </svg>
      <span className={styles.name} style={{ fontSize: size * 0.66 }}>
        Pulse
      </span>
    </span>
  );
}
