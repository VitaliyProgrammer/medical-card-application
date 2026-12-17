import { useEffect, type RefObject } from 'react';

// Closes a popover on a click outside `ref` or on Escape (then the caller usually returns focus to its trigger). Shared by the calendar and the dropdowns.
export function useDismiss(open: boolean, ref: RefObject<HTMLElement | null>, onDismiss: (reason: 'outside' | 'escape') => void) {
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) onDismiss('outside');
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onDismiss('escape');
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, ref, onDismiss]);
}
