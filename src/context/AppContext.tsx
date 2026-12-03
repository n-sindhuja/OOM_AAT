import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  BUYER_MAP,
  CROP_MAP,
  FARMER_MAP,
  INITIAL_ALERTS,
  INITIAL_FEEDBACK_RECORDS,
  INITIAL_LOGISTICS,
  INITIAL_LOTS,
  INITIAL_OFFERS,
  MARKET_MAP,
} from '../data';
import { getDictionary, type Dictionary } from '../i18n';
import { transitionLotStatus } from '../lib/lotStateMachine';
import { evaluateMarketsForLot } from '../lib/netRealisation';
import type {
  Language,
  LogisticsOrder,
  LogisticsStage,
  Lot,
  Offer,
  PriceAlert,
  QualityGrade,
  SaleFeedbackRecord,
  UserRole,
} from '../types/domain';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'warning' | 'info' | 'danger';
}

export interface CreateLotInput {
  cropId: string;
  quantityQuintals: number;
  grade: QualityGrade;
  qualityScore: number;
  qualityNotes: string[];
  location: string;
  district: string;
  state: string;
  preferredSellDate: string;
  askingPricePerQuintal: number;
  photoLabel?: string;
  voiceTranscript?: string;
  publishImmediately: boolean;
}

interface AppContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Dictionary;
  lots: Lot[];
  offers: Offer[];
  logisticsOrders: LogisticsOrder[];
  alerts: PriceAlert[];
  feedbackRecords: SaleFeedbackRecord[];
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  createLot: (input: CreateLotInput) => Lot;
  listLot: (lotId: string) => void;
  submitOffer: (params: {
    lotId: string;
    buyerId: string;
    marketId: string;
    pricePerQuintal: number;
    quantityQuintals: number;
    note: string;
  }) => Offer;
  respondToOffer: (params: {
    offerId: string;
    action: 'accept' | 'counter' | 'reject';
    counterPricePerQtl?: number;
    actorRole: 'farmer' | 'buyer';
    note?: string;
  }) => void;
  advanceLogisticsStage: (orderId: string) => void;
  updateLogisticsProviders: (
    orderId: string,
    transportProviderId: string,
    storageProviderId?: string,
  ) => void;
  poolLotsForFpo: (lotIds: string[]) => void;
}

const LOGISTICS_STAGES: LogisticsStage[] = [
  'Offer Accepted',
  'Pickup Scheduled',
  'In Transit',
  'Delivered',
  'Payment Released',
];

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('farmer');
  const [language, setLanguage] = useState<Language>('en');
  const [lots, setLots] = useState<Lot[]>(INITIAL_LOTS);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [logisticsOrders, setLogisticsOrders] = useState<LogisticsOrder[]>(INITIAL_LOGISTICS);
  const [alerts] = useState<PriceAlert[]>(INITIAL_ALERTS);
  const [feedbackRecords, setFeedbackRecords] = useState<SaleFeedbackRecord[]>(
    INITIAL_FEEDBACK_RECORDS,
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const t = useMemo(() => getDictionary(language), [language]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const createLot = useCallback(
    (input: CreateLotInput): Lot => {
      const id = `LOT-${2047 + lots.length}`;
      const newLot: Lot = {
        id,
        farmerId: role === 'fpo' ? 'farmer-1' : 'farmer-1',
        fpoId: 'fpo-1',
        cropId: input.cropId,
        quantityQuintals: input.quantityQuintals,
        grade: input.grade,
        qualityScore: input.qualityScore,
        qualityNotes: input.qualityNotes,
        location: input.location,
        district: input.district,
        state: input.state,
        preferredSellDate: input.preferredSellDate,
        harvestDate: '2026-12-03',
        status: input.publishImmediately
          ? transitionLotStatus('Created', 'Listed')
          : 'Created',
        askingPricePerQuintal: input.askingPricePerQuintal,
        isPooled: role === 'fpo',
        photoLabel: input.photoLabel || 'AI-Graded Produce Photo',
        voiceTranscript: input.voiceTranscript,
        createdAt: new Date().toISOString(),
      };

      setLots((prev) => [newLot, ...prev]);
      const cropName = CROP_MAP[input.cropId]?.name ?? input.cropId;
      pushToast({
        title: input.publishImmediately
          ? `${id} Listed on Mandi!`
          : `${id} Saved in Created State`,
        description: `${input.quantityQuintals} qtl ${cropName} • Grade ${input.grade} (${input.qualityScore}/100)`,
        tone: 'success',
      });
      return newLot;
    },
    [lots.length, pushToast, role],
  );

  const listLot = useCallback(
    (lotId: string) => {
      setLots((prev) =>
        prev.map((lot) => {
          if (lot.id !== lotId) return lot;
          const next = transitionLotStatus(lot.status, 'Listed');
          return { ...lot, status: next };
        }),
      );
      pushToast({
        title: `${lotId} is now Listed`,
        description: 'Verified buyers can now view grade & place digital bids.',
        tone: 'success',
      });
    },
    [pushToast],
  );

  const submitOffer = useCallback(
    (params: {
      lotId: string;
      buyerId: string;
      marketId: string;
      pricePerQuintal: number;
      quantityQuintals: number;
      note: string;
    }): Offer => {
      const buyer = BUYER_MAP[params.buyerId];
      const newOffer: Offer = {
        id: `OFR-${890 + offers.length}`,
        lotId: params.lotId,
        buyerId: params.buyerId,
        marketId: params.marketId,
        pricePerQuintal: params.pricePerQuintal,
        quantityQuintals: params.quantityQuintals,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: `msg-${Date.now()}`,
            senderRole: 'buyer',
            senderName: buyer?.companyName ?? 'Verified Buyer',
            pricePerQuintal: params.pricePerQuintal,
            quantityQuintals: params.quantityQuintals,
            text:
              params.note ||
              `Offering ₹${params.pricePerQuintal.toLocaleString('en-IN')}/qtl for ${params.quantityQuintals} qtl with escrow backing.`,
            timestamp: 'Just now',
            actionType: 'offer',
          },
        ],
      };

      setOffers((prev) => [newOffer, ...prev]);
      setLots((prev) =>
        prev.map((lot) => {
          if (lot.id !== params.lotId) return lot;
          if (lot.status === 'Listed') {
            return { ...lot, status: transitionLotStatus('Listed', 'Negotiation') };
          }
          return lot;
        }),
      );

      pushToast({
        title: `Offer ${newOffer.id} Submitted`,
        description: `Lot ${params.lotId} moved to Negotiation stage.`,
        tone: 'info',
      });

      return newOffer;
    },
    [offers.length, pushToast],
  );

  const respondToOffer = useCallback(
    (params: {
      offerId: string;
      action: 'accept' | 'counter' | 'reject';
      counterPricePerQtl?: number;
      actorRole: 'farmer' | 'buyer';
      note?: string;
    }) => {
      const targetOffer = offers.find((o) => o.id === params.offerId);
      if (!targetOffer) return;

      const targetLot = lots.find((l) => l.id === targetOffer.lotId);
      const farmer = targetLot ? FARMER_MAP[targetLot.farmerId] : undefined;
      const buyer = BUYER_MAP[targetOffer.buyerId];
      const actorName =
        params.actorRole === 'farmer'
          ? farmer?.name ?? 'Farmer'
          : buyer?.companyName ?? 'Buyer';

      if (params.action === 'counter' && params.counterPricePerQtl) {
        const nextPrice = params.counterPricePerQtl;
        setOffers((prev) =>
          prev.map((o) =>
            o.id !== params.offerId
              ? o
              : {
                  ...o,
                  pricePerQuintal: nextPrice,
                  status: 'Countered',
                  updatedAt: new Date().toISOString(),
                  messages: [
                    ...o.messages,
                    {
                      id: `msg-${Date.now()}`,
                      senderRole: params.actorRole,
                      senderName: actorName,
                      pricePerQuintal: nextPrice,
                      quantityQuintals: o.quantityQuintals,
                      text:
                        params.note ||
                        `Counter offer at ₹${nextPrice.toLocaleString('en-IN')}/qtl.`,
                      timestamp: 'Just now',
                      actionType: 'counter',
                    },
                  ],
                },
          ),
        );
        pushToast({
          title: `Counter Bid Sent (₹${nextPrice.toLocaleString('en-IN')}/qtl)`,
          description: `Updated thread on ${targetOffer.id}`,
          tone: 'warning',
        });
        return;
      }

      if (params.action === 'reject') {
        setOffers((prev) =>
          prev.map((o) =>
            o.id !== params.offerId
              ? o
              : {
                  ...o,
                  status: 'Rejected',
                  updatedAt: new Date().toISOString(),
                  messages: [
                    ...o.messages,
                    {
                      id: `msg-${Date.now()}`,
                      senderRole: params.actorRole,
                      senderName: actorName,
                      text: params.note || 'Offer declined. Lot remains open for higher bids.',
                      timestamp: 'Just now',
                      actionType: 'reject',
                    },
                  ],
                },
          ),
        );
        pushToast({
          title: `Offer ${targetOffer.id} Declined`,
          description: `Lot ${targetOffer.lotId} remains open for better offers.`,
          tone: 'danger',
        });
        return;
      }

      // ACCEPT FLOW: Offer Accepted -> Lot Sold -> Payment Escrow -> Logistics Assigned
      setOffers((prev) =>
        prev.map((o) => {
          if (o.id === params.offerId) {
            return {
              ...o,
              status: 'Accepted',
              updatedAt: new Date().toISOString(),
              messages: [
                ...o.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderRole: params.actorRole,
                  senderName: actorName,
                  pricePerQuintal: o.pricePerQuintal,
                  quantityQuintals: o.quantityQuintals,
                  text:
                    params.note ||
                    `Accepted ₹${o.pricePerQuintal.toLocaleString('en-IN')}/qtl! Escrow locked & pickup assigned.`,
                  timestamp: 'Just now',
                  actionType: 'accept',
                },
              ],
            };
          }
          if (o.lotId === targetOffer.lotId && o.status !== 'Rejected') {
            return { ...o, status: 'Rejected' };
          }
          return o;
        }),
      );

      if (targetLot) {
        setLots((prev) =>
          prev.map((l) =>
            l.id === targetLot.id
              ? { ...l, status: transitionLotStatus(l.status, 'Sold') }
              : l,
          ),
        );

        const market = MARKET_MAP[targetOffer.marketId];
        const gross = targetOffer.pricePerQuintal * targetOffer.quantityQuintals;
        const mandiCharges = Math.round(
          gross * (((market?.mandiFeePct ?? 1.2) + (market?.commissionPct ?? 2.0)) / 100) +
            (market?.weighingUnloadingPerQtl ?? 28) * targetOffer.quantityQuintals,
        );
        const transportDeduction = Math.round(
          (market?.distanceKm ?? 75) *
            (market?.transportPerQtlPerKm ?? 1.7) *
            targetOffer.quantityQuintals,
        );
        const netPayable = Math.max(0, gross - mandiCharges - transportDeduction);

        const newOrder: LogisticsOrder = {
          id: `LOG-${503 + logisticsOrders.length}`,
          lotId: targetLot.id,
          offerId: targetOffer.id,
          buyerId: targetOffer.buyerId,
          marketId: targetOffer.marketId,
          originLocation: targetLot.location,
          destinationMandi: market ? `${market.shortName}, ${market.city}` : 'APMC Mandi',
          stage: 'Pickup Scheduled',
          transportProviderId: 'tr-1',
          storageProviderId: 'st-1',
          vehicleNumber: 'KA-07-TR-6412',
          driverName: 'Basavaraj S',
          driverPhone: '+91 97412 88320',
          distanceKm: market?.distanceKm ?? 80,
          etaLabel: `${market?.travelTimeHours ?? 2.5} hrs transit`,
          progressPct: 30,
          payment: {
            id: `PAY-${905 + logisticsOrders.length}`,
            transactionId: `ESC-SKT-2026-${Math.floor(10000 + Math.random() * 89999)}`,
            offerId: targetOffer.id,
            lotId: targetLot.id,
            grossAmount: gross,
            mandiCharges,
            transportDeduction,
            netPayableToFarmer: netPayable,
            status: 'Escrow',
            escrowFundedAt: 'Just now (Escrow Funded)',
            upiOrBankRef: `NPCI-ESC-${Math.floor(100000 + Math.random() * 899999)}`,
          },
          updatedAt: 'Just now',
        };

        setLogisticsOrders((prev) => [newOrder, ...prev]);
      }

      pushToast({
        title: `Deal Locked! Lot ${targetOffer.lotId} → Sold`,
        description: 'Escrow funded & transport pickup automatically scheduled.',
        tone: 'success',
      });
    },
    [logisticsOrders.length, lots, offers, pushToast],
  );

  const advanceLogisticsStage = useCallback(
    (orderId: string) => {
      const targetOrder = logisticsOrders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      const idx = LOGISTICS_STAGES.indexOf(targetOrder.stage);
      if (idx === -1 || idx >= LOGISTICS_STAGES.length - 1) return;

      const nextStage = LOGISTICS_STAGES[idx + 1];
      const nextProgress = Math.round(((idx + 1) / (LOGISTICS_STAGES.length - 1)) * 100);
      const isReleased = nextStage === 'Payment Released';

      setLogisticsOrders((prev) =>
        prev.map((order) =>
          order.id !== orderId
            ? order
            : {
                ...order,
                stage: nextStage,
                progressPct: nextProgress,
                etaLabel: isReleased ? 'Delivered & Payment Settled' : order.etaLabel,
                updatedAt: 'Just now',
                payment: {
                  ...order.payment,
                  status: isReleased ? 'Released' : 'Escrow',
                  releasedAt: isReleased ? 'Just now (Instant IMPS/UPI)' : order.payment.releasedAt,
                },
              },
        ),
      );

      if (isReleased) {
        const lot = lots.find((l) => l.id === targetOrder.lotId);
        if (lot) {
          const breakdown = evaluateMarketsForLot({
            cropId: lot.cropId,
            quantityQuintals: lot.quantityQuintals,
            grade: lot.grade,
          }).find((b) => b.market.id === targetOrder.marketId);

          const predicted = breakdown?.netRealisationPerQtl ?? Math.round(targetOrder.payment.netPayableToFarmer / lot.quantityQuintals);
          const actual = Math.round(targetOrder.payment.netPayableToFarmer / lot.quantityQuintals);
          const err = Math.abs(predicted - actual) / Math.max(1, actual);
          const accuracy = Math.min(99.6, Math.max(91.0, Number(((1 - err) * 100).toFixed(1))));

          setFeedbackRecords((prev) => [
            {
              id: `FB-${110 + prev.length}`,
              lotId: lot.id,
              cropId: lot.cropId,
              marketId: targetOrder.marketId,
              predictedNetPerQtl: predicted,
              actualNetPerQtl: actual,
              quantityQuintals: lot.quantityQuintals,
              loggedAt: 'Just now',
              accuracyPct: accuracy,
            },
            ...prev,
          ]);
        }

        pushToast({
          title: `Escrow Released for ${targetOrder.lotId}!`,
          description: 'Net proceeds credited & sale logged to Net Engine feedback loop.',
          tone: 'success',
        });
      } else {
        pushToast({
          title: `${orderId} → ${nextStage}`,
          description: `Shipment progress updated to ${nextProgress}%.`,
          tone: 'info',
        });
      }
    },
    [logisticsOrders, lots, pushToast],
  );

  const updateLogisticsProviders = useCallback(
    (orderId: string, transportProviderId: string, storageProviderId?: string) => {
      setLogisticsOrders((prev) =>
        prev.map((order) =>
          order.id !== orderId
            ? order
            : {
                ...order,
                transportProviderId,
                storageProviderId: storageProviderId ?? order.storageProviderId,
                updatedAt: 'Updated just now',
              },
        ),
      );
      pushToast({
        title: 'Transport & Storage Updated',
        description: `Order ${orderId} logistics configuration saved.`,
        tone: 'info',
      });
    },
    [pushToast],
  );

  const poolLotsForFpo = useCallback(
    (lotIds: string[]) => {
      setLots((prev) =>
        prev.map((l) => (lotIds.includes(l.id) ? { ...l, isPooled: true } : l)),
      );
      pushToast({
        title: `Pooled ${lotIds.length} Lots into FPO Truckload`,
        description: '22% shared logistics discount unlocked for member farmers.',
        tone: 'success',
      });
    },
    [pushToast],
  );

  const value: AppContextValue = {
    role,
    setRole,
    language,
    setLanguage,
    t,
    lots,
    offers,
    logisticsOrders,
    alerts,
    feedbackRecords,
    toasts,
    pushToast,
    dismissToast,
    createLot,
    listLot,
    submitOffer,
    respondToOffer,
    advanceLogisticsStage,
    updateLogisticsProviders,
    poolLotsForFpo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
