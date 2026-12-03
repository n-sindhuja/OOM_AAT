import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

interface BadgeProps {
  children: React.ReactNode;
  tone?: 'marigold' | 'leaf' | 'chili' | 'sky' | 'beetroot' | 'ink' | 'paper';
  className?: string;
}

const BADGE_TONES = {
  marigold: 'bg-marigold text-ink',
  leaf: 'bg-leaf text-white',
  chili: 'bg-chili text-white',
  sky: 'bg-sky text-ink',
  beetroot: 'bg-beetroot text-white',
  ink: 'bg-ink text-paper',
  paper: 'bg-paper text-ink',
};

export const Badge: React.FC<BadgeProps> = ({ children, tone = 'marigold', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide shadow-[2px_2px_0_#14110F] ${BADGE_TONES[tone]} ${className}`}
  >
    {children}
  </span>
);

export const VerifiedBuyerBadge: React.FC<{ verified: boolean; label?: string }> = ({
  verified,
  label,
}) => {
  if (verified) {
    return (
      <Badge tone="leaf">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label || 'Verified Buyer'}</span>
      </Badge>
    );
  }
  return (
    <Badge tone="chili">
      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label || 'KYC Pending'}</span>
    </Badge>
  );
};
