'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { fieldClass } from '@/components/forms/fields';
import { cn } from '@/lib/cn';

/**
 * A dropdown in the site's own look, where the native list can't be styled
 * (on Windows it showed white text on white): a field-like button showing
 * the choice (or a dimmed placeholder), opening a dark list right under it
 * whose options light up on hover or with the arrow keys, the chosen one in
 * green with a tick. Keyboard: ↑/↓ open and move, Home/End jump, Enter or
 * Space pick, Escape or Tab close, a letter jumps to the next option
 * starting with it. Clicking outside closes it. When the screen has no room
 * for the list below the field (and more above), it opens upwards.
 */
export default function Select({
  id,
  value,
  options,
  placeholder,
  invalid,
  onChange,
}: {
  id: string;
  value: string;
  options: string[];
  placeholder: string;
  invalid?: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const optionId = (i: number) => `${listId}-${i}`;

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const show = () => {
    const box = root.current?.getBoundingClientRect();
    if (box) {
      /* the list: about 44px an option, plus its padding and the gap */
      const needed = options.length * 44 + 20;
      const below = window.innerHeight - box.bottom;
      setUp(below < needed && box.top > below);
    }
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i]);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        if (!open) show();
        else setActive((a) => Math.min(last, Math.max(0, a + (e.key === 'ArrowDown' ? 1 : -1))));
        break;
      case 'Home':
      case 'End':
        if (!open) return;
        e.preventDefault();
        setActive(e.key === 'Home' ? 0 : last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) pick(active);
        else show();
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        /* type-ahead: the next option starting with the letter typed */
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const from = open ? active : options.indexOf(value);
          for (let step = 1; step <= options.length; step++) {
            const i = (from + step + options.length) % options.length;
            if (options[i].toLowerCase().startsWith(e.key.toLowerCase())) {
              setActive(i);
              if (!open) onChange(options[i]);
              break;
            }
          }
        }
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(active) : undefined}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={cn(fieldClass, 'flex items-center justify-between gap-3 text-left', open && 'border-green')}
      >
        <span className={cn('truncate', !value && 'text-white/40')}>{value || placeholder}</span>
        <svg
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          aria-hidden
          className={cn('shrink-0 text-white/60 transition-transform duration-300', open && 'rotate-180 text-green')}
        >
          <path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <ul
        id={listId}
        role="listbox"
        aria-labelledby={id}
        className={cn(
          'absolute inset-x-0 z-30 rounded-label border border-white/10 bg-[#171717] p-1.5 shadow-[0_24px_48px_rgba(0,0,0,0.55)]',
          up ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top',
          'transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'visible translate-y-0 opacity-100' : cn('pointer-events-none invisible opacity-0', up ? 'translate-y-1' : '-translate-y-1'),
        )}
      >
        {options.map((option, i) => {
          const chosen = option === value;
          return (
            <li
              key={option}
              id={optionId(i)}
              role="option"
              aria-selected={chosen}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-[6px] px-3 py-2.5 text-[15px] transition-colors duration-150',
                i === active ? 'bg-white/[0.07]' : 'bg-transparent',
                chosen ? 'text-green' : 'text-white/85',
              )}
            >
              {option}
              {chosen && (
                <svg width="14" height="11" viewBox="0 0 14 11" fill="none" aria-hidden className="shrink-0">
                  <path d="M1 5.5 5 9.5 13 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
