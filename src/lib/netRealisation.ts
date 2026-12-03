import { BUYER_MAP, CROP_MAP, MARKETS } from '../data';
import type {
  Market,
  MarketRealisationBreakdown,
  QualityGrade,
} from '../types/domain';

export interface NetCalculationParams {
  cropId: string;
  quantityQuintals: number;
  grade: QualityGrade;
  storageDays?: number;
  customTransportPerQtl?: number | null;
  fpoPooled?: boolean;
}

const GRADE_MULTIPLIER: Record<QualityGrade, number> = {
  A: 1.07,
  B: 1.0,
  C: 0.89,
};

/**
 * Computes Expected Net Value = Sale Price - Market Charges - Transport/Storage Cost
 * across candidate markets and ranks them with a Confidence Score.
 */
export function evaluateMarketsForLot(
  params: NetCalculationParams,
  candidateMarkets: Market[] = MARKETS,
): MarketRealisationBreakdown[] {
  const crop = CROP_MAP[params.cropId] ?? CROP_MAP.tomato;
  const qty = Math.max(1, params.quantityQuintals);
  const storageDays = Math.max(0, params.storageDays ?? 1);
  const gradeMult = GRADE_MULTIPLIER[params.grade];
  const fpoTransportDiscount = params.fpoPooled ? 0.8 : 1.0;

  const rawBreakdowns = candidateMarkets.map((market) => {
    const marketMult = market.cropPriceMultipliers[crop.id] ?? 1.0;
    const quotedPricePerQtl = Math.round(crop.modalPricePerQtl * marketMult * gradeMult);
    const grossSaleValue = quotedPricePerQtl * qty;

    const mandiAndCommissionCharges = Math.round(
      grossSaleValue * ((market.mandiFeePct + market.commissionPct) / 100),
    );
    const weighingUnloadingCharges = Math.round(market.weighingUnloadingPerQtl * qty);

    const baseTransportPerQtl =
      params.customTransportPerQtl != null && params.customTransportPerQtl >= 0
        ? params.customTransportPerQtl
        : Math.round(market.distanceKm * market.transportPerQtlPerKm * fpoTransportDiscount);

    const transportCost = Math.round(baseTransportPerQtl * qty);
    const storageCost = Math.round(market.storagePerQtlPerDay * storageDays * qty);

    const totalDeductions =
      mandiAndCommissionCharges + weighingUnloadingCharges + transportCost + storageCost;

    const netRealisationTotal = Math.max(0, grossSaleValue - totalDeductions);
    const netRealisationPerQtl = Math.round(netRealisationTotal / qty);

    const buyer = BUYER_MAP[market.topBuyerId];

    // Confidence score considers demand signal, buyer verification, payment speed, and perishability
    let confidence = 74;
    if (market.demandSignal === 'Surging') confidence += 11;
    else if (market.demandSignal === 'Steady') confidence += 6;
    if (buyer?.verified) confidence += 6;
    if (market.avgPaymentHours <= 18) confidence += 4;
    if (crop.shelfLifeDays <= 9 && market.travelTimeHours > 6) confidence -= 9;
    if (params.fpoPooled) confidence += 2;
    const confidenceScore = Math.min(97, Math.max(64, confidence));

    const reasons: string[] = [];
    if (market.demandSignal === 'Surging') {
      reasons.push(`Surging buyer demand (${market.dailyArrivalsQtl.toLocaleString('en-IN')} qtl/day)`);
    }
    if (buyer?.verified) {
      reasons.push(`Verified buyer (${buyer.onTimePayRate}% on-time escrow)`);
    }
    if (market.distanceKm < 100) {
      reasons.push(`Short haul (${market.distanceKm} km • ${market.travelTimeHours} hrs)`);
    } else {
      reasons.push(`Higher mandi rate offsets ${market.distanceKm} km freight`);
    }
    if (params.fpoPooled) {
      reasons.push('20% FPO shared truck discount applied');
    }

    return {
      market,
      buyer,
      quotedPricePerQtl,
      grossSaleValue,
      mandiAndCommissionCharges,
      weighingUnloadingCharges,
      transportCost,
      storageCost,
      totalDeductions,
      netRealisationTotal,
      netRealisationPerQtl,
      confidenceScore,
      reasons,
      isBest: false,
    };
  });

  // Sort by highest Net Realisation total (tie-break by confidence)
  const sorted = [...rawBreakdowns].sort(
    (a, b) =>
      b.netRealisationTotal - a.netRealisationTotal ||
      b.confidenceScore - a.confidenceScore,
  );

  if (sorted.length > 0) {
    sorted[0].isBest = true;
  }

  return sorted;
}
