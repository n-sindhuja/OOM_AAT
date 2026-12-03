import React, { useMemo, useState } from 'react';
import { CheckCircle2, Layers, Truck, Users, Warehouse } from 'lucide-react';
import { CountUpNumber } from '../components/CountUpNumber';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GradeBadge, LotStatusPill } from '../components/ui/StatusPill';
import { useApp } from '../context/AppContext';
import { CROP_MAP, FARMER_MAP, FPOS } from '../data';
import { formatINR } from '../lib/format';

export const FpoViewPage: React.FC = () => {
  const { lots, poolLotsForFpo } = useApp();
  const [selectedFpoId, setSelectedFpoId] = useState(FPOS[0].id);
  const [selectedLotIds, setSelectedLotIds] = useState<string[]>([]);

  const fpo = FPOS.find((f) => f.id === selectedFpoId) ?? FPOS[0];

  const fpoLots = useMemo(
    () => lots.filter((l) => l.fpoId === fpo.id),
    [lots, fpo.id],
  );

  const totalPooledQtl = fpoLots
    .filter((l) => l.isPooled)
    .reduce((sum, l) => sum + l.quantityQuintals, 0);

  const estimatedSharedFreightSavings = Math.round(totalPooledQtl * 165 * (fpo.sharedTransportDiscountPct / 100));
  const estimatedBargainingBonus = Math.round(totalPooledQtl * 3100 * (fpo.groupBargainingUpliftPct / 100));

  const toggleLotSelection = (lotId: string) => {
    setSelectedLotIds((prev) =>
      prev.includes(lotId) ? prev.filter((id) => id !== lotId) : [...prev, lotId],
    );
  };

  const handlePoolSelected = () => {
    if (selectedLotIds.length === 0) return;
    poolLotsForFpo(selectedLotIds);
    setSelectedLotIds([]);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="beetroot">
            <Users className="h-3.5 w-3.5" />
            FPO COLLECTIVE DESK
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            {fpo.name}
          </h1>
          <p className="text-sm font-medium text-ink/80">
            Reg: {fpo.registrationNo} • Coordinator: {fpo.coordinatorName} • {fpo.district}, {fpo.state}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FPOS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedFpoId(item.id);
                setSelectedLotIds([]);
              }}
              className={`brutal-btn rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                selectedFpoId === item.id ? 'bg-marigold text-ink' : 'bg-card text-ink'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      {/* Group Bargaining & Shared Logistics Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card tone="marigold">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase">Pooled Volume</span>
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold">
            <CountUpNumber value={totalPooledQtl} suffix=" qtl" />
          </div>
          <p className="mt-1 text-xs font-bold text-ink/80">
            Combined into bulk buyer contracts
          </p>
        </Card>

        <Card tone="leaf">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase">Group Bargaining Uplift</span>
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold">
            +{fpo.groupBargainingUpliftPct}%
          </div>
          <p className="mt-1 text-xs font-bold opacity-95">
            Est. extra revenue: {formatINR(estimatedBargainingBonus)}
          </p>
        </Card>

        <Card tone="sky">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase">Shared Logistics Savings</span>
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold">
            {formatINR(estimatedSharedFreightSavings)}
          </div>
          <p className="mt-1 text-xs font-bold text-ink/80">
            {fpo.sharedTransportDiscountPct}% lower freight via shared 8-ton trucks
          </p>
        </Card>

        <Card tone="card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-ink/70">FPO Packhouse</span>
            <Warehouse className="h-5 w-5 text-beetroot" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold">
            {fpo.storageCapacityQtl} qtl cap
          </div>
          <p className="mt-1 text-xs font-bold text-ink/75">{fpo.storageHubName}</p>
        </Card>
      </div>

      {/* Member Farmers Table */}
      <Card tone="card" className="space-y-4">
        <div className="flex items-center justify-between border-b-2 border-ink pb-3">
          <h2 className="font-display text-xl font-extrabold">
            Member Farmers ({fpo.farmers.length})
          </h2>
          <Badge tone="leaf">100% Aadhaar & Bank KYC Linked</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-xs font-extrabold uppercase text-ink/70">
                <th className="py-2 pr-4">Farmer</th>
                <th className="py-2 pr-4">Village</th>
                <th className="py-2 pr-4">Acreage</th>
                <th className="py-2 pr-4">Primary Crops</th>
                <th className="py-2 pr-4">Lots Sold</th>
                <th className="py-2">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/15">
              {fpo.farmers.map((farmer) => (
                <tr key={farmer.id}>
                  <td className="py-3 pr-4">
                    <div className="font-display font-extrabold">{farmer.name}</div>
                    <div className="font-mono text-xs text-ink/70">{farmer.phone}</div>
                  </td>
                  <td className="py-3 pr-4 font-bold text-xs">
                    {farmer.village}, {farmer.district}
                  </td>
                  <td className="py-3 pr-4 font-mono font-bold">{farmer.acreage} ac</td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {farmer.primaryCrops.map((cid) => (
                        <span
                          key={cid}
                          className="rounded-lg border border-ink bg-paper px-2 py-0.5 text-xs font-bold"
                        >
                          {CROP_MAP[cid]?.emoji} {CROP_MAP[cid]?.name.split(' (')[0]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono font-extrabold">{farmer.totalLotsSold}</td>
                  <td className="py-3 font-mono font-extrabold text-leaf">{farmer.rating} ★</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pooled Lots Section */}
      <Card tone="card" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3">
          <div>
            <h2 className="font-display text-xl font-extrabold">FPO Lot Aggregation Pool</h2>
            <p className="text-xs font-bold text-ink/70">
              Select unpooled member lots to combine into a full truckload for export buyers.
            </p>
          </div>
          <Button
            variant="beetroot"
            size="sm"
            disabled={selectedLotIds.length === 0}
            onClick={handlePoolSelected}
          >
            Pool Selected Lots ({selectedLotIds.length})
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {fpoLots.map((lot) => {
            const crop = CROP_MAP[lot.cropId];
            const farmer = FARMER_MAP[lot.farmerId];
            const checked = selectedLotIds.includes(lot.id);

            return (
              <div
                key={lot.id}
                className={`rounded-2xl border-2.5 border-ink p-4 flex flex-col justify-between gap-3 ${
                  lot.isPooled ? 'bg-marigold/30' : 'bg-paper'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {!lot.isPooled && (
                      <input
                        type="checkbox"
                        aria-label={`Select ${lot.id} for pooling`}
                        checked={checked}
                        onChange={() => toggleLotSelection(lot.id)}
                        className="h-5 w-5 accent-ink"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold">{lot.id}</span>
                        {lot.isPooled ? (
                          <Badge tone="leaf">Pooled in Truckload</Badge>
                        ) : (
                          <Badge tone="paper">Individual Lot</Badge>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-extrabold">
                        {crop?.emoji} {crop?.name.split(' (')[0]} • {lot.quantityQuintals} qtl
                      </h3>
                    </div>
                  </div>
                  <LotStatusPill status={lot.status} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span>Farmer: {farmer?.name}</span>
                  <GradeBadge grade={lot.grade} score={lot.qualityScore} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
