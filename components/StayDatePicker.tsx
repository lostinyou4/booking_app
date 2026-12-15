'use client';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { DayPicker, type DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import 'react-day-picker/style.css';
import { MAX_DAYS_AHEAD, MAX_NIGHTS } from '@/lib/stay';

const DAY = 86_400_000;

/** The stay dates. The form owns the chosen range, so it can start from dates carried in the address. */
export default function StayDatePicker({
  value,
  onChange,
}: {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function close(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  function select(next: DateRange | undefined) {
    onChange(next);
    if (next?.from && next?.to) setOpen(false);
  }
  const label = value?.from
    ? `${format(value.from, 'yyyy. MM. dd')}  —  ${value.to ? format(value.to, 'yyyy. MM. dd') : '체크아웃 선택'}`
    : '체크인과 체크아웃 날짜를 선택하세요';
  return (
    <div className="date-picker" ref={ref}>
      <button className="date-trigger" type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{label}</span>
        <CalendarDays />
      </button>
      {open && (
        <div className="calendar-popover">
          <div className="calendar-head">
            <b>머무를 날짜를 선택해 주세요</b>
            <span>체크인 · 체크아웃</span>
          </div>
          <DayPicker
            mode="range"
            selected={value}
            onSelect={select}
            defaultMonth={value?.from}
            // min 1: the first click picks only the check-in day (with 0 it set both days and the picker closed)
            min={1}
            max={MAX_NIGHTS}
            disabled={[{ before: new Date() }, { after: new Date(Date.now() + MAX_DAYS_AHEAD * DAY) }]}
            locale={ko}
            numberOfMonths={1}
            showOutsideDays
          />
        </div>
      )}
    </div>
  );
}
