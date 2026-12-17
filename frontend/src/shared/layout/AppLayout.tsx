import { NavLink, Outlet } from 'react-router';
import { useAuth, useCurrentUser } from '../auth/useAuth';
import { useT, type Messages } from '../i18n';
import { Avatar } from '../ui/Avatar';
import { Icon } from '../ui/Icon';
import { LanguageSwitch } from '../ui/LanguageSwitch';
import { Logo } from '../ui/Logo';
import styles from './AppLayout.module.css';

/** Texts are picked at render time, so they follow the current language. */
export type Text = (t: Messages) => string;

export interface NavItem {
  to: string;
  label: Text;
  end?: boolean;
}

interface AppLayoutProps {
  nav: NavItem[];
  caption?: Text;
  roleLabel: Text;
  avatarTone?: 'brand' | 'info';
}

export function AppLayout({ nav, caption, roleLabel, avatarTone = 'brand' }: AppLayoutProps) {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const t = useT();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Logo />
        </div>
        {caption && <span className={styles.caption}>{caption(t)}</span>}
        <nav className={styles.nav} aria-label={t.nav.mainMenu}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
            >
              {item.label(t)}
            </NavLink>
          ))}
        </nav>
        <LanguageSwitch className={styles.language} />
        <div className={styles.account}>
          <Avatar name={user.fullName} tone={avatarTone} />
          <div className={styles.accountText}>
            <div className={styles.accountName}>{user.fullName}</div>
            <div className={styles.accountRole}>{roleLabel(t)}</div>
          </div>
          <button type="button" className={styles.logout} onClick={logout} title={t.nav.logout} aria-label={t.nav.logout}>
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
