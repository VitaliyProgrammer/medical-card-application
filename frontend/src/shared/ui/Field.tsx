import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import styles from './Field.module.css';
import { Icon } from './Icon';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

function FieldShell({ label, error, hint, className, children }: FieldShellProps) {
  const id = useId();
  const messageId = error || hint ? `${id}-message` : undefined;
  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children(id, messageId)}
      {error ? (
        <span id={messageId} className={styles.error} role="alert">
          {error}
        </span>
      ) : (
        hint && (
          <span id={messageId} className={styles.hint}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}

interface CommonProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
}

export function TextField({ label, error, hint, className, ...input }: CommonProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(id, describedBy) => (
        <input
          id={id}
          className={styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...input}
        />
      )}
    </FieldShell>
  );
}

interface PasswordFieldProps extends CommonProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  revealed: boolean;
  onToggleReveal: () => void;
}

// Always a real password input, so browsers offer to save and autofill it. Showing the text only
// switches the type for a moment: Chrome and Firefox keep treating a field that was ever a password as one.
export function PasswordField({ label, error, hint, className, revealed, onToggleReveal, ...input }: PasswordFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(id, describedBy) => (
        <div className={styles.passwordWrap}>
          <input
            id={id}
            type={revealed ? 'text' : 'password'}
            className={`${styles.input} ${styles.passwordInput}`}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            autoCapitalize="none"
            spellCheck={false}
            {...input}
          />
          <button
            type="button"
            className={styles.reveal}
            onClick={onToggleReveal}
            aria-label={revealed ? 'Приховати пароль' : 'Показати пароль'}
            aria-pressed={revealed}
          >
            <Icon name={revealed ? 'eyeOff' : 'eye'} size={18} />
          </button>
        </div>
      )}
    </FieldShell>
  );
}

export function SelectField({
  label,
  error,
  hint,
  className,
  children,
  ...select
}: CommonProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(id, describedBy) => (
        <select id={id} className={styles.input} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...select}>
          {children}
        </select>
      )}
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  className,
  ...textarea
}: CommonProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(id, describedBy) => (
        <textarea
          id={id}
          className={`${styles.input} ${styles.textarea}`}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...textarea}
        />
      )}
    </FieldShell>
  );
}
