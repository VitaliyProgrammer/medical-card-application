// A handful of inline icons from the mockup; no icon library needed for ~10 glyphs.
const paths = {
  search: <><circle cx="7" cy="7" r="5" /><path d="M11 11l3.5 3.5" /></>,
  clock: <><circle cx="8" cy="8" r="6" /><path d="M8 5v3.5l2.5 1.6" /></>,
  upload: <><path d="M8 2v8" /><path d="M4.5 6.5L8 3l3.5 3.5" /><path d="M2.5 13.5h11" /></>,
  download: <><path d="M8 2v8" /><path d="M4.5 6.5L8 10l3.5-3.5" /><path d="M2.5 13.5h11" /></>,
  lock: <><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></>,
  file: <><path d="M4 1.5h5.5L13 5v9.5H4z" /><path d="M9.5 1.5V5H13" /></>,
  logout: <><path d="M6 14H3V2h3" /><path d="M10 11l3-3-3-3" /><path d="M13 8H6" /></>,
  trash: <><path d="M2.5 4h11" /><path d="M6 4V2.5h4V4" /><path d="M4 4l.7 9.5h6.6L12 4" /></>,
  plus: <><path d="M8 3v10" /><path d="M3 8h10" /></>,
  link: <><path d="M6.5 9.5l3-3" /><path d="M7 4.5l1.3-1.3a2.5 2.5 0 0 1 3.5 3.5L10.5 8" /><path d="M9 11.5l-1.3 1.3a2.5 2.5 0 0 1-3.5-3.5L5.5 8" /></>,
  eye: <><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2" /></>,
  eyeOff: <><path d="M6.3 3.7A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.8 2.3" /><path d="M4.2 4.9A11 11 0 0 0 1.5 8S4 12.5 8 12.5a6.4 6.4 0 0 0 3.3-.9" /><path d="M6.6 6.6a2 2 0 0 0 2.8 2.8" /><path d="M2 2l12 12" /></>,
  calendar: <><rect x="2" y="3" width="12" height="11" rx="2" /><path d="M2 6.5h12" /><path d="M5.5 1.5v3" /><path d="M10.5 1.5v3" /></>,
  check: <path d="M3 8.5l3.2 3L13 4.5" />,
  alert: <><circle cx="8" cy="8" r="6.5" /><path d="M8 4.8v3.6" /><path d="M8 11.1v.1" /></>,
  chevronDown: <path d="M4 6l4 4 4-4" />,
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
