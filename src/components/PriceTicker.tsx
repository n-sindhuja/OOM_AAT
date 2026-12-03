import React from 'react';
import { ArrowDownRight, ArrowUpRight, Radio } from 'lucide-react';
import { CROPS, MARKETS } from '../data';
import { formatINR } from '../lib/format';

export const PriceTicker: React.FC = () => {
  const tickerItems = CROPS.flatMap((crop, idx) => {
    const market = MARKETS[idx % MARKETS.length];
    const mult = market.cropPriceMultipliers[crop.id] ?? 1;
    const rate = Math.round(crop.modalPricePerQtl * mult);
    return [
      {
        id: `${crop.id}-${market.id}`,
        emoji: crop.emoji,
        cropName: crop.name.split(' (')[0],
        mandi: market.shortName,
        rate,
        change: crop.changePct7d,
      },
    ];
  });

  const doubled = [...tickerItems, ...tickerItems];

  return (
    <div
      className="relative overflow-hidden border-y-2.5 border-ink bg-ink py-2.5 text-paper"
      aria-label="Live mandi price ticker"
    >
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap px-4">
        {doubled.map((item, idx) => {
          const up = item.change >= 0;
          return (
            <div key={`${item.id}-${idx}`} className="inline-flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-marigold px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                <Radio className="h-3 w-3" aria-hidden="true" />
                LIVE
              </span>
              <span className="text-base" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="font-display text-sm font-bold text-paper">
                {item.cropName}
              </span>
              <span className="text-xs font-medium text-paper/70">@{item.mandi}</span>
              <span className="font-mono text-sm font-bold text-marigold">
                {formatINR(item.rate)}/qtl
              </span>
              <span
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-xs font-bold ${
                  up ? 'bg-leaf text-white' : 'bg-chili text-white'
                }`}
              >
                {up ? (
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                )}
                {up ? '+' : ''}
                {item.change}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
