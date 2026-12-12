import React from 'react';
import { CalendarDays } from 'lucide-react';
import { formatDateDDMMYYYY } from '../utils/timeCalc';

interface DateInputFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

export const DateInputField: React.FC<DateInputFieldProps> = ({
  id,
  value,
  onChange,
  required = false,
  className = '',
}) => {
  const handleTriggerPicker = (e: React.MouseEvent<HTMLInputElement>) => {
    try {
      const input = e.currentTarget as HTMLInputElement & { showPicker?: () => void };
      input.showPicker?.();
    } catch {
      // Fallback gracefully when showPicker is unsupported or restricted
    }
  };

  return (
    <div
      className={`relative w-full rounded-xl focus-within:ring-2 focus-within:ring-[var(--accent)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm flex items-center justify-between gap-2 pointer-events-none"
      >
        <span className="truncate">{value ? formatDateDDMMYYYY(value) : 'DD-MM-YYYY'}</span>
        <CalendarDays className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
      </div>
      <input
        id={id}
        type="date"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        onClick={handleTriggerPicker}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </div>
  );
};
