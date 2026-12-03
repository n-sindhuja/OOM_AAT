import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Award, Calculator, CheckCircle2, Info, SlidersHorizontal, Truck } from 'lucide-react';
import { ConfidenceRing } from '../components/ConfidenceRing';
import { MarketCard } from '../components/MarketCard';
import { Badge, VerifiedBuyerBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';
import { CROP_MAP, CROPS } from '../data';
import { formatINR } from '../lib/format';
import { evaluateMarketsForLot } from '../lib/netRealisation';
import type { QualityGrade } from '../types/domain';

export const MarketComparisonPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { lots, submitOffer } = useApp();

  const initialCrop = searchParams.get('crop') || 'tomato';
  const initialQty = Number(searchParams.get('qty')) || 45;
  const initialGrade = (searchParams.get('grade') as QualityGrade) || 'A';

  const [cropId, setCropId] = useState(CROP_MAP[initialCrop] ? initialCrop : 'tomato');
  const [quantity, setQuantity] = useState(initialQty);
  const [grade, setGrade] = useState<QualityGrade>(initialGrade);
  const [storageDays, setStorageDays] = useState(1);
  const [customTransportEnabled, setCustomTransportEnabled] = useState(false);
  const [customTransportPerQtl, setCustomTransportPerQtl] = useState(140);
  const [fpoPooled, setFpoPooled] = useState(true);

  const breakdowns = useMemo(
    () =>
      evaluateMarketsForLot({
        cropId,
        quantityQuintals: quantity,
        grade,
        storageDays,
        customTransportPerQtl: customTransportEnabled ? customTransportPerQtl : null,
        fpoPooled,
      }),
    [cropId, quantity, grade, storageDays, customTransportEnabled, customTransportPerQtl, fpoPooled],
  );

  const best = breakdowns[0];
  const secondBest = breakdowns[1];
  const gainOverSecond = best && secondBest ? best.netRealisationTotal - secondBest.netRealisationTotal : 0;

  const handleLockMarket = (marketId: string, buyerId: string, quotedPrice: number) => {
    const matchingLot =
      lots.find((l) => l.cropId === cropId && l.status !== 'Sold') ?? lots[0];
    if (!matchingLot) {
      navigate('/lots/new');
      return;
    }
    submitOffer({
      lotId: matchingLot.id,
      buyerId,
      marketId,
      pricePerQuintal: quotedPrice,
      quantityQuintals: quantity,
      note: `Net Realisation Engine match (${quantity} qtl Grade ${grade}) with escrow commitment.`,
    });
    navigate('/negotiations');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div>
        <Badge tone="marigold">CORE ENGINE • NET REALISATION</Badge>
        <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
          Market Comparison & Recommendation
        </h1>
        <p className="mt-1 text-sm font-medium text-ink/80">
          Formula: <span className="font-mono font-bold">Expected Net Value = Sale Price − Market Charges − Transport/Storage Cost</span>
        </p>
      </div>

      {/* Interactive Calculator Controls */}
      <Card tone="card" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-2.5">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            Live Net Realisation Simulator
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink bg-beetroot/15 px-3 py-1.5 text-xs font-extrabold">
            <input
              type="checkbox"
              checked={fpoPooled}
              onChange={(e) => setFpoPooled(e.target.checked)}
              className="h-4 w-4 accent-ink"
            />
            <span>FPO Pooled Truck (−20% freight)</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="calc-crop" className="block text-xs font-extrabold uppercase mb-1">
              Crop
            </label>
            <select
              id="calc-crop"
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="calc-grade" className="block text-xs font-extrabold uppercase mb-1">
              Quality Grade
            </label>
            <div id="calc-grade" className="grid grid-cols-3 gap-1.5">
              {(['A', 'B', 'C'] as QualityGrade[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`rounded-xl border-2 border-ink py-2 font-mono text-sm font-extrabold ${
                    grade === g ? 'bg-marigold text-ink shadow-brutal-sm' : 'bg-paper text-ink'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="calc-qty" className="block text-xs font-extrabold uppercase mb-1">
              Quantity: <span className="font-mono">{quantity} qtl</span>
            </label>
            <input
              id="calc-qty"
              type="range"
              min={5}
              max={200}
              step={5}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full accent-ink mt-2"
            />
            <div className="flex justify-between font-mono text-[10px] font-bold text-ink/60">
              <span>5 qtl</span>
              <span>100 qtl</span>
              <span>200 qtl</span>
            </div>
          </div>

          <div>
            <label htmlFor="calc-storage" className="block text-xs font-extrabold uppercase mb-1">
              Storage Days: <span className="font-mono">{storageDays}d</span>
            </label>
            <input
              id="calc-storage"
              type="range"
              min={0}
              max={10}
              value={storageDays}
              onChange={(e) => setStorageDays(Number(e.target.value))}
              className="w-full accent-ink mt-2"
            />
            <div className="flex justify-between font-mono text-[10px] font-bold text-ink/60">
              <span>0d (Direct)</span>
              <span>5d</span>
              <span>10d</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="calc-tr" className="text-xs font-extrabold uppercase">
                Custom Truck ₹/qtl
              </label>
              <input
                type="checkbox"
                aria-label="Override transport cost"
                checked={customTransportEnabled}
                onChange={(e) => setCustomTransportEnabled(e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
            </div>
            <input
              id="calc-tr"
              type="number"
              min={0}
              max={1500}
              disabled={!customTransportEnabled}
              value={customTransportPerQtl}
              onChange={(e) => setCustomTransportPerQtl(Number(e.target.value) || 0)}
              className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 font-mono text-sm font-bold disabled:opacity-50"
            />
          </div>
        </div>
      </Card>

      {/* Highlighted Best Market & Buyer Recommendation Banner */}
      {best && (
        <Card tone="leaf" padding="lg" className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="marigold">
                  <Award className="h-3.5 w-3.5" />
                  RECOMMENDED BEST MARKET & BUYER
                </Badge>
                {gainOverSecond > 0 && (
                  <Badge tone="ink">
                    +{formatINR(gainOverSecond)} more than #2
                  </Badge>
                )}
              </div>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                {best.market.name} → {best.buyer.companyName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <VerifiedBuyerBadge verified={best.buyer.verified} label={best.buyer.verificationBadge} />
                <span className="rounded-lg border-2 border-ink bg-card px-2.5 py-0.5 font-mono text-xs font-bold text-ink">
                  {best.market.distanceKm} km • {best.market.travelTimeHours} hrs
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border-2.5 border-ink bg-card p-4 text-ink shadow-brutal-sm">
              <ConfidenceRing score={best.confidenceScore} size={82} label="Confidence" />
              <div>
                <span className="text-[11px] font-extrabold uppercase text-ink/70">
                  Expected Net Value
                </span>
                <div className="font-mono text-2xl font-extrabold text-leaf sm:text-3xl">
                  {formatINR(best.netRealisationTotal)}
                </div>
                <div className="font-mono text-xs font-bold text-ink/80">
                  {formatINR(best.netRealisationPerQtl)} / qtl net take-home
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-white/30 pt-3">
            <div className="flex flex-wrap gap-2">
              {best.reasons.map((reason) => (
                <span
                  key={reason}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-paper px-3 py-1 text-xs font-bold text-ink"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-leaf" />
                  {reason}
                </span>
              ))}
            </div>
            <Button
              variant="marigold"
              size="md"
              onClick={() =>
                handleLockMarket(best.market.id, best.buyer.id, best.quotedPricePerQtl)
              }
            >
              <Truck className="h-4 w-4" />
              Send Offer to {best.buyer.companyName.split(' ')[0]}
            </Button>
          </div>
        </Card>
      )}

      {/* Market A vs Market B vs Market C (+ D) Comparison Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold">
            Market A vs B vs C Comparison ({quantity} qtl • Grade {grade})
          </h2>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-ink/75">
            <Info className="h-4 w-4" />
            Ranked highest to lowest net take-home
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {breakdowns.slice(0, 3).map((item, idx) => (
            <MarketCard
              key={item.market.id}
              item={item}
              labelTag={`Market ${['A', 'B', 'C'][idx]}`}
              quantityQuintals={quantity}
              onSelectBuyer={() =>
                handleLockMarket(item.market.id, item.buyer.id, item.quotedPricePerQtl)
              }
            />
          ))}
        </div>

        {/* 4th Alternative Market Strip */}
        {breakdowns[3] && (
          <Card tone="muted" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5" aria-hidden="true" />
              <div>
                <p className="font-display text-sm font-extrabold">
                  Alternative Market D: {breakdowns[3].market.name} ({breakdowns[3].market.distanceKm} km)
                </p>
                <p className="text-xs font-medium text-ink/80">
                  Net Realisation: <span className="font-mono font-bold">{formatINR(breakdowns[3].netRealisationTotal)}</span> ({formatINR(breakdowns[3].netRealisationPerQtl)}/qtl) • Confidence {breakdowns[3].confidenceScore}%
                </p>
              </div>
            </div>
            <Button
              variant="card"
              size="sm"
              onClick={() =>
                handleLockMarket(
                  breakdowns[3].market.id,
                  breakdowns[3].buyer.id,
                  breakdowns[3].quotedPricePerQtl,
                )
              }
            >
              Select Alternative
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};
