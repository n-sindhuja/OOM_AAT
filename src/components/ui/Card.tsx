import React from 'react';

type CardTone = 'card' | 'paper' | 'muted' | 'marigold' | 'leaf' | 'sky' | 'chili' | 'ink' | 'beetroot';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const TONE_CLASSES: Record<CardTone, string> = {
  card: 'bg-card text-ink',
  paper: 'bg-paper text-ink',
  muted: 'bg-muted text-ink',
  marigold: 'bg-marigold text-ink',
  leaf: 'bg-leaf text-white',
  sky: 'bg-sky text-ink',
  chili: 'bg-chili text-white',
  ink: 'bg-ink text-paper',
  beetroot: 'bg-beetroot text-white',
};

const PAD_CLASSES = {
  none: '',
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-7',
};

export const Card: React.FC<CardProps> = ({
  tone = 'card',
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={`brutal-card rounded-2xl ${TONE_CLASSES[tone]} ${PAD_CLASSES[padding]} ${
        interactive ? 'brutal-card-interactive cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
