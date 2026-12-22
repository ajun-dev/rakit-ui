import { useId, type SelectHTMLAttributes } from 'react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly id?: string;
  readonly helperText?: string;
}

export function SelectField({
  label,
  options,
  id,
  helperText,
  className = '',
  ...rest
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const helperId = `${selectId}-helper`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={selectId} className="block text-xs font-semibold text-[#0A0A0A]">
        {label}
      </label>
      <select
        id={selectId}
        aria-describedby={helperText ? helperId : undefined}
        style={{ borderRadius: 'var(--rakit-radius-md)' }}
        className="min-h-[42px] w-full border border-[#D4D4D8] bg-white px-3 text-sm text-[#0A0A0A] transition-colors hover:border-[#A1A1AA] focus:border-[var(--rakit-brand-700)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--rakit-brand-700)] disabled:cursor-not-allowed disabled:bg-[#F4F4F5]"
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {helperText ? (
        <p id={helperId} className="text-xs text-[#52525B]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
