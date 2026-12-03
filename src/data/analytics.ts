import type { PriceSeriesPoint, SaleFeedbackRecord } from '../types/domain';
import { CROP_MAP } from './crops';

export function buildPriceSeries(cropId: string, days: 7 | 30 | 90): PriceSeriesPoint[] {
  const crop = CROP_MAP[cropId] ?? CROP_MAP.tomato;
  const base = crop.modalPricePerQtl;
  const volFactor = crop.volatilityIndex / 100;
  const count = days === 7 ? 7 : days === 30 ? 15 : 18;
  const stepDays = days === 7 ? 1 : days === 30 ? 2 : 5;

  const points: PriceSeriesPoint[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const wave =
      Math.sin((i + crop.name.length) * 0.65) * 0.08 * volFactor +
      Math.cos(i * 0.4) * 0.04 * volFactor;
    const trendDrift = ((count - 1 - i) / count) * (crop.changePct7d / 100) * 0.7;
    const price = Math.round(base * (0.94 + wave + trendDrift));
    const modal = Math.round(base * (0.95 + trendDrift * 0.6));
    const arrivals = Math.round(crop.arrivalsTodayQtl * (0.85 + Math.abs(Math.sin(i * 0.8)) * 0.35));
    const demandIndex = Math.min(99, Math.max(45, Math.round(crop.demandScore + Math.cos(i * 0.7) * 8)));

    const d = new Date('2026-12-03T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - i * stepDays);
    const dateLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    points.push({ dateLabel, price, modal, arrivals, demandIndex });
  }
  return points;
}

export interface StatePriceSignal {
  state: string;
  avgPriceIndex: number;
  demandScore: number;
  activeBuyers: number;
  topCrop: string;
  netUpliftPct: number;
}

export const STATE_MARKET_SIGNALS: StatePriceSignal[] = [
  { state: 'Maharashtra', avgPriceIndex: 114, demandScore: 93, activeBuyers: 48, topCrop: 'Onion & Turmeric', netUpliftPct: 16.4 },
  { state: 'Karnataka', avgPriceIndex: 109, demandScore: 89, activeBuyers: 39, topCrop: 'Tomato & Mango', netUpliftPct: 14.2 },
  { state: 'Delhi NCR', avgPriceIndex: 112, demandScore: 91, activeBuyers: 52, topCrop: 'Mango & Tomato', netUpliftPct: 12.8 },
  { state: 'Madhya Pradesh', avgPriceIndex: 102, demandScore: 78, activeBuyers: 27, topCrop: 'Wheat & Soybean', netUpliftPct: 10.5 },
  { state: 'Punjab', avgPriceIndex: 104, demandScore: 81, activeBuyers: 31, topCrop: 'Sharbati Wheat', netUpliftPct: 9.7 },
  { state: 'Tamil Nadu', avgPriceIndex: 107, demandScore: 84, activeBuyers: 29, topCrop: 'Turmeric', netUpliftPct: 13.1 },
];

export const INITIAL_FEEDBACK_RECORDS: SaleFeedbackRecord[] = [
  {
    id: 'FB-101',
    lotId: 'LOT-2038',
    cropId: 'tomato',
    marketId: 'yeshwanthpur',
    predictedNetPerQtl: 2810,
    actualNetPerQtl: 2845,
    quantityQuintals: 40,
    loggedAt: 'Nov 22, 2026',
    accuracyPct: 98.7,
  },
  {
    id: 'FB-102',
    lotId: 'LOT-2039',
    cropId: 'onion',
    marketId: 'lasalgaon',
    predictedNetPerQtl: 3290,
    actualNetPerQtl: 3240,
    quantityQuintals: 95,
    loggedAt: 'Nov 25, 2026',
    accuracyPct: 98.5,
  },
  {
    id: 'FB-103',
    lotId: 'LOT-2046',
    cropId: 'soybean',
    marketId: 'yeshwanthpur',
    predictedNetPerQtl: 4390,
    actualNetPerQtl: 4430,
    quantityQuintals: 64,
    loggedAt: 'Nov 29, 2026',
    accuracyPct: 99.1,
  },
];
