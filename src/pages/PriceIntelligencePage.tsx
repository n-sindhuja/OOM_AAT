import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  Flame,
  Package,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { buildPriceSeries, CROP_MAP, CROPS } from '../data';
import { formatINR } from '../lib/format';

export const PriceIntelligencePage: React.FC = () => {
  const [selectedCropId, setSelectedCropId] = useState('tomato');
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30);
  const navigate = useNavigate();

  const crop = CROP_MAP[selectedCropId] ?? CROPS[0];
  const series = useMemo(
    () => buildPriceSeries(selectedCropId, rangeDays),
    [selectedCropId, rangeDays],
  );

  const up = crop.changePct7d >= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="sky">LIVE PRICE DISCOVERY</Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Mandi Price Intelligence & Volatility
          </h1>
          <p className="text-sm font-medium text-ink/80">
            Track modal rates, arrivals pressure, and demand surges across Indian mandis.
          </p>
        </div>

        <Button
          variant="marigold"
          size="md"
          onClick={() => navigate(`/net-realisation?crop=${crop.id}`)}
        >
          <Calculator className="h-4 w-4" />
          Compare Net Value for {crop.name.split(' (')[0]}
        </Button>
      </div>

      {/* Crop Selector Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Select crop">
        {CROPS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCropId(c.id)}
            className={`brutal-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-extrabold ${
              selectedCropId === c.id ? 'bg-marigold text-ink' : 'bg-card text-ink'
            }`}
          >
            <span aria-hidden="true">{c.emoji}</span>
            <span>{c.name.split(' (')[0]}</span>
          </button>
        ))}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card tone="marigold">
          <span className="text-xs font-extrabold uppercase">Modal Mandi Price</span>
          <div className="mt-1 font-mono text-3xl font-extrabold">
            {formatINR(crop.modalPricePerQtl)}
            <span className="text-sm font-bold">/qtl</span>
          </div>
          <div className="mt-1 flex items-center gap-1 font-mono text-xs font-extrabold">
            {up ? <ArrowUpRight className="h-4 w-4 text-leaf" /> : <ArrowDownRight className="h-4 w-4 text-chili" />}
            <span>
              {up ? '+' : ''}
              {crop.changePct7d}% (7d)
            </span>
          </div>
        </Card>

        <Card tone="card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-ink/70">Volatility Index</span>
            <Activity className="h-4 w-4 text-chili" aria-hidden="true" />
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold">{crop.volatilityIndex}</span>
            <span className="font-mono text-xs font-bold text-ink/70">/ 100</span>
          </div>
          <Badge
            tone={
              crop.volatilityLabel === 'High'
                ? 'chili'
                : crop.volatilityLabel === 'Moderate'
                ? 'marigold'
                : 'leaf'
            }
            className="mt-2"
          >
            {crop.volatilityLabel} Volatility
          </Badge>
        </Card>

        <Card tone="card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-ink/70">Today’s Arrivals</span>
            <Package className="h-4 w-4 text-sky" aria-hidden="true" />
          </div>
          <div className="mt-1 font-mono text-3xl font-extrabold">
            {crop.arrivalsTodayQtl.toLocaleString('en-IN')}
            <span className="text-sm font-bold"> qtl</span>
          </div>
          <p className="mt-1 text-xs font-bold text-ink/75">
            Range: {formatINR(crop.minPricePerQtl)} – {formatINR(crop.maxPricePerQtl)}
          </p>
        </Card>

        <Card tone="leaf">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase">Buyer Demand Score</span>
            <Flame className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="mt-1 font-mono text-3xl font-extrabold">{crop.demandScore}/100</div>
          <p className="mt-1 text-xs font-bold opacity-95">
            Shelf life: {crop.shelfLifeDays} days • {crop.variety}
          </p>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Price Trend Area Chart */}
        <Card tone="card" className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-extrabold">
                {crop.emoji} {crop.name} — Price Trend
              </h2>
              <p className="text-xs font-bold text-ink/70">
                Spot Price vs APMC Modal Benchmark (₹/quintal)
              </p>
            </div>
            <div className="flex rounded-xl border-2 border-ink bg-muted p-0.5">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRangeDays(d)}
                  className={`rounded-lg px-3 py-1 font-mono text-xs font-extrabold ${
                    rangeDays === d ? 'bg-ink text-marigold' : 'text-ink'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#14110F" strokeDasharray="4 4" strokeOpacity={0.18} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: '#14110F', fontSize: 11, fontWeight: 700 }}
                  stroke="#14110F"
                  strokeWidth={2}
                />
                <YAxis
                  tick={{ fill: '#14110F', fontSize: 11, fontWeight: 700 }}
                  stroke="#14110F"
                  strokeWidth={2}
                  tickFormatter={(v) => `₹${v}`}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF7',
                    border: '2.5px solid #14110F',
                    borderRadius: '12px',
                    boxShadow: '4px 4px 0 #14110F',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  name="Market Rate (₹/qtl)"
                  stroke="#14110F"
                  strokeWidth={3.5}
                  fill="#FFB000"
                  fillOpacity={0.55}
                />
                <Area
                  type="monotone"
                  dataKey="modal"
                  name="Modal Price (₹/qtl)"
                  stroke="#17A34A"
                  strokeWidth={3}
                  strokeDasharray="6 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Demand & Arrivals Bars */}
        <Card tone="card" className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="font-display text-xl font-extrabold">Arrivals vs Demand Signal</h2>
            <p className="text-xs font-bold text-ink/70">
              Mandi arrivals (quintals) across recent trading days
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series.slice(-7)} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#14110F" strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis
                  dataKey="dateLabel"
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
                  dataKey="arrivals"
                  name="Arrivals (qtl)"
                  fill="#5CC8FF"
                  stroke="#14110F"
                  strokeWidth={2}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Seasonality & Advisory Card */}
      <Card tone="ink" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-marigold">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs font-bold uppercase">
              Peak Season: {crop.peakSeasonMonths}
            </span>
          </div>
          <h3 className="font-display text-xl font-extrabold text-paper">
            Seasonality & Selling Window Insight
          </h3>
          <p className="text-sm font-medium text-paper/80">{crop.seasonalityNote}</p>
        </div>
        <Button variant="marigold" size="md" onClick={() => navigate('/lots/new')}>
          List {crop.name.split(' (')[0]} Lot Now
        </Button>
      </Card>
    </div>
  );
};
