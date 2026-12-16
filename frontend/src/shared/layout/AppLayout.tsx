import { NavLink, Outlet } from 'react-router';
import { useAuth, useCurrentUser } from '../auth/useAuth';
import { Avatar } from '../ui/Avatar';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';
import styles from './AppLayout.module.css';

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

interface AppLayoutProps {
  nav: NavItem[];
  caption?: string;
  roleLabel: string;
  avatarTone?: 'brand' | 'info';
}

export function AppLayout({ nav, caption, roleLabel, avatarTone = 'brand' }: AppLayoutProps) {
  const user = useCurrentUser();
  const { logout } = useAuth();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Logo />
        </div>
        {caption && <span className={styles.caption}>{caption}</span>}
        <nav className={styles.nav} aria-label="Головне меню">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.account}>
          <Avatar name={user.fullName} tone={avatarTone} />
          <div className={styles.accountText}>
            <div className={styles.accountName}>{user.fullName}</div>
            <div className={styles.accountRole}>{roleLabel}</div>
          </div>
          <button type="button" className={styles.logout} onClick={logout} title="Вийти" aria-label="Вийти">
            <Icon name="logout" />
          </button>
        </div>
      </aside>
      <div className={styles.main}>
        <Outlet />
      </div>
    </div>
  );
}
