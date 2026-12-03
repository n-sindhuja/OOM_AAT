import React from 'react';

type ButtonVariant = 'marigold' | 'leaf' | 'chili' | 'sky' | 'ink' | 'card' | 'beetroot';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  marigold: 'bg-marigold text-ink hover:bg-[#FFC233]',
  leaf: 'bg-leaf text-white hover:bg-[#19B553]',
  chili: 'bg-chili text-white hover:bg-[#FF6042]',
  sky: 'bg-sky text-ink hover:bg-[#77D2FF]',
  ink: 'bg-ink text-paper hover:bg-[#29231F]',
  card: 'bg-card text-ink hover:bg-muted',
  beetroot: 'bg-beetroot text-white hover:bg-[#F15A8D]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3 py-1.5 text-sm rounded-lg',
  md: 'min-h-[44px] px-4 py-2 text-sm sm:text-base rounded-xl',
  lg: 'min-h-[52px] px-6 py-3 text-base sm:text-lg rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'marigold',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <button
      className={`brutal-btn inline-flex items-center justify-center gap-2 font-display font-bold tracking-tight disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
