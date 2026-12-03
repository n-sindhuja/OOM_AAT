import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Filter,
  Gavel,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { LotStepper } from '../components/LotStepper';
import { Badge, VerifiedBuyerBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { GradeBadge, LotStatusPill, OfferStatusPill } from '../components/ui/StatusPill';
import { useApp } from '../context/AppContext';
import { BUYER_MAP, BUYERS, CROP_MAP, CROPS, FARMER_MAP, MARKET_MAP, MARKETS } from '../data';
import { formatDateShort, formatINR } from '../lib/format';
import type { Lot, QualityGrade } from '../types/domain';

export const BuyerPortalPage: React.FC = () => {
  const { lotId } = useParams<{ lotId?: string }>();
  const navigate = useNavigate();
  const { lots, offers, submitOffer } = useApp();

  const [cropFilter, setCropFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<QualityGrade | 'all'>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [minQty, setMinQty] = useState<number>(0);
  const [searchText, setSearchText] = useState('');

  // Make Offer modal state
  const [offerModalLot, setOfferModalLot] = useState<Lot | null>(null);
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>('buyer-1');
  const [selectedMarketId, setSelectedMarketId] = useState<string>('yeshwanthpur');
  const [offerPrice, setOfferPrice] = useState<string>('3100');
  const [offerQty, setOfferQty] = useState<string>('45');
  const [offerNote, setOfferNote] = useState<string>('');

  const availableStates = useMemo(
    () => Array.from(new Set(lots.map((l) => l.state))),
    [lots],
  );

  const filteredLots = useMemo(() => {
    return lots.filter((lot) => {
      if (cropFilter !== 'all' && lot.cropId !== cropFilter) return false;
      if (gradeFilter !== 'all' && lot.grade !== gradeFilter) return false;
      if (stateFilter !== 'all' && lot.state !== stateFilter) return false;
      if (lot.quantityQuintals < minQty) return false;
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const cropName = CROP_MAP[lot.cropId]?.name.toLowerCase() ?? '';
        const loc = lot.location.toLowerCase();
        if (!cropName.includes(q) && !loc.includes(q) && !lot.id.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [lots, cropFilter, gradeFilter, stateFilter, minQty, searchText]);

  const detailLot = lotId ? lots.find((l) => l.id === lotId) : undefined;

  const openMakeOfferModal = (lot: Lot) => {
    setOfferModalLot(lot);
    setOfferPrice(String(lot.askingPricePerQuintal));
    setOfferQty(String(lot.quantityQuintals));
    setOfferNote('');
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerModalLot) return;
    const price = Math.max(100, Number(offerPrice) || offerModalLot.askingPricePerQuintal);
    const qty = Math.max(1, Math.min(offerModalLot.quantityQuintals, Number(offerQty) || 1));
    submitOffer({
      lotId: offerModalLot.id,
      buyerId: selectedBuyerId,
      marketId: selectedMarketId,
      pricePerQuintal: price,
      quantityQuintals: qty,
      note: offerNote.trim(),
    });
    setOfferModalLot(null);
  };

  // Dedicated Lot Detail View if /buyer/lots/:lotId
  if (lotId && detailLot) {
    const crop = CROP_MAP[detailLot.cropId];
    const farmer = FARMER_MAP[detailLot.farmerId];
    const lotOffers = offers.filter((o) => o.lotId === detailLot.id);

    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
        <Button variant="card" size="sm" onClick={() => navigate('/buyer')}>
          <ArrowLeft className="h-4 w-4" />
          Back to Buyer Portal
        </Button>

        <Card tone="card" padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-extrabold rounded-lg border-2 border-ink bg-marigold px-2.5 py-0.5">
                  {detailLot.id}
                </span>
                <LotStatusPill status={detailLot.status} />
                <GradeBadge grade={detailLot.grade} score={detailLot.qualityScore} />
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold">
                {crop?.emoji} {crop?.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink/75">
                <MapPin className="h-4 w-4" />
                {detailLot.location} • Farmer: {farmer?.name} ({farmer?.rating} ★)
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold uppercase text-ink/70">Farmer Ask</span>
              <div className="font-mono text-3xl font-extrabold text-leaf">
                {formatINR(detailLot.askingPricePerQuintal)}
                <span className="text-sm text-ink">/qtl</span>
              </div>
              <div className="font-mono text-xs font-bold">
                Available: {detailLot.quantityQuintals} quintals
              </div>
            </div>
          </div>

          <div className="rounded-xl border-2 border-ink bg-paper p-3">
            <LotStepper status={detailLot.status} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border-2 border-ink bg-muted p-4 space-y-2">
              <h2 className="font-display text-sm font-extrabold uppercase">
                AI Quality Assessment Notes
              </h2>
              <ul className="space-y-1.5 text-xs font-bold">
                {detailLot.qualityNotes.map((n) => (
                  <li key={n} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-leaf shrink-0" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border-2 border-ink bg-paper p-4 space-y-2 text-xs font-bold">
              <h2 className="font-display text-sm font-extrabold uppercase">Dispatch & Harvest</h2>
              <p>Harvested: {formatDateShort(detailLot.harvestDate)}</p>
              <p>Preferred Sell By: {formatDateShort(detailLot.preferredSellDate)}</p>
              <p>Sample Tag: {detailLot.photoLabel}</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <Button variant="card" size="md" onClick={() => navigate('/negotiations')}>
              View All Active Negotiations ({lotOffers.length})
            </Button>
            {detailLot.status !== 'Sold' && (
              <Button variant="marigold" size="lg" onClick={() => openMakeOfferModal(detailLot)}>
                <Gavel className="h-5 w-5" />
                Place Verified Digital Offer
              </Button>
            )}
          </div>
        </Card>

        {/* Modal shared */}
        <Modal
          open={Boolean(offerModalLot)}
          onClose={() => setOfferModalLot(null)}
          title={`Make Offer on ${offerModalLot?.id ?? ''}`}
          subtitle="Escrow-backed bid directly to farmer & FPO"
        >
          <MakeOfferForm
            lot={offerModalLot}
            selectedBuyerId={selectedBuyerId}
            setSelectedBuyerId={setSelectedBuyerId}
            selectedMarketId={selectedMarketId}
            setSelectedMarketId={setSelectedMarketId}
            offerPrice={offerPrice}
            setOfferPrice={setOfferPrice}
            offerQty={offerQty}
            setOfferQty={setOfferQty}
            offerNote={offerNote}
            setOfferNote={setOfferNote}
            onSubmit={handleSubmitOffer}
            onCancel={() => setOfferModalLot(null)}
          />
        </Modal>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="leaf">
            <ShieldCheck className="h-3.5 w-3.5" />
            VERIFIED BUYER PORTAL
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Browse AI-Graded Produce Lots
          </h1>
          <p className="text-sm font-medium text-ink/80">
            Filter verified farm & FPO lots, inspect quality scores, and submit digital escrow offers.
          </p>
        </div>
        <Button variant="ink" size="md" onClick={() => navigate('/negotiations')}>
          <Gavel className="h-4 w-4 text-marigold" />
          My Offer Tracker ({offers.length})
        </Button>
      </div>

      {/* Filters Bar */}
      <Card tone="card" className="space-y-3">
        <div className="flex items-center gap-2 font-display text-sm font-extrabold uppercase">
          <Filter className="h-4 w-4" aria-hidden="true" />
          Filter Harvest Lots
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink/60" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search crop, village, ID..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full rounded-xl border-2 border-ink bg-paper pl-9 pr-3 py-2 text-sm font-bold"
            />
          </div>

          <select
            aria-label="Filter by crop"
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
          >
            <option value="all">All Crops</option>
            {CROPS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name.split(' (')[0]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by grade"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value as QualityGrade | 'all')}
            className="rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
          >
            <option value="all">All Grades (A/B/C)</option>
            <option value="A">Grade A (Premium)</option>
            <option value="B">Grade B (Standard)</option>
            <option value="C">Grade C (Processing)</option>
          </select>

          <select
            aria-label="Filter by state"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
          >
            <option value="all">All States</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Minimum quantity"
            value={minQty}
            onChange={(e) => setMinQty(Number(e.target.value))}
            className="rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
          >
            <option value={0}>Any Quantity</option>
            <option value={30}>30+ Quintals</option>
            <option value={60}>60+ Quintals</option>
            <option value={100}>100+ Quintals</option>
          </select>
        </div>
      </Card>

      {/* Lots Grid */}
      {filteredLots.length === 0 ? (
        <EmptyState
          title="No matching lots found"
          description="Try clearing a crop, grade, or minimum quantity filter to view available harvests."
          action={
            <Button
              variant="marigold"
              onClick={() => {
                setCropFilter('all');
                setGradeFilter('all');
                setStateFilter('all');
                setMinQty(0);
                setSearchText('');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredLots.map((lot) => {
            const crop = CROP_MAP[lot.cropId];
            const farmer = FARMER_MAP[lot.farmerId];
            const isSold = lot.status === 'Sold';

            return (
              <Card key={lot.id} tone="card" interactive className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-paper text-2xl">
                        {crop?.emoji}
                      </span>
                      <div>
                        <span className="font-mono text-xs font-bold text-ink/70">{lot.id}</span>
                        <h2 className="font-display text-lg font-extrabold leading-tight">
                          {crop?.name.split(' (')[0]}
                        </h2>
                      </div>
                    </div>
                    <LotStatusPill status={lot.status} />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <GradeBadge grade={lot.grade} score={lot.qualityScore} />
                    <span className="rounded-lg border-2 border-ink bg-paper px-2 py-0.5 font-mono text-xs font-bold">
                      {lot.quantityQuintals} qtl
                    </span>
                    {lot.isPooled && <Badge tone="beetroot">FPO Pooled</Badge>}
                  </div>

                  <div className="text-xs font-bold text-ink/80 space-y-1">
                    <p className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {lot.location}, {lot.state}
                    </p>
                    <p>
                      Farmer: {farmer?.name} ({farmer?.rating} ★)
                    </p>
                  </div>

                  <div className="rounded-xl border-2 border-ink bg-paper p-2.5 flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-ink/70">Ask Price</span>
                    <span className="font-mono text-lg font-extrabold text-leaf">
                      {formatINR(lot.askingPricePerQuintal)}/qtl
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="card"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/buyer/lots/${lot.id}`)}
                  >
                    Details
                  </Button>
                  <Button
                    variant={isSold ? 'card' : 'marigold'}
                    size="sm"
                    className="flex-1"
                    disabled={isSold || lot.status === 'Created'}
                    onClick={() => openMakeOfferModal(lot)}
                  >
                    {isSold ? 'Sold Out' : lot.status === 'Created' ? 'Draft' : 'Make Offer'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Buyer's Offer Tracker */}
      <Card tone="card" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
          <h2 className="font-display text-xl font-extrabold">Buyer Offer Tracker</h2>
          <Button variant="sky" size="sm" onClick={() => navigate('/negotiations')}>
            Open Full Negotiation Desk
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-xs font-extrabold uppercase text-ink/70">
                <th className="py-2 pr-4">Offer ID</th>
                <th className="py-2 pr-4">Lot & Crop</th>
                <th className="py-2 pr-4">Buyer</th>
                <th className="py-2 pr-4">Delivery Mandi</th>
                <th className="py-2 pr-4">Bid</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/15">
              {offers.map((o) => {
                const lot = lots.find((l) => l.id === o.lotId);
                const crop = lot ? CROP_MAP[lot.cropId] : undefined;
                const buyer = BUYER_MAP[o.buyerId];
                const market = MARKET_MAP[o.marketId];
                return (
                  <tr key={o.id} className="font-medium">
                    <td className="py-2.5 pr-4 font-mono text-xs font-bold">{o.id}</td>
                    <td className="py-2.5 pr-4 font-bold">
                      {crop?.emoji} {o.lotId} ({o.quantityQuintals} qtl)
                    </td>
                    <td className="py-2.5 pr-4">
                      <div className="text-xs font-bold">{buyer?.companyName}</div>
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-bold">{market?.shortName}</td>
                    <td className="py-2.5 pr-4 font-mono font-extrabold">
                      {formatINR(o.pricePerQuintal)}/qtl
                    </td>
                    <td className="py-2.5">
                      <OfferStatusPill status={o.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Make Offer Modal */}
      <Modal
        open={Boolean(offerModalLot)}
        onClose={() => setOfferModalLot(null)}
        title={`Make Offer on ${offerModalLot?.id ?? ''}`}
        subtitle="Verified digital offer backed by escrow protection"
      >
        <MakeOfferForm
          lot={offerModalLot}
          selectedBuyerId={selectedBuyerId}
          setSelectedBuyerId={setSelectedBuyerId}
          selectedMarketId={selectedMarketId}
          setSelectedMarketId={setSelectedMarketId}
          offerPrice={offerPrice}
          setOfferPrice={setOfferPrice}
          offerQty={offerQty}
          setOfferQty={setOfferQty}
          offerNote={offerNote}
          setOfferNote={setOfferNote}
          onSubmit={handleSubmitOffer}
          onCancel={() => setOfferModalLot(null)}
        />
      </Modal>
    </div>
  );
};

interface MakeOfferFormProps {
  lot: Lot | null;
  selectedBuyerId: string;
  setSelectedBuyerId: (v: string) => void;
  selectedMarketId: string;
  setSelectedMarketId: (v: string) => void;
  offerPrice: string;
  setOfferPrice: (v: string) => void;
  offerQty: string;
  setOfferQty: (v: string) => void;
  offerNote: string;
  setOfferNote: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const MakeOfferForm: React.FC<MakeOfferFormProps> = ({
  lot,
  selectedBuyerId,
  setSelectedBuyerId,
  selectedMarketId,
  setSelectedMarketId,
  offerPrice,
  setOfferPrice,
  offerQty,
  setOfferQty,
  offerNote,
  setOfferNote,
  onSubmit,
  onCancel,
}) => {
  if (!lot) return null;
  const activeBuyer = BUYER_MAP[selectedBuyerId];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-extrabold uppercase mb-1">
          Acting Buyer Organization
        </label>
        <select
          value={selectedBuyerId}
          onChange={(e) => setSelectedBuyerId(e.target.value)}
          className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
        >
          {BUYERS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.companyName} ({b.verified ? 'Verified' : 'KYC Pending'})
            </option>
          ))}
        </select>
        {activeBuyer && (
          <div className="mt-2">
            <VerifiedBuyerBadge
              verified={activeBuyer.verified}
              label={activeBuyer.verificationBadge}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-extrabold uppercase mb-1">
            Bid Price (₹ / qtl)
          </label>
          <input
            type="number"
            min={100}
            required
            value={offerPrice}
            onChange={(e) => setOfferPrice(e.target.value)}
            className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 font-mono text-base font-extrabold"
          />
        </div>
        <div>
          <label className="block text-xs font-extrabold uppercase mb-1">
            Quantity (max {lot.quantityQuintals} qtl)
          </label>
          <input
            type="number"
            min={1}
            max={lot.quantityQuintals}
            required
            value={offerQty}
            onChange={(e) => setOfferQty(e.target.value)}
            className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 font-mono text-base font-extrabold"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-extrabold uppercase mb-1">Delivery Mandi</label>
        <select
          value={selectedMarketId}
          onChange={(e) => setSelectedMarketId(e.target.value)}
          className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-bold"
        >
          {MARKETS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.city})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-extrabold uppercase mb-1">
          Message / Terms to Farmer
        </label>
        <textarea
          rows={2}
          value={offerNote}
          onChange={(e) => setOfferNote(e.target.value)}
          placeholder="e.g. Same-day escrow deposit upon crate pickup..."
          className="w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-medium"
        />
      </div>

      <div className="flex justify-end gap-2.5 pt-2">
        <Button type="button" variant="card" size="md" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="leaf" size="md">
          Submit Digital Offer
        </Button>
      </div>
    </form>
  );
};
