import { AlertCircle } from "lucide-react";
import clsx from "clsx";

interface InputFieldProps {
  id: string;
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  icon: React.ElementType;
  rightElement?: React.ReactNode;
  autoComplete?: string;
}

export function InputField({
  id, label, type, placeholder, value, onChange, onBlur,
  error, icon: Icon, rightElement, autoComplete,
}: InputFieldProps) {
  const hasError = Boolean(error);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium text-ink-2">
        {label}
      </label>
      <div className="group relative">
        <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
          <Icon
            className={clsx(
              "transition-colors",
              hasError ? "text-fail" : "text-ink-4 group-focus-within:text-accent-ink",
            )}
            style={{ width: "17px", height: "17px" }}
          />
        </div>
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={autoComplete}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? `${id}-error` : undefined}
          className={clsx(
            "h-11 w-full rounded-xl border pl-10 pr-10 text-[15px] text-ink-1 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-4",
            hasError
              ? "border-fail bg-[color-mix(in_oklab,var(--signal-fail)_6%,var(--surface-1))] shadow-[0_0_0_3px_color-mix(in_oklab,var(--signal-fail)_14%,transparent)]"
              : "border-line-strong bg-surface-1 hover:border-ink-4 focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)]",
          )}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      {hasError && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs text-fail">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}
