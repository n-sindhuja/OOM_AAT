import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calculator,
  CheckCircle2,
  Gavel,
  PlusCircle,
  Sparkles,
  Tag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ConfidenceRing } from '../components/ConfidenceRing';
import { CountUpNumber } from '../components/CountUpNumber';
import { LotStepper } from '../components/LotStepper';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { GradeBadge, LotStatusPill } from '../components/ui/StatusPill';
import { useApp } from '../context/AppContext';
import { CROP_MAP } from '../data';
import { formatDateShort, formatINR } from '../lib/format';
import { evaluateMarketsForLot } from '../lib/netRealisation';

export const FarmerDashboardPage: React.FC = () => {
  const { lots, alerts, offers, logisticsOrders, listLot, t } = useApp();
  const navigate = useNavigate();

  const releasedTotal = useMemo(
    () =>
      logisticsOrders
        .filter((o) => o.payment.status === 'Released')
        .reduce((sum, o) => sum + o.payment.netPayableToFarmer, 0),
    [logisticsOrders],
  );

  const escrowTotal = useMemo(
    () =>
      logisticsOrders
        .filter((o) => o.payment.status === 'Escrow')
        .reduce((sum, o) => sum + o.payment.netPayableToFarmer, 0),
    [logisticsOrders],
  );

  const activeLots = lots.filter((l) => l.status !== 'Sold');
  const heroLot = activeLots[0] ?? lots[0];

  const topRecommendation = useMemo(() => {
    if (!heroLot) return null;
    const ranked = evaluateMarketsForLot({
      cropId: heroLot.cropId,
      quantityQuintals: heroLot.quantityQuintals,
      grade: heroLot.grade,
      fpoPooled: heroLot.isPooled,
    });
    return ranked[0] ?? null;
  }, [heroLot]);

  const activeNegotiations = offers.filter(
    (o) => o.status === 'Pending' || o.status === 'Countered',
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-7">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge tone="marigold">FARMER COMMAND DESK</Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            {t.dashboard.title}
          </h1>
          <p className="text-sm font-medium text-ink/80">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="card" size="md" onClick={() => navigate('/negotiations')}>
            <Gavel className="h-4 w-4" />
            Offers ({activeNegotiations})
          </Button>
          <Button variant="marigold" size="md" onClick={() => navigate('/lots/new')}>
            <PlusCircle className="h-5 w-5" />
            {t.common.createLotCta}
          </Button>
        </div>
      </div>

      {/* Earnings Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card tone="leaf">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider opacity-90">
              Released Payouts
            </span>
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold">
            <CountUpNumber value={releasedTotal} prefix="₹" />
          </div>
          <p className="mt-1 text-xs font-medium opacity-90">Credited directly via UPI / IMPS</p>
        </Card>

        <Card tone="marigold">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Locked in Escrow
            </span>
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold">
            <CountUpNumber value={escrowTotal} prefix="₹" />
          </div>
          <p className="mt-1 text-xs font-bold text-ink/80">
            Releases automatically on mandi delivery
          </p>
        </Card>

        <Card tone="sky">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Active Lots & Offers
            </span>
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold">
            {activeLots.length} Lots • {activeNegotiations} Bids
          </div>
          <p className="mt-1 text-xs font-bold text-ink/80">
            State machine tracked in real time
          </p>
        </Card>
      </div>

      {/* Recommended Market Hero Card + Live Price Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {topRecommendation && heroLot && (
          <Card tone="card" className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge tone="leaf">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.dashboard.bestMarketNow}
                </Badge>
                <h2 className="mt-2 font-display text-2xl font-extrabold">
                  {CROP_MAP[heroLot.cropId]?.emoji} Send {heroLot.id} ({heroLot.quantityQuintals} qtl) →{' '}
                  {topRecommendation.market.shortName}
                </h2>
                <p className="text-xs font-bold text-ink/75">
                  Recommended Buyer: {topRecommendation.buyer.companyName} ({topRecommendation.buyer.verificationBadge})
                </p>
              </div>
              <ConfidenceRing score={topRecommendation.confidenceScore} size={76} label="Match" />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border-2 border-ink bg-paper p-3.5 sm:grid-cols-4">
              <div>
                <span className="text-[11px] font-bold uppercase text-ink/70">Gross Price</span>
                <div className="font-mono text-base font-extrabold">
                  {formatINR(topRecommendation.grossSaleValue)}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-chili">Mandi + Freight</span>
                <div className="font-mono text-base font-extrabold text-chili">
                  −{formatINR(topRecommendation.totalDeductions)}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-leaf">Expected Net</span>
                <div className="font-mono text-lg font-extrabold text-leaf">
                  {formatINR(topRecommendation.netRealisationTotal)}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-ink/70">Net / qtl</span>
                <div className="font-mono text-lg font-extrabold">
                  {formatINR(topRecommendation.netRealisationPerQtl)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {topRecommendation.reasons.slice(0, 2).map((r) => (
                  <span
                    key={r}
                    className="rounded-lg border border-ink bg-muted px-2.5 py-1 text-xs font-bold"
                  >
                    {r}
                  </span>
                ))}
              </div>
              <Button variant="ink" size="sm" onClick={() => navigate('/net-realisation')}>
                <Calculator className="h-4 w-4 text-marigold" />
                Compare A vs B vs C
              </Button>
            </div>
          </Card>
        )}

        {/* Price Alerts */}
        <Card tone="card" className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between border-b-2 border-ink pb-2.5">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
              <Bell className="h-5 w-5 text-chili" aria-hidden="true" />
              {t.dashboard.priceAlerts}
            </h2>
            <Link to="/prices" className="text-xs font-extrabold underline">
              All Charts
            </Link>
          </div>
          <div className="space-y-2.5">
            {alerts.map((alert) => {
              const toneCls =
                alert.severity === 'urgent'
                  ? 'bg-chili/15 border-chili'
                  : alert.severity === 'opportunity'
                  ? 'bg-leaf/15 border-leaf'
                  : 'bg-sky/20 border-ink';
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl border-2 border-ink p-3 ${toneCls}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-display text-sm font-extrabold">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{alert.title}</span>
                    </p>
                    <span className="shrink-0 font-mono text-[11px] font-bold">
                      {alert.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-ink/85">{alert.detail}</p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Lots Lifecycle List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold">{t.dashboard.activeLots} & History</h2>
          <Button variant="marigold" size="sm" onClick={() => navigate('/lots/new')}>
            <PlusCircle className="h-4 w-4" />
            Add Produce Lot
          </Button>
        </div>

        {lots.length === 0 ? (
          <EmptyState
            title="No produce lots yet"
            description="Create your first harvest lot with photo grading and see live market offers."
            action={
              <Button variant="marigold" onClick={() => navigate('/lots/new')}>
                Create First Lot
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {lots.map((lot) => {
              const crop = CROP_MAP[lot.cropId];
              return (
                <Card key={lot.id} tone="card" className="space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-paper text-2xl">
                        {crop?.emoji}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-ink/70">{lot.id}</span>
                          {lot.isPooled && <Badge tone="beetroot">FPO Pooled</Badge>}
                        </div>
                        <h3 className="font-display text-lg font-extrabold leading-tight">
                          {crop?.name}
                        </h3>
                      </div>
                    </div>
                    <LotStatusPill status={lot.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-lg border-2 border-ink bg-paper px-2.5 py-1 font-mono">
                      {lot.quantityQuintals} qtl
                    </span>
                    <GradeBadge grade={lot.grade} score={lot.qualityScore} />
                    <span className="rounded-lg border-2 border-ink bg-paper px-2.5 py-1">
                      {lot.location}
                    </span>
                    <span className="rounded-lg border-2 border-ink bg-paper px-2.5 py-1 font-mono">
                      Ask {formatINR(lot.askingPricePerQuintal)}/qtl
                    </span>
                  </div>

                  {/* State Machine Stepper */}
                  <div className="rounded-xl border-2 border-ink bg-paper p-2.5">
                    <LotStepper status={lot.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <span className="font-medium text-ink/75">
                      Target sell: {formatDateShort(lot.preferredSellDate)}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {lot.status === 'Created' && (
                        <Button variant="sky" size="sm" onClick={() => listLot(lot.id)}>
                          <Tag className="h-3.5 w-3.5" />
                          Publish to Mandi
                        </Button>
                      )}
                      {lot.status === 'Negotiation' && (
                        <Button variant="marigold" size="sm" onClick={() => navigate('/negotiations')}>
                          Open Bid Thread
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {lot.status === 'Sold' && (
                        <Button variant="leaf" size="sm" onClick={() => navigate('/logistics')}>
                          Track & Escrow
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {lot.status === 'Listed' && (
                        <Button
                          variant="card"
                          size="sm"
                          onClick={() => navigate(`/net-realisation?crop=${lot.cropId}&qty=${lot.quantityQuintals}&grade=${lot.grade}`)}
                        >
                          Check Net Value
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
