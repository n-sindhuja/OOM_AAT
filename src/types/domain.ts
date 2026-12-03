export type UserRole = 'farmer' | 'fpo' | 'buyer';
export type Language = 'en' | 'hi' | 'kn';

export type LotStatus = 'Created' | 'Listed' | 'Negotiation' | 'Sold';
export type QualityGrade = 'A' | 'B' | 'C';
export type OfferStatus = 'Pending' | 'Countered' | 'Accepted' | 'Rejected';
export type LogisticsStage =
  | 'Offer Accepted'
  | 'Pickup Scheduled'
  | 'In Transit'
  | 'Delivered'
  | 'Payment Released';
export type PaymentStatus = 'Pending' | 'Escrow' | 'Released';

export interface Farmer {
  id: string;
  name: string;
  village: string;
  district: string;
  state: string;
  phone: string;
  fpoId?: string;
  acreage: number;
  primaryCrops: string[];
  rating: number;
  totalLotsSold: number;
  verified: boolean;
}

export interface Buyer {
  id: string;
  name: string;
  companyName: string;
  buyerType: 'Processor' | 'Exporter' | 'Retail Chain' | 'Mandi Aggregator';
  verified: boolean;
  verificationBadge: string;
  city: string;
  state: string;
  eNamLicense: string;
  rating: number;
  onTimePayRate: number;
  completedDeals: number;
  preferredGrades: QualityGrade[];
}

export interface FPO {
  id: string;
  name: string;
  registrationNo: string;
  district: string;
  state: string;
  coordinatorName: string;
  farmers: Farmer[];
  sharedTransportDiscountPct: number;
  groupBargainingUpliftPct: number;
  storageHubName: string;
  storageCapacityQtl: number;
}

export interface Crop {
  id: string;
  name: string;
  hindiName: string;
  kannadaName: string;
  variety: string;
  category: 'Vegetable' | 'Grain' | 'Oilseed' | 'Spice' | 'Fruit';
  emoji: string;
  modalPricePerQtl: number;
  minPricePerQtl: number;
  maxPricePerQtl: number;
  changePct7d: number;
  volatilityIndex: number; // 0-100
  volatilityLabel: 'Low' | 'Moderate' | 'High';
  arrivalsTodayQtl: number;
  demandScore: number; // 0-100
  peakSeasonMonths: string;
  seasonalityNote: string;
  shelfLifeDays: number;
}

export interface Market {
  id: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  distanceKm: number;
  travelTimeHours: number;
  mandiFeePct: number;
  commissionPct: number;
  weighingUnloadingPerQtl: number;
  transportPerQtlPerKm: number;
  storagePerQtlPerDay: number;
  demandSignal: 'Surging' | 'Steady' | 'Cooling';
  dailyArrivalsQtl: number;
  avgPaymentHours: number;
  topBuyerId: string;
  cropPriceMultipliers: Record<string, number>;
}

export interface Lot {
  id: string;
  farmerId: string;
  fpoId?: string;
  cropId: string;
  quantityQuintals: number;
  grade: QualityGrade;
  qualityScore: number; // 0-100
  qualityNotes: string[];
  location: string;
  district: string;
  state: string;
  preferredSellDate: string;
  harvestDate: string;
  status: LotStatus;
  askingPricePerQuintal: number;
  isPooled?: boolean;
  photoLabel?: string;
  voiceTranscript?: string;
  createdAt: string;
}

export interface OfferMessage {
  id: string;
  senderRole: 'buyer' | 'farmer' | 'system';
  senderName: string;
  pricePerQuintal?: number;
  quantityQuintals?: number;
  text: string;
  timestamp: string;
  actionType: 'offer' | 'counter' | 'accept' | 'reject' | 'info';
}

export interface Offer {
  id: string;
  lotId: string;
  buyerId: string;
  marketId: string;
  pricePerQuintal: number;
  quantityQuintals: number;
  status: OfferStatus;
  createdAt: string;
  updatedAt: string;
  messages: OfferMessage[];
}

export interface TransportProvider {
  id: string;
  name: string;
  vehicleType: string;
  capacityQtl: number;
  ratePerKmQtl: number;
  etaHours: number;
  coldChain: boolean;
  rating: number;
}

export interface StorageProvider {
  id: string;
  name: string;
  location: string;
  type: 'Cold Storage' | 'Dry Warehouse' | 'FPO Packhouse';
  ratePerQtlDay: number;
  availableQtl: number;
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  offerId: string;
  lotId: string;
  grossAmount: number;
  mandiCharges: number;
  transportDeduction: number;
  netPayableToFarmer: number;
  status: PaymentStatus;
  escrowFundedAt: string;
  releasedAt?: string;
  upiOrBankRef: string;
}

export interface LogisticsOrder {
  id: string;
  lotId: string;
  offerId: string;
  buyerId: string;
  marketId: string;
  originLocation: string;
  destinationMandi: string;
  stage: LogisticsStage;
  transportProviderId: string;
  storageProviderId?: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  distanceKm: number;
  etaLabel: string;
  progressPct: number;
  payment: PaymentRecord;
  updatedAt: string;
}

export interface PriceSeriesPoint {
  dateLabel: string;
  price: number;
  modal: number;
  arrivals: number;
  demandIndex: number;
}

export interface MarketRealisationBreakdown {
  market: Market;
  buyer: Buyer;
  quotedPricePerQtl: number;
  grossSaleValue: number;
  mandiAndCommissionCharges: number;
  weighingUnloadingCharges: number;
  transportCost: number;
  storageCost: number;
  totalDeductions: number;
  netRealisationTotal: number;
  netRealisationPerQtl: number;
  confidenceScore: number;
  reasons: string[];
  isBest: boolean;
}

export interface PriceAlert {
  id: string;
  cropId: string;
  marketId: string;
  severity: 'urgent' | 'opportunity' | 'info';
  title: string;
  detail: string;
  deltaPct: number;
  timestamp: string;
}

export interface SaleFeedbackRecord {
  id: string;
  lotId: string;
  cropId: string;
  marketId: string;
  predictedNetPerQtl: number;
  actualNetPerQtl: number;
  quantityQuintals: number;
  loggedAt: string;
  accuracyPct: number;
}
