import React from 'react';
import { Award, Clock, MapPin, Navigation, Truck } from 'lucide-react';
import { formatINR } from '../lib/format';
import type { MarketRealisationBreakdown } from '../types/domain';
import { ConfidenceRing } from './ConfidenceRing';
import { Badge, VerifiedBuyerBadge } from './ui/Badge';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface MarketCardProps {
  item: MarketRealisationBreakdown;
  labelTag: string;
  quantityQuintals: number;
  onSelectBuyer?: () => void;
}

export const MarketCard: React.FC<MarketCardProps> = ({
  item,
  labelTag,
  quantityQuintals,
  onSelectBuyer,
}) => {
  const { market, buyer } = item;

  return (
    <Card
      tone={item.isBest ? 'marigold' : 'card'}
      interactive
      className="relative flex flex-col justify-between gap-4"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone={item.isBest ? 'ink' : 'sky'}>{labelTag}</Badge>
          {item.isBest && (
            <Badge tone="leaf">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              BEST NET REALISATION
            </Badge>
          )}
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-extrabold leading-tight">
              {market.shortName}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-ink/75">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {market.city}, {market.state}
            </p>
          </div>
          <ConfidenceRing score={item.confidenceScore} size={68} strokeWidth={7} label="Score" />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-card px-2 py-1">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            {market.distanceKm} km
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-card px-2 py-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {market.travelTimeHours} hrs
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-card px-2 py-1">
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            Pay in {market.avgPaymentHours}h
          </span>
        </div>

        <div className="mt-4 rounded-xl border-2 border-ink bg-card p-3 space-y-1.5 text-sm">
          <div className="flex justify-between font-medium">
            <span>Gross Sale ({quantityQuintals} qtl × {formatINR(item.quotedPricePerQtl)})</span>
            <span className="font-mono font-bold">{formatINR(item.grossSaleValue)}</span>
          </div>
          <div className="flex justify-between text-chili font-medium">
            <span>− Mandi & Commission ({market.mandiFeePct + market.commissionPct}%)</span>
            <span className="font-mono font-bold">
              −{formatINR(item.mandiAndCommissionCharges + item.weighingUnloadingCharges)}
            </span>
          </div>
          <div className="flex justify-between text-chili font-medium">
            <span>− Transport & Storage</span>
            <span className="font-mono font-bold">
              −{formatINR(item.transportCost + item.storageCost)}
            </span>
          </div>
          <div className="border-t-2 border-dashed border-ink pt-2 flex items-baseline justify-between">
            <span className="font-display text-sm font-extrabold uppercase">Expected Net Value</span>
            <div className="text-right">
              <div className="font-mono text-xl font-extrabold text-leaf">
                {formatINR(item.netRealisationTotal)}
              </div>
              <div className="font-mono text-xs font-bold text-ink/75">
                {formatINR(item.netRealisationPerQtl)} / qtl net
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 border-t-2 border-ink/20 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold">{buyer.companyName}</p>
            <p className="text-[11px] font-medium text-ink/70">{buyer.buyerType}</p>
          </div>
          <VerifiedBuyerBadge verified={buyer.verified} label="Verified" />
        </div>
        {onSelectBuyer && (
          <Button
            variant={item.isBest ? 'ink' : 'card'}
            size="sm"
            fullWidth
            onClick={onSelectBuyer}
          >
            Lock Offer for {market.shortName}
          </Button>
        )}
      </div>
    </Card>
  );
};
