import React, { useState } from 'react';
import { Check, MessageSquareReply, Send, X } from 'lucide-react';
import { BUYER_MAP, CROP_MAP, MARKET_MAP } from '../data';
import { formatINR } from '../lib/format';
import type { Lot, Offer } from '../types/domain';
import { VerifiedBuyerBadge } from './ui/Badge';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { OfferStatusPill } from './ui/StatusPill';

interface OfferThreadProps {
  offer: Offer;
  lot: Lot;
  actorRole: 'farmer' | 'buyer';
  onAccept: () => void;
  onCounter: (price: number, note: string) => void;
  onReject: () => void;
}

export const OfferThread: React.FC<OfferThreadProps> = ({
  offer,
  lot,
  actorRole,
  onAccept,
  onCounter,
  onReject,
}) => {
  const buyer = BUYER_MAP[offer.buyerId];
  const crop = CROP_MAP[lot.cropId];
  const market = MARKET_MAP[offer.marketId];
  const [counterPrice, setCounterPrice] = useState<string>(String(offer.pricePerQuintal + 80));
  const [counterNote, setCounterNote] = useState<string>('');
  const [showCounterForm, setShowCounterForm] = useState(false);

  const isClosed = offer.status === 'Accepted' || offer.status === 'Rejected';

  const handleCounterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(counterPrice);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    onCounter(numeric, counterNote.trim());
    setCounterNote('');
    setShowCounterForm(false);
  };

  return (
    <Card tone="card" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold rounded-md border-2 border-ink bg-muted px-2 py-0.5">
              {offer.id}
            </span>
            <span className="font-mono text-xs font-bold rounded-md border-2 border-ink bg-paper px-2 py-0.5">
              {lot.id}
            </span>
            <OfferStatusPill status={offer.status} />
          </div>
          <h3 className="mt-2 font-display text-lg font-extrabold sm:text-xl">
            {crop?.emoji} {crop?.name} • {offer.quantityQuintals} qtl
          </h3>
          <p className="text-xs font-bold text-ink/75">
            {buyer?.companyName} • Delivery: {market?.shortName}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          {buyer && <VerifiedBuyerBadge verified={buyer.verified} label={buyer.verificationBadge} />}
          <div className="text-right">
            <span className="text-[11px] font-bold uppercase text-ink/70">Current Bid</span>
            <div className="font-mono text-2xl font-extrabold text-leaf">
              {formatINR(offer.pricePerQuintal)}
              <span className="text-xs font-bold text-ink">/qtl</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chat / Timeline Thread */}
      <div className="space-y-3">
        {offer.messages.map((msg) => {
          const isFarmerMsg = msg.senderRole === 'farmer';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isFarmerMsg ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-2xl border-2 border-ink p-3 shadow-brutal-sm ${
                  msg.actionType === 'accept'
                    ? 'bg-leaf text-white'
                    : msg.actionType === 'reject'
                    ? 'bg-chili text-white'
                    : isFarmerMsg
                    ? 'bg-marigold text-ink'
                    : 'bg-paper text-ink'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-bold opacity-85">
                  <span>{msg.senderName}</span>
                  <span>{msg.timestamp}</span>
                </div>
                {msg.pricePerQuintal && (
                  <div className="mt-1 inline-block rounded-lg border-2 border-ink bg-card px-2 py-0.5 font-mono text-xs font-extrabold text-ink">
                    {msg.actionType === 'counter' ? 'Counter: ' : 'Bid: '}
                    {formatINR(msg.pricePerQuintal)}/qtl
                  </div>
                )}
                <p className="mt-1.5 text-sm font-medium leading-snug">{msg.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Controls */}
      {!isClosed ? (
        <div className="border-t-2 border-ink/20 pt-3 space-y-3">
          <div className="flex flex-wrap gap-2.5">
            <Button variant="leaf" size="sm" onClick={onAccept}>
              <Check className="h-4 w-4" />
              Accept {formatINR(offer.pricePerQuintal)}/qtl & Lock Escrow
            </Button>
            <Button
              variant="marigold"
              size="sm"
              onClick={() => setShowCounterForm((v) => !v)}
            >
              <MessageSquareReply className="h-4 w-4" />
              Counter Offer
            </Button>
            <Button variant="chili" size="sm" onClick={onReject}>
              <X className="h-4 w-4" />
              Reject
            </Button>
          </div>

          {showCounterForm && (
            <form
              onSubmit={handleCounterSubmit}
              className="rounded-xl border-2 border-ink bg-muted p-3 space-y-2.5"
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Counter ₹/qtl ({actorRole})
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={counterPrice}
                    onChange={(e) => setCounterPrice(e.target.value)}
                    className="w-full rounded-lg border-2 border-ink bg-card px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase mb-1">
                    Message to {actorRole === 'farmer' ? 'Buyer' : 'Farmer'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Grade A crates ready today, farm-gate pickup..."
                    value={counterNote}
                    onChange={(e) => setCounterNote(e.target.value)}
                    className="w-full rounded-lg border-2 border-ink bg-card px-3 py-2 text-sm font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="card" size="sm" onClick={() => setShowCounterForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="ink" size="sm">
                  <Send className="h-4 w-4" />
                  Send Counter Bid
                </Button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-ink bg-muted px-3 py-2 text-xs font-bold">
          {offer.status === 'Accepted'
            ? 'Offer accepted — Lot transitioned to Sold, Escrow funded & Logistics scheduled.'
            : 'Offer closed / declined.'}
        </div>
      )}
    </Card>
  );
};
