import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, BarChart3, CheckCircle2, Flame, RefreshCw, Sparkles } from 'lucide-react';
import { ConfidenceRing } from '../components/ConfidenceRing';
import { CountUpNumber } from '../components/CountUpNumber';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';
import { CROP_MAP, MARKET_MAP, STATE_MARKET_SIGNALS } from '../data';
import { formatINR } from '../lib/format';

export const MarketIntelligencePage: React.FC = () => {
  const { feedbackRecords, lots } = useApp();

  const avgAccuracy =
    feedbackRecords.length > 0
      ? Number(
          (
            feedbackRecords.reduce((sum, r) => sum + r.accuracyPct, 0) /
            feedbackRecords.length
          ).toFixed(1),
        )
      : 98.5;

  const soldCount = lots.filter((l) => l.status === 'Sold').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="ink">
            <BarChart3 className="h-3.5 w-3.5 text-marigold" />
            MARKET INTELLIGENCE & FEEDBACK LOOP
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            National Demand Signals & Model Accuracy
          </h1>
          <p className="text-sm font-medium text-ink/80">
            State-wise APMC price momentum and closed-loop verification from completed sales.
          </p>
        </div>
      </div>

      {/* Feedback Loop Hero Banner */}
      <Card tone="ink" padding="lg" className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 space-y-3">
          <Badge tone="marigold">
            <RefreshCw className="h-3.5 w-3.5" />
            CLOSED-LOOP FEEDBACK ENGINE
          </Badge>
          <h2 className="font-display text-2xl font-extrabold text-paper sm:text-3xl">
            Sales Logged → Net Realisation Predictions Continuously Calibrated
          </h2>
          <p className="text-sm font-medium text-paper/80">
            Every time an order reaches <span className="font-mono text-marigold">Payment Released</span> in Logistics & Escrow, actual mandi charges and net payouts feed back to refine freight & price forecasts.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs">
            <span className="rounded-xl border border-paper/30 bg-white/10 px-3 py-1.5 font-bold text-paper">
              Completed Sales Logged: {feedbackRecords.length} ({soldCount} Sold Lots)
            </span>
            <span className="rounded-xl border border-paper/30 bg-leaf px-3 py-1.5 font-bold text-white">
              Avg Prediction Accuracy: {avgAccuracy}%
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex justify-center">
          <div className="rounded-2xl border-2.5 border-ink bg-card p-5 text-ink shadow-brutal flex items-center gap-4">
            <ConfidenceRing score={Math.round(avgAccuracy)} size={88} label="Accuracy" />
            <div>
              <span className="text-[11px] font-extrabold uppercase text-ink/70">
                Model Drift
              </span>
              <div className="font-mono text-2xl font-extrabold text-leaf">±1.3%</div>
              <p className="text-xs font-bold text-ink/75">Improving each settlement</p>
            </div>
          </div>
        </div>
      </Card>

      {/* State-Level Price Heatmap Cards + Bar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card tone="card" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold">
                State-Level Price Index & Demand Score
              </h2>
              <p className="text-xs font-bold text-ink/70">
                Baseline 100 = 90-day national modal average
              </p>
            </div>
            <Flame className="h-5 w-5 text-chili" aria-hidden="true" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={STATE_MARKET_SIGNALS}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke="#14110F" strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis
                  dataKey="state"
                  tick={{ fill: '#14110F', fontSize: 11, fontWeight: 700 }}
                  stroke="#14110F"
                  strokeWidth={2}
                />
                <YAxis
                  tick={{ fill: '#14110F', fontSize: 11, fontWeight: 700 }}
                  stroke="#14110F"
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF7',
                    border: '2.5px solid #14110F',
                    borderRadius: '12px',
                    boxShadow: '4px 4px 0 #14110F',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="avgPriceIndex"
                  name="Price Index"
                  fill="#FFB000"
                  stroke="#14110F"
                  strokeWidth={2}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="demandScore"
                  name="Demand Score"
                  fill="#17A34A"
                  stroke="#14110F"
                  strokeWidth={2}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* State Demand Heatmap Grid */}
        <Card tone="card" className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between border-b-2 border-ink pb-2.5">
            <h2 className="font-display text-xl font-extrabold flex items-center gap-2">
              <Activity className="h-5 w-5 text-leaf" />
              Regional Heatmap Signals
            </h2>
            <Badge tone="sky">LIVE</Badge>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {STATE_MARKET_SIGNALS.map((sig) => {
              const hot = sig.demandScore >= 88;
              return (
                <div
                  key={sig.state}
                  className={`rounded-xl border-2 border-ink p-3 flex items-center justify-between gap-2 ${
                    hot ? 'bg-marigold/35' : 'bg-paper'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-extrabold">{sig.state}</span>
                      {hot && <Badge tone="chili">Hot</Badge>}
                    </div>
                    <p className="text-xs font-bold text-ink/75">
                      Top: {sig.topCrop} • {sig.activeBuyers} buyers
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-sm font-extrabold text-leaf">+{sig.netUpliftPct}%</div>
                    <div className="text-[11px] font-bold">Net Uplift</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Feedback Loop Ledger */}
      <Card tone="card" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
          <div>
            <h2 className="font-display text-xl font-extrabold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-marigold" />
              Predicted vs Actual Net Realisation Ledger
            </h2>
            <p className="text-xs font-bold text-ink/70">
              Release any Escrow payment in Track & Pay to watch a live row append here!
            </p>
          </div>
          <div className="font-mono text-sm font-extrabold text-leaf">
            <CountUpNumber value={avgAccuracy} decimals={1} suffix="% Mean Accuracy" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-xs font-extrabold uppercase text-ink/70">
                <th className="py-2 pr-4">Record</th>
                <th className="py-2 pr-4">Lot & Crop</th>
                <th className="py-2 pr-4">Mandi</th>
                <th className="py-2 pr-4">Predicted Net / qtl</th>
                <th className="py-2 pr-4">Actual Net / qtl</th>
                <th className="py-2 pr-4">Accuracy</th>
                <th className="py-2">Logged</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/15">
              {feedbackRecords.map((rec) => {
                const crop = CROP_MAP[rec.cropId];
                const market = MARKET_MAP[rec.marketId];
                return (
                  <tr key={rec.id} className="font-medium">
                    <td className="py-2.5 pr-4 font-mono text-xs font-bold">{rec.id}</td>
                    <td className="py-2.5 pr-4 font-bold">
                      {crop?.emoji} {rec.lotId} ({rec.quantityQuintals} qtl)
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-bold">{market?.shortName}</td>
                    <td className="py-2.5 pr-4 font-mono font-bold">
                      {formatINR(rec.predictedNetPerQtl)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono font-extrabold text-leaf">
                      {formatINR(rec.actualNetPerQtl)}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-ink bg-leaf/20 px-2 py-0.5 font-mono text-xs font-extrabold text-leaf">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {rec.accuracyPct}%
                      </span>
                    </td>
                    <td className="py-2.5 font-mono text-xs text-ink/70">{rec.loggedAt}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
