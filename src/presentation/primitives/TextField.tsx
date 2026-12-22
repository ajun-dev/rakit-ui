import { useId, type InputHTMLAttributes } from 'react';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  readonly label: string;
  readonly id?: string;
  readonly helperText?: string;
  readonly errorText?: string;
}

export function TextField({
  label,
  id,
  helperText,
  errorText,
  required = false,
  className = '',
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descId = `${inputId}-desc`;
  const hasError = typeof errorText === 'string' && errorText.trim().length > 0;
  const hasHelper = typeof helperText === 'string' && helperText.trim().length > 0;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={inputId} className="block text-xs font-semibold text-[#0A0A0A]">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-[#B91C1C]">
            *
          </span>
        ) : null}
      </label>

      <input
        id={inputId}
        required={required}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError || hasHelper ? descId : undefined}
        style={{ borderRadius: 'var(--rakit-radius-md)' }}
        className={`min-h-[42px] w-full border bg-white px-3 text-sm text-[#0A0A0A] placeholder:text-[#71717A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--rakit-brand-700)] disabled:cursor-not-allowed disabled:bg-[#F4F4F5] disabled:text-[#71717A] ${
          hasError
            ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
            : 'border-[#D4D4D8] hover:border-[#A1A1AA] focus:border-[var(--rakit-brand-700)]'
        }`}
        {...rest}
      />

      {hasError ? (
        <p id={descId} role="alert" className="text-xs font-medium text-[#B91C1C]">
          {errorText}
        </p>
      ) : hasHelper ? (
        <p id={descId} className="text-xs text-[#52525B]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
