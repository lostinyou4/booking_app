'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export type SelectOption = { value: string; label: string };

/** A styled select that also works from the keyboard, as a select-only combobox: focus stays on the button,
 *  ↑ ↓ Home End move through the options, Enter or Space picks one, Escape closes. */
export default function CustomSelect({
  name,
  value,
  onChange,
  options,
  label,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const selected = Math.max(
    0,
    options.findIndex((x) => x.value === value),
  );
  const current = options[selected];

  useEffect(() => {
    function close(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);

  function show() {
    setActive(selected);
    setOpen(true);
  }

  function pick(index: number) {
    onChange(options[index].value);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    const last = options.length - 1;
    const move = (index: number) => (open ? setActive(index) : show());
    const handled: Record<string, (() => void) | undefined> = {
      ArrowDown: () => move(Math.min(active + 1, last)),
      ArrowUp: () => move(Math.max(active - 1, 0)),
      Home: open ? () => setActive(0) : undefined,
      End: open ? () => setActive(last) : undefined,
      Enter: () => (open ? pick(active) : show()),
      ' ': () => (open ? pick(active) : show()),
      Escape: open ? () => setOpen(false) : undefined,
    };
    const action = handled[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  return (
    <div className={`custom-select ${open ? 'is-open' : ''}`} ref={ref}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls={`${id}-list`}
        aria-expanded={open}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span>{current.label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div className="select-menu" role="listbox" id={`${id}-list`} aria-label={label}>
          {options.map((option, i) => (
            <button
              type="button"
              role="option"
              id={`${id}-${i}`}
              tabIndex={-1}
              aria-selected={i === selected}
              className={i === active ? 'is-active' : undefined}
              key={option.value}
              // keep focus on the combobox, so its blur does not close the list before the click lands
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <span>{option.label}</span>
              {i === selected && <Check aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
