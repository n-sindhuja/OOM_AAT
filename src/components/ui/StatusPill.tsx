import React from 'react';
import { CheckCircle2, Clock, FilePlus2, Gavel, Lock, Sparkles, Tag, XCircle } from 'lucide-react';
import type { LotStatus, OfferStatus, PaymentStatus, QualityGrade } from '../../types/domain';

export const LotStatusPill: React.FC<{ status: LotStatus }> = ({ status }) => {
  const styles: Record<LotStatus, { cls: string; icon: React.ReactNode }> = {
    Created: {
      cls: 'bg-muted text-ink',
      icon: <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Listed: {
      cls: 'bg-sky text-ink',
      icon: <Tag className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Negotiation: {
      cls: 'bg-marigold text-ink',
      icon: <Gavel className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Sold: {
      cls: 'bg-leaf text-white',
      icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  };
  const cfg = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase tracking-wide shadow-[2px_2px_0_#14110F] ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const OfferStatusPill: React.FC<{ status: OfferStatus }> = ({ status }) => {
  const styles: Record<OfferStatus, { cls: string; icon: React.ReactNode }> = {
    Pending: { cls: 'bg-sky text-ink', icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" /> },
    Countered: {
      cls: 'bg-marigold text-ink',
      icon: <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Accepted: {
      cls: 'bg-leaf text-white',
      icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Rejected: {
      cls: 'bg-chili text-white',
      icon: <XCircle className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  };
  const cfg = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase tracking-wide shadow-[2px_2px_0_#14110F] ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const PaymentStatusPill: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const styles: Record<PaymentStatus, { cls: string; label: string; icon: React.ReactNode }> = {
    Pending: {
      cls: 'bg-muted text-ink',
      label: 'Pending Buyer Deposit',
      icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Escrow: {
      cls: 'bg-marigold text-ink',
      label: 'Locked in Escrow',
      icon: <Lock className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Released: {
      cls: 'bg-leaf text-white',
      label: 'Released to Farmer',
      icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  };
  const cfg = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase tracking-wide shadow-[2px_2px_0_#14110F] ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};

export const GradeBadge: React.FC<{ grade: QualityGrade; score?: number }> = ({
  grade,
  score,
}) => {
  const bg =
    grade === 'A' ? 'bg-leaf text-white' : grade === 'B' ? 'bg-marigold text-ink' : 'bg-chili text-white';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-ink px-2.5 py-0.5 font-mono text-xs font-bold shadow-[2px_2px_0_#14110F] ${bg}`}
    >
      <span>GRADE {grade}</span>
      {score !== undefined && <span className="opacity-90">({score}/100)</span>}
    </span>
  );
};
