import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const BASE_INPUT_CLASSES =
  'w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100';

interface FieldLabelProps {
  htmlFor: string;
  label: string;
  hint?: string;
}

function FieldLabel({ htmlFor, label, hint }: FieldLabelProps) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-slate-700">
        {label}
      </label>
      {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
    </div>
  );
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string;
}

export function TextInput({ id, label, hint, className = '', ...props }: TextInputProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} hint={hint} />
      <input id={id} className={`${BASE_INPUT_CLASSES} ${className}`} {...props} />
    </div>
  );
}

interface TextAreaInputProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  hint?: string;
}

export function TextAreaInput({ id, label, hint, className = '', ...props }: TextAreaInputProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} hint={hint} />
      <textarea
        id={id}
        className={`${BASE_INPUT_CLASSES} min-h-[84px] resize-y leading-relaxed ${className}`}
        {...props}
      />
    </div>
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  hint?: string;
  options: Array<{ value: string; label: string }>;
}

export function SelectInput({ id, label, hint, options, className = '', ...props }: SelectInputProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} hint={hint} />
      <select id={id} className={`${BASE_INPUT_CLASSES} ${className}`} {...props}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
