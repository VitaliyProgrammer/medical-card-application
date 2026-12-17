import { useCallback, useId, useRef, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { enGB, uk } from 'react-day-picker/locale';
import { useLanguage, useT } from '../i18n';
import 'react-day-picker/style.css';
import styles from './DateField.module.css';
import fieldStyles from './Field.module.css';
import picker from './Picker.module.css';
import { useDismiss } from '../hooks/useDismiss';
import { Icon } from './Icon';

// The backend speaks "YYYY-MM-DD". Parsing it by hand keeps the date local: new Date("1990-03-12")
// would be UTC midnight and show the previous day for anyone west of Greenwich.
function parseIsoDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function toIsoDate(date: Date): string {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: Date;
  min?: Date;
  placeholder?: string;
  /** Which edge of the field the calendar lines up with; 'end' for fields near the right side. */
  align?: 'start' | 'end';
  error?: string;
  className?: string;
}

export function DateField({
  label,
  value,
  onChange,
  max,
  min = new Date(1900, 0, 1),
  placeholder,
  align = 'start',
  error,
  className,
}: DateFieldProps) {
  const id = useId();
  const t = useT();
  const language = useLanguage();
  const longDate = new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const monthName = new Intl.DateTimeFormat(t.locale, { month: 'long' });
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selected = parseIsoDate(value);
  // An empty field opens on the current month, kept inside the allowed range.
  const now = new Date();
  const initialMonth = max && now > max ? max : now < min ? min : now;

  const close = useCallback((reason: 'outside' | 'escape') => {
    setOpen(false);
    if (reason === 'escape') triggerRef.current?.focus();
  }, []);
  useDismiss(open, rootRef, close);

  function choose(date: Date | undefined) {
    onChange(date ? toIsoDate(date) : '');
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={rootRef} className={[fieldStyles.field, picker.root, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`${fieldStyles.input} ${picker.trigger}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={selected ? picker.value : picker.placeholder}>
          {selected ? longDate.format(selected).replace(/\s*р\.$/, '') : (placeholder ?? t.common.chooseDate)}
        </span>
        <Icon name="calendar" size={18} />
      </button>
      {error && (
        <span className={fieldStyles.error} role="alert">
          {error}
        </span>
      )}

      {open && (
        <div className={`${picker.popover} ${styles.panel} ${align === 'end' ? picker.alignEnd : ''}`} role="dialog" aria-label={label}>
          <DayPicker
            className={styles.calendar}
            mode="single"
            locale={language === 'uk' ? uk : enGB}
            weekStartsOn={1}
            captionLayout="dropdown"
            reverseYears
            startMonth={min}
            endMonth={max}
            defaultMonth={selected ?? initialMonth}
            disabled={max ? [{ before: min }, { after: max }] : { before: min }}
            selected={selected}
            onSelect={choose}
            formatters={{ formatMonthDropdown: (month) => capitalize(monthName.format(month)) }}
            autoFocus
          />
          {selected && (
            <div className={styles.footer}>
              <button type="button" className={styles.clear} onClick={() => choose(undefined)}>
                {t.common.clear}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
