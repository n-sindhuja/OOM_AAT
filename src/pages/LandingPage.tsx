import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Gavel,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { CountUpNumber } from '../components/CountUpNumber';
import { PriceTicker } from '../components/PriceTicker';
import { Badge, VerifiedBuyerBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';
import { BUYERS } from '../data';
import { formatINR } from '../lib/format';

export const LandingPage: React.FC = () => {
  const { setRole, t } = useApp();
  const navigate = useNavigate();

  const handleFarmerEntry = () => {
    setRole('farmer');
    navigate('/dashboard');
  };

  const handleBuyerEntry = () => {
    setRole('buyer');
    navigate('/buyer');
  };

  const steps = [
    {
      num: '01',
      title: 'Snap & Grade Your Lot',
      desc: 'Upload produce photo or tap voice entry. Get instant AI Grade (A/B/C) & quality score buyers trust.',
      icon: Camera,
      tone: 'bg-marigold text-ink',
    },
    {
      num: '02',
      title: 'Compare Net Realisation',
      desc: 'See exact take-home ₹ across Yeshwanthpur, Vashi & Lasalgaon after freight and mandi fees.',
      icon: TrendingUp,
      tone: 'bg-sky text-ink',
    },
    {
      num: '03',
      title: 'Negotiate Digital Offers',
      desc: 'Verified buyers bid digitally. Accept, reject, or send counter-offers directly from your phone.',
      icon: Gavel,
      tone: 'bg-beetroot text-white',
    },
    {
      num: '04',
      title: 'Track Truck & Escrow Pay',
      desc: 'Buyer funds escrow before dispatch. Track pickup to mandi delivery with instant UPI/IMPS release.',
      icon: Truck,
      tone: 'bg-leaf text-white',
    },
  ];

  return (
    <div className="space-y-0">
      {/* Live Marquee Ticker */}
      <PriceTicker />

      {/* Hero Section (Warm Paper + Bold Neo-Brutalist Contrast) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 space-y-6"
          >
            <Badge tone="marigold" className="text-xs sm:text-sm py-1 px-3">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.landing.badge}
            </Badge>

            <h1 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight sm:text-6xl lg:text-[64px]">
              {t.landing.heroTitle}
            </h1>

            <p className="max-w-2xl text-base font-medium leading-relaxed text-ink/85 sm:text-lg">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
              <Button variant="marigold" size="lg" onClick={handleFarmerEntry}>
                <span>{t.landing.farmerCta}</span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button variant="ink" size="lg" onClick={handleBuyerEntry}>
                <ShieldCheck className="h-5 w-5 text-marigold" />
                <span>{t.landing.buyerCta}</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-bold text-ink/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-leaf" />
                EN / हिन्दी / ಕನ್ನಡ Ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-leaf" />
                Zero Distress Sales
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-leaf" />
                Escrow-Backed Payouts
              </span>
            </div>
          </motion.div>

          {/* Right Hero Sticker Card: Live Net Realisation Demo Snapshot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <Card tone="card" padding="lg" className="relative bg-card">
              <div className="flex items-center justify-between gap-2 border-b-2 border-ink pb-3">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase text-ink/70">
                    NET REALISATION ENGINE
                  </span>
                  <h2 className="font-display text-xl font-extrabold">
                    🍅 45 qtl Kolar Tomato (Grade A)
                  </h2>
                </div>
                <Badge tone="leaf">93% CONFIDENCE</Badge>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="rounded-xl border-2 border-ink bg-marigold p-3.5 shadow-brutal-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-extrabold uppercase">
                      Winner: Vashi APMC (Mumbai)
                    </span>
                    <span className="rounded-md border border-ink bg-ink px-2 py-0.5 font-mono text-[11px] font-bold text-marigold">
                      BEST NET
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-xs">
                    <div>
                      <span className="block text-[10px] font-bold opacity-75">GROSS</span>
                      <span className="font-bold">{formatINR(156465)}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-chili">CHARGES+TRUCK</span>
                      <span className="font-bold text-chili">−{formatINR(22163)}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-bold">NET IN HAND</span>
                      <span className="text-base font-extrabold">{formatINR(134302)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border-2 border-ink bg-paper p-3">
                    <span className="text-[11px] font-bold text-ink/70">Yeshwanthpur (72km)</span>
                    <div className="font-mono text-base font-extrabold text-ink">
                      {formatINR(129240)}
                    </div>
                    <span className="font-mono text-[11px] font-bold text-chili">−₹5,062 less</span>
                  </div>
                  <div className="rounded-xl border-2 border-ink bg-paper p-3">
                    <span className="text-[11px] font-bold text-ink/70">Local Spot Broker</span>
                    <div className="font-mono text-base font-extrabold text-ink">
                      {formatINR(113850)}
                    </div>
                    <span className="font-mono text-[11px] font-bold text-chili">−₹20,452 less</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <Button
                  variant="leaf"
                  size="md"
                  fullWidth
                  onClick={() => navigate('/net-realisation')}
                >
                  Open Live Net Calculator
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Full-Bleed Marigold Section: Impact Stats */}
      <section className="border-y-3 border-ink bg-marigold py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card tone="card" className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/70">
                Avg Farm-Gate Price Uplift
              </p>
              <p className="mt-1 font-mono text-4xl font-extrabold text-leaf sm:text-5xl">
                +<CountUpNumber value={18.4} decimals={1} suffix="%" />
              </p>
              <p className="mt-1 text-xs font-bold text-ink/80">
                Compared to distress local mandi spot sales
              </p>
            </Card>

            <Card tone="card" className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/70">
                Escrow Payment Speed
              </p>
              <p className="mt-1 font-mono text-4xl font-extrabold text-ink sm:text-5xl">
                <CountUpNumber value={14} suffix=" hrs" />
              </p>
              <p className="mt-1 text-xs font-bold text-ink/80">
                Direct IMPS/UPI release after delivery confirmation
              </p>
            </Card>

            <Card tone="card" className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/70">
                Distress Sales Reduced
              </p>
              <p className="mt-1 font-mono text-4xl font-extrabold text-beetroot sm:text-5xl">
                <CountUpNumber value={42} suffix="%" />
              </p>
              <p className="mt-1 text-xs font-bold text-ink/80">
                Enabled by FPO packhouse storage & pooled trucks
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works in 4 Steps */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="sky">4-STEP MANDI WORKFLOW</Badge>
            <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              {t.landing.howTitle}
            </h2>
          </div>
          <Button variant="card" size="sm" onClick={() => navigate('/lots/new')}>
            Try Creating a Lot
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.num} tone="card" interactive className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink shadow-brutal-sm ${s.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-ink/30">{s.num}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold">{s.title}</h3>
                <p className="text-sm font-medium leading-snug text-ink/80">{s.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Full-Bleed Leaf Green Section: Trust & Verified Buyers */}
      <section className="border-y-3 border-ink bg-leaf py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge tone="marigold">ESCROW + KYC TRUST LAYER</Badge>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                {t.landing.trustTitle}
              </h2>
            </div>
            <Button variant="marigold" size="md" onClick={handleBuyerEntry}>
              Explore Buyer Portal
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {BUYERS.filter((b) => b.verified)
              .slice(0, 3)
              .map((buyer) => (
                <Card key={buyer.id} tone="card" className="text-ink space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-extrabold leading-tight">
                        {buyer.companyName}
                      </h3>
                      <p className="text-xs font-bold text-ink/70">
                        {buyer.city}, {buyer.state} • {buyer.buyerType}
                      </p>
                    </div>
                    <Award className="h-5 w-5 text-marigold shrink-0" aria-hidden="true" />
                  </div>
                  <VerifiedBuyerBadge verified={buyer.verified} label={buyer.verificationBadge} />
                  <div className="grid grid-cols-3 gap-2 rounded-xl border-2 border-ink bg-paper p-2.5 font-mono text-xs">
                    <div>
                      <span className="block text-[10px] text-ink/70">ON-TIME PAY</span>
                      <span className="font-extrabold text-leaf">{buyer.onTimePayRate}%</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-ink/70">DEALS</span>
                      <span className="font-extrabold">{buyer.completedDeals}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-ink/70">RATING</span>
                      <span className="font-extrabold">{buyer.rating} ★</span>
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      </section>

      {/* Full-Bleed Dark Ink CTA */}
      <section className="bg-ink py-12 text-paper">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 space-y-5">
          <h2 className="font-display text-3xl font-extrabold sm:text-5xl">
            Every Sold Lot Trains Tomorrow’s Mandi Forecast.
          </h2>
          <p className="mx-auto max-w-2xl text-sm font-medium text-paper/80 sm:text-base">
            Our closed-loop feedback engine logs actual net payout vs predicted Net Realisation to
            continuously sharpen transport, charge, and demand accuracy across India’s APMCs.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="marigold" size="lg" onClick={() => navigate('/intelligence')}>
              View Feedback & Market Intel
            </Button>
            <Button variant="sky" size="lg" onClick={() => navigate('/fpo')}>
              Open FPO Collective Desk
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
