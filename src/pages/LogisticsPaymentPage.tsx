import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react';
import { Badge, VerifiedBuyerBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { PaymentStatusPill } from '../components/ui/StatusPill';
import { useApp } from '../context/AppContext';
import { BUYER_MAP, CROP_MAP, STORAGE_PROVIDERS, TRANSPORT_PROVIDERS } from '../data';
import { formatINR } from '../lib/format';
import type { LogisticsStage } from '../types/domain';

const STAGES: LogisticsStage[] = [
  'Offer Accepted',
  'Pickup Scheduled',
  'In Transit',
  'Delivered',
  'Payment Released',
];

export const LogisticsPaymentPage: React.FC = () => {
  const {
    logisticsOrders,
    lots,
    advanceLogisticsStage,
    updateLogisticsProviders,
  } = useApp();
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    logisticsOrders[0]?.id ?? '',
  );

  const activeOrder =
    logisticsOrders.find((o) => o.id === selectedOrderId) ?? logisticsOrders[0];

  if (!activeOrder) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <EmptyState
          title="No active dispatches yet"
          description="Accept a digital offer to lock escrow and automatically schedule truck pickup."
        />
      </div>
    );
  }

  const lot = lots.find((l) => l.id === activeOrder.lotId);
  const crop = lot ? CROP_MAP[lot.cropId] : undefined;
  const buyer = BUYER_MAP[activeOrder.buyerId];
  const stageIdx = STAGES.indexOf(activeOrder.stage);
  const isCompleted = activeOrder.stage === 'Payment Released';

  const selectedTransport = TRANSPORT_PROVIDERS.find(
    (t) => t.id === activeOrder.transportProviderId,
  );
  const selectedStorage = STORAGE_PROVIDERS.find(
    (s) => s.id === activeOrder.storageProviderId,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="sky">
            <Truck className="h-3.5 w-3.5" />
            LOGISTICS & ESCROW PAYMENT
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Live Dispatch & Escrow Tracker
          </h1>
          <p className="text-sm font-medium text-ink/80">
            Track produce from farm pickup to mandi gate with protected escrow payouts.
          </p>
        </div>

        {/* Order Selector */}
        <div className="flex flex-wrap gap-2">
          {logisticsOrders.map((ord) => (
            <button
              key={ord.id}
              type="button"
              onClick={() => setSelectedOrderId(ord.id)}
              className={`brutal-btn rounded-xl px-3.5 py-2 font-mono text-xs font-extrabold ${
                activeOrder.id === ord.id ? 'bg-marigold text-ink' : 'bg-card text-ink'
              }`}
            >
              {ord.id} • {ord.lotId}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Stage Order Stepper */}
      <Card tone="card" padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-bold text-ink/70">
              {activeOrder.id} • {activeOrder.lotId}
            </span>
            <h2 className="font-display text-2xl font-extrabold">
              {crop?.emoji} {crop?.name} ({lot?.quantityQuintals ?? 0} qtl)
            </h2>
          </div>
          {!isCompleted ? (
            <Button
              variant="leaf"
              size="md"
              onClick={() => advanceLogisticsStage(activeOrder.id)}
            >
              Simulate Next Milestone: {STAGES[stageIdx + 1]}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Badge tone="leaf" className="text-sm py-1.5 px-3">
              <Check className="h-4 w-4" />
              Order Complete & Logged to Feedback Loop
            </Badge>
          )}
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
          {STAGES.map((st, idx) => {
            const done = idx <= stageIdx;
            const current = idx === stageIdx && !isCompleted;
            return (
              <div
                key={st}
                className={`rounded-xl border-2 border-ink p-3 transition-all ${
                  current
                    ? 'bg-marigold text-ink shadow-brutal-sm'
                    : done
                    ? 'bg-leaf text-white'
                    : 'bg-paper text-ink/60'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-xs font-extrabold">
                  <span>STEP {idx + 1}</span>
                  {done && <Check className="h-4 w-4" aria-hidden="true" />}
                </div>
                <p className="mt-1 font-display text-sm font-extrabold leading-tight">{st}</p>
              </div>
            );
          })}
        </div>

        {/* SVG Route Visual */}
        <div className="rounded-2xl border-2.5 border-ink bg-paper p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-chili" />
              Origin: {activeOrder.originLocation}
            </span>
            <span className="font-mono rounded-lg border border-ink bg-card px-2.5 py-0.5">
              {activeOrder.distanceKm} km • {activeOrder.etaLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-leaf" />
              Mandi: {activeOrder.destinationMandi}
            </span>
          </div>

          <div className="relative py-4">
            <svg viewBox="0 0 800 90" className="w-full h-20 overflow-visible" aria-hidden="true">
              {/* Road dashed track */}
              <path
                d="M 40 50 Q 220 15, 400 50 T 760 50"
                fill="none"
                stroke="#14110F"
                strokeWidth="8"
                strokeLinecap="round"
                strokeOpacity="0.16"
              />
              <path
                d="M 40 50 Q 220 15, 400 50 T 760 50"
                fill="none"
                stroke="#17A34A"
                strokeWidth="6"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
              {/* Origin Node */}
              <circle cx="40" cy="50" r="13" fill="#FFB000" stroke="#14110F" strokeWidth="3.5" />
              {/* Mid FPO Packhouse Node */}
              <circle cx="400" cy="50" r="10" fill="#5CC8FF" stroke="#14110F" strokeWidth="3" />
              {/* Destination Node */}
              <circle cx="760" cy="50" r="13" fill="#17A34A" stroke="#14110F" strokeWidth="3.5" />

              {/* Moving Truck Marker */}
              <g
                transform={`translate(${40 + (720 * activeOrder.progressPct) / 100}, 20)`}
              >
                <rect
                  x="-22"
                  y="-8"
                  width="44"
                  height="26"
                  rx="8"
                  fill="#14110F"
                  stroke="#FFB000"
                  strokeWidth="2.5"
                />
                <text
                  x="0"
                  y="9"
                  textAnchor="middle"
                  fill="#FFB000"
                  fontSize="11"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {activeOrder.progressPct}%
                </text>
              </g>
            </svg>
            <div className="flex justify-between text-[11px] font-bold text-ink/75 px-1">
              <span>Farm Gate</span>
              <span>FPO Packhouse / Checkpoint</span>
              <span>Buyer APMC Gate</span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 pt-3 text-xs font-bold">
            <span>
              Vehicle: <span className="font-mono">{activeOrder.vehicleNumber}</span> • Driver:{' '}
              {activeOrder.driverName}
            </span>
            <span className="inline-flex items-center gap-1 font-mono">
              <Phone className="h-3.5 w-3.5" />
              {activeOrder.driverPhone}
            </span>
          </div>
        </div>
      </Card>

      {/* Escrow Payment Card + Transport/Storage Options */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Escrow Payment Card */}
        <Card tone="card" className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-ink pb-3">
            <div>
              <span className="font-mono text-xs font-bold text-ink/70">
                TXN ID: {activeOrder.payment.transactionId}
              </span>
              <h2 className="font-display text-2xl font-extrabold flex items-center gap-2">
                <Lock className="h-5 w-5 text-marigold" aria-hidden="true" />
                Escrow Settlement Card
              </h2>
            </div>
            <PaymentStatusPill status={activeOrder.payment.status} />
          </div>

          {buyer && (
            <div className="flex items-center justify-between rounded-xl border-2 border-ink bg-paper p-3">
              <div>
                <p className="text-xs font-bold text-ink/70">Escrow Funded By</p>
                <p className="font-display text-sm font-extrabold">{buyer.companyName}</p>
              </div>
              <VerifiedBuyerBadge verified={buyer.verified} label="Escrow Verified" />
            </div>
          )}

          <div className="rounded-xl border-2 border-ink bg-paper p-4 space-y-2 text-sm">
            <div className="flex justify-between font-medium">
              <span>Gross Contract Value</span>
              <span className="font-mono font-bold">
                {formatINR(activeOrder.payment.grossAmount)}
              </span>
            </div>
            <div className="flex justify-between text-chili font-medium">
              <span>− APMC & Commission Charges</span>
              <span className="font-mono font-bold">
                −{formatINR(activeOrder.payment.mandiCharges)}
              </span>
            </div>
            <div className="flex justify-between text-chili font-medium">
              <span>− Verified Freight Deduction</span>
              <span className="font-mono font-bold">
                −{formatINR(activeOrder.payment.transportDeduction)}
              </span>
            </div>
            <div className="border-t-2 border-dashed border-ink pt-2.5 flex items-baseline justify-between">
              <span className="font-display text-base font-extrabold uppercase">
                Net Payout to Farmer
              </span>
              <span className="font-mono text-2xl font-extrabold text-leaf">
                {formatINR(activeOrder.payment.netPayableToFarmer)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-xs font-mono font-bold text-ink/80 sm:grid-cols-2">
            <div className="rounded-lg border border-ink bg-muted p-2.5">
              Escrow Locked: {activeOrder.payment.escrowFundedAt}
            </div>
            <div className="rounded-lg border border-ink bg-muted p-2.5">
              Ref: {activeOrder.payment.upiOrBankRef}
            </div>
          </div>

          {activeOrder.payment.releasedAt && (
            <div className="rounded-xl border-2 border-ink bg-leaf p-3 text-xs font-extrabold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Payment Released: {activeOrder.payment.releasedAt}
            </div>
          )}
        </Card>

        {/* Transport & Storage Options */}
        <Card tone="card" className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Warehouse className="h-5 w-5 text-sky" aria-hidden="true" />
            Transport & Storage Providers
          </h2>

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase text-ink/70">
              Select Verified Carrier ({selectedTransport?.name})
            </p>
            {TRANSPORT_PROVIDERS.map((tp) => {
              const active = tp.id === activeOrder.transportProviderId;
              return (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() =>
                    updateLogisticsProviders(
                      activeOrder.id,
                      tp.id,
                      activeOrder.storageProviderId,
                    )
                  }
                  className={`w-full rounded-xl border-2 border-ink p-3 text-left transition-all flex items-center justify-between gap-3 ${
                    active ? 'bg-sky/40 shadow-brutal-sm' : 'bg-paper hover:bg-muted'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-extrabold">{tp.name}</span>
                      {tp.coldChain && <Badge tone="sky">Cold Chain</Badge>}
                    </div>
                    <p className="text-xs font-medium text-ink/75">
                      {tp.vehicleType} • Cap {tp.capacityQtl} qtl • Rating {tp.rating} ★
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs font-extrabold">
                    <div>₹{tp.ratePerKmQtl}/km/qtl</div>
                    <div className="text-ink/70">ETA {tp.etaHours}h</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 border-t-2 border-ink/15 pt-3">
            <p className="text-xs font-extrabold uppercase text-ink/70">
              Staging / Cold Storage ({selectedStorage?.name ?? 'None'})
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {STORAGE_PROVIDERS.map((st) => {
                const active = st.id === activeOrder.storageProviderId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      updateLogisticsProviders(
                        activeOrder.id,
                        activeOrder.transportProviderId,
                        st.id,
                      )
                    }
                    className={`rounded-xl border-2 border-ink p-2.5 text-left text-xs ${
                      active ? 'bg-marigold shadow-brutal-sm' : 'bg-paper hover:bg-muted'
                    }`}
                  >
                    <p className="font-display font-extrabold leading-tight">{st.name}</p>
                    <p className="mt-1 font-mono font-bold text-ink/75">
                      ₹{st.ratePerQtlDay}/qtl/day
                    </p>
                    <p className="text-[11px] font-bold text-leaf">{st.availableQtl} qtl free</p>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
