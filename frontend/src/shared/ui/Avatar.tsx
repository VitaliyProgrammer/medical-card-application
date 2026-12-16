import { initials } from '../lib/format';
import styles from './Avatar.module.css';

interface AvatarProps {
  name: string;
  size?: number;
  tone?: 'brand' | 'info' | 'neutral';
}

export function Avatar({ name, size = 34, tone = 'brand' }: AvatarProps) {
  return (
    <span
      className={`${styles.avatar} ${styles[tone]}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
