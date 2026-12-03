import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#14181F] text-white hover:bg-[#0F3D5E] border border-transparent',
  secondary: 'bg-white text-[#14181F] border border-[#C6C1B6] hover:bg-[#EFECE5]',
  danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent',
  ghost: 'bg-transparent text-[#525B68] hover:text-[#14181F] hover:bg-[#EFECE5] border border-transparent',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-semibold whitespace-nowrap shrink-0 interactive-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D5E] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </button>
  );
};

export const PrimaryButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="primary" {...props} />
);

export const SecondaryButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="secondary" {...props} />
);
