import React from 'react';
import { Check } from 'lucide-react';
import { LOT_STATE_ORDER, getLotStateIndex } from '../lib/lotStateMachine';
import type { LotStatus } from '../types/domain';

interface LotStepperProps {
  status: LotStatus;
  compact?: boolean;
}

export const LotStepper: React.FC<LotStepperProps> = ({ status, compact = false }) => {
  const activeIdx = getLotStateIndex(status);

  return (
    <div
      className="flex flex-wrap items-center gap-x-1.5 gap-y-2 sm:flex-nowrap sm:gap-2"
      role="group"
      aria-label={`Lot lifecycle status: ${status}`}
    >
      {LOT_STATE_ORDER.map((step, idx) => {
        const completed = idx < activeIdx || (status === 'Sold' && idx === activeIdx);
        const current = idx === activeIdx && status !== 'Sold';
        const pillCls = completed
          ? 'bg-leaf text-white'
          : current
          ? 'bg-marigold text-ink'
          : 'bg-muted text-ink/55';

        return (
          <React.Fragment key={step}>
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink font-mono text-[11px] font-bold ${pillCls}`}
              >
                {completed ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
              </span>
              {!compact && (
                <span
                  className={`text-[11px] sm:text-xs font-bold whitespace-nowrap ${
                    idx <= activeIdx ? 'text-ink' : 'text-ink/50'
                  }`}
                >
                  {step}
                </span>
              )}
            </div>
            {idx < LOT_STATE_ORDER.length - 1 && (
              <div
                className={`hidden sm:block h-0.5 flex-1 min-w-[10px] ${
                  idx < activeIdx ? 'bg-leaf' : 'bg-ink/25'
                }`}
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
