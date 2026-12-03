import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gavel, ShieldCheck } from 'lucide-react';
import { OfferThread } from '../components/OfferThread';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import type { OfferStatus } from '../types/domain';

export const OfferNegotiationPage: React.FC = () => {
  const { offers, lots, role, respondToOffer } = useApp();
  const [filter, setFilter] = useState<'all' | 'active' | OfferStatus>('all');
  const navigate = useNavigate();

  const actorRole: 'farmer' | 'buyer' = role === 'buyer' ? 'buyer' : 'farmer';

  const filteredOffers = offers.filter((o) => {
    if (filter === 'all') return true;
    if (filter === 'active') return o.status === 'Pending' || o.status === 'Countered';
    return o.status === filter;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="beetroot">
            <Gavel className="h-3.5 w-3.5" />
            DIGITAL OFFER NEGOTIATION
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Live Offer Threads & Counter-Bids
          </h1>
          <p className="text-sm font-medium text-ink/80">
            Accepting any offer transitions the Lot to <span className="font-mono font-bold">Sold</span>, funds escrow, and assigns transport.
          </p>
        </div>

        <Card tone="marigold" padding="sm" className="text-xs font-extrabold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" />
          Acting as: {actorRole === 'farmer' ? 'Farmer / FPO' : 'Verified Buyer'}
        </Card>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All (${offers.length})` },
            {
              id: 'active',
              label: `Active (${offers.filter((o) => o.status === 'Pending' || o.status === 'Countered').length})`,
            },
            { id: 'Accepted', label: 'Accepted' },
            { id: 'Rejected', label: 'Rejected' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`brutal-btn rounded-xl px-3.5 py-2 text-xs font-extrabold ${
              filter === tab.id ? 'bg-ink text-marigold' : 'bg-card text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredOffers.length === 0 ? (
        <EmptyState
          title="No offers in this view"
          description="Browse the Buyer Portal to submit a bid or switch filter tabs."
          action={
            <Button variant="marigold" onClick={() => navigate('/buyer')}>
              Go to Buyer Portal
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {filteredOffers.map((offer) => {
            const lot = lots.find((l) => l.id === offer.lotId);
            if (!lot) return null;
            return (
              <OfferThread
                key={offer.id}
                offer={offer}
                lot={lot}
                actorRole={actorRole}
                onAccept={() =>
                  respondToOffer({
                    offerId: offer.id,
                    action: 'accept',
                    actorRole,
                  })
                }
                onCounter={(price, note) =>
                  respondToOffer({
                    offerId: offer.id,
                    action: 'counter',
                    counterPricePerQtl: price,
                    actorRole,
                    note,
                  })
                }
                onReject={() =>
                  respondToOffer({
                    offerId: offer.id,
                    action: 'reject',
                    actorRole,
                  })
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
