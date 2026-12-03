import React from 'react';

interface BaseFieldProps {
  label: string;
  error?: string;
  hint?: string;
}

interface FormInputProps
  extends BaseFieldProps,
    React.InputHTMLAttributes<HTMLInputElement> {}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}) => {
  const inputId = id || `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-xs font-semibold text-[#14181F]">
        {label}
      </label>
      <input
        id={inputId}
        {...props}
        className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-[#14181F] bg-white focus:outline-none transition-colors ${
          error
            ? 'border-[#B91C1C] focus:border-[#991B1B]'
            : 'border-[#C9C4B8] focus:border-[#0F3D5E]'
        } ${className}`}
      />
      {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#525B68]">{hint}</p>}
    </div>
  );
};

interface FormSelectProps
  extends BaseFieldProps,
    React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  error,
  options,
  id,
  className = '',
  ...props
}) => {
  const selectId = id || `select-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={selectId} className="block text-xs font-semibold text-[#14181F]">
        {label}
      </label>
      <select
        id={selectId}
        {...props}
        className={`w-full rounded-sm border border-[#C9C4B8] bg-white px-3.5 py-2.5 text-sm text-[#14181F] focus:border-[#0F3D5E] focus:outline-none ${className}`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}
    </div>
  );
};

interface FormTextareaProps
  extends BaseFieldProps,
    React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  error,
  id,
  className = '',
  ...props
}) => {
  const areaId = id || `area-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={areaId} className="block text-xs font-semibold text-[#14181F]">
        {label}
      </label>
      <textarea
        id={areaId}
        {...props}
        className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-[#14181F] bg-white focus:outline-none ${
          error
            ? 'border-[#B91C1C] focus:border-[#991B1B]'
            : 'border-[#C9C4B8] focus:border-[#0F3D5E]'
        } ${className}`}
      />
      {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}
    </div>
  );
};
