import { setLanguage, useLanguage, useT, type Language } from '../i18n';
import styles from './LanguageSwitch.module.css';

const OPTIONS: { value: Language; label: string }[] = [
  { value: 'uk', label: 'УКР' },
  { value: 'en', label: 'EN' },
];

export function LanguageSwitch({ className }: { className?: string }) {
  const language = useLanguage();
  const t = useT();
  return (
    <div className={[styles.switch, className].filter(Boolean).join(' ')} role="group" aria-label={t.common.languageSwitch}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.value}
          aria-pressed={language === option.value}
          className={`${styles.option} ${language === option.value ? styles.active : ''}`}
          onClick={() => setLanguage(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
