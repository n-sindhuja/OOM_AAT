import type { LotStatus } from '../types/domain';

export const LOT_STATE_ORDER: LotStatus[] = ['Created', 'Listed', 'Negotiation', 'Sold'];

const ALLOWED_TRANSITIONS: Record<LotStatus, LotStatus[]> = {
  Created: ['Listed'],
  Listed: ['Negotiation', 'Sold'],
  Negotiation: ['Sold', 'Listed'],
  Sold: [],
};

export function canTransitionLotStatus(from: LotStatus, to: LotStatus): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function transitionLotStatus(from: LotStatus, to: LotStatus): LotStatus {
  if (!canTransitionLotStatus(from, to)) {
    throw new Error(`Invalid Lot state transition: ${from} → ${to}`);
  }
  return to;
}

export function getLotStateIndex(status: LotStatus): number {
  return LOT_STATE_ORDER.indexOf(status);
}
