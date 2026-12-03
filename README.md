# Sakti Sahayak — Smart Agri-Marketplace & Net Realisation Engine

A polished, demo-ready frontend prototype built for the **Smart India Hackathon / Object-Oriented Modelling (OOM) Lab**. Sakti Sahayak connects farmers and Farmer Producer Organisations (FPOs) with verified mandi buyers, featuring a live **Net Realisation Engine**:

$$\text{Expected Net Value} = \text{Sale Price} - \text{Market Charges} - \text{Transport/Storage Cost}$$

---

## Tech Stack
- **React 18 + TypeScript + Vite**
- **Tailwind CSS** (Neo-brutalist Indian mandi palette: `#FFF4DC` paper, `#14110F` ink, `#FFB000` marigold, `#FF4B2B` chili, `#17A34A` leaf, `#5CC8FF` sky, `#E8467C` beetroot)
- **React Router v6**, **Framer Motion**, **Recharts**, **lucide-react**
- **i18n**: English, Hindi (`हिन्दी`), and Kannada (`ಕನ್ನಡ`) dictionaries in `/src/i18n`
- **Mocked Domain Data**: Realistic Indian crops, mandis (Yeshwanthpur, Vashi, Lasalgaon, Azadpur), FPOs, farmers, and verified buyers in `/src/data`

---

## Local Setup & Commands

```bash
npm install
npm run dev      # Start Vite dev server
npm run build    # Typecheck + production bundle
npm run preview  # Preview production build
```

---

## Pages / Screens

| # | Route | Screen | Highlights |
|---|-------|--------|------------|
| 1 | `/` | **Landing Page** | Live mandi price marquee, Farmer/Buyer CTAs, 4-step workflow, count-up impact stats, verified buyer trust showcase |
| 2 | `/dashboard` | **Farmer Dashboard** | Released & escrow earnings summary, active lots with `Created → Listed → Negotiation → Sold` stepper, live alerts, best market card |
| 3 | `/lots/new` | **Create Lot (3-Step)** | Voice-entry mic button (UI simulation), photo upload + AI Grade (`A/B/C` + score), live net preview, draft/publish transition |
| 4 | `/prices` | **Price Intelligence** | 6-crop selector, 7/30/90-day trend area chart, volatility index, arrivals bar chart, seasonality guidance |
| 5 | `/net-realisation` | **Market Comparison + Net Engine** | Interactive quantity, storage days, custom freight & FPO pool toggles; Market A vs B vs C cards; animated Confidence Ring |
| 6 | `/buyer` & `/buyer/lots/:lotId` | **Buyer Portal** | Filterable AI-graded lots, dedicated lot detail screen, Make Offer modal with verified buyer badges, Offer Tracker table |
| 7 | `/negotiations` | **Offer Negotiation** | Chat/timeline threads with Accept / Counter / Reject controls that transition Lot state & fund escrow |
| 8 | `/logistics` | **Logistics & Payment Tracking** | 5-stage order stepper, SVG route map, carrier & cold-storage selection, escrow card (`Pending` / `Escrow` / `Released`) |
| 9 | `/fpo` | **FPO Collective View** | Member farmers table, lot pooling selector, group-bargaining uplift (+7.5%), shared truck freight savings |
| 10 | `/intelligence` | **Market Intelligence & Feedback Loop** | State-level price/demand bars, regional heatmap signals, predicted vs actual net payout accuracy ledger |

---

## UML Diagram Mapping

This frontend mirrors our Object-Oriented Modelling (OOM) UML design:

1. **Class Diagram** → [`src/types/domain.ts`](src/types/domain.ts):
   - Models `Farmer`, `Buyer` (`verified: boolean`, `verificationBadge`), `FPO` (composition/aggregation of `Farmer[]`), `Crop`, `Market`, `Lot`, `Offer`, `OfferMessage`, `LogisticsOrder`, `PaymentRecord`, and `SaleFeedbackRecord`.
2. **Use Case Diagram** → Role Switcher & Route Architecture (`Farmer`, `FPO Lead`, `Verified Buyer`):
   - *Farmer*: Create & Grade Lot, View Price Intelligence, Compare Net Realisation, Negotiate Offers, Track Escrow Payout.
   - *FPO Lead*: Pool Member Lots, Manage Shared Transport & Cold Packhouse, Track Collective Uplift.
   - *Verified Buyer*: Browse Graded Lots, Submit Digital Offers, Fund Escrow.
3. **Sequence Diagram** → Offer-to-Escrow Flow ([`src/context/AppContext.tsx`](src/context/AppContext.tsx)):
   - `Buyer` → `submitOffer()` → `Lot` (`Listed → Negotiation`) → `Farmer` → `respondToOffer('accept')` → `PaymentRecord` (`Escrow`) + `LogisticsOrder` (`Pickup Scheduled`) → `advanceLogisticsStage()` → `PaymentRecord` (`Released`) → `SaleFeedbackRecord`.
4. **Activity Diagram** → Multi-step Create Lot & Net Realisation Decision Flow ([`src/pages/CreateLotPage.tsx`](src/pages/CreateLotPage.tsx), [`src/lib/netRealisation.ts`](src/lib/netRealisation.ts)):
   - Voice/Manual Input → AI Photo Grading → Net Value Calculation across Markets A/B/C → Decision Branch (Save Draft vs Publish Lot).
5. **State Machine Diagram** → Lot Lifecycle ([`src/lib/lotStateMachine.ts`](src/lib/lotStateMachine.ts) & [`src/components/LotStepper.tsx`](src/components/LotStepper.tsx)):
   - Enforces valid transitions: `Created → Listed → Negotiation → Sold`.
6. **Communication Diagram** → Negotiation Thread & Context Dispatch ([`src/components/OfferThread.tsx`](src/components/OfferThread.tsx)):
   - Actor messages (`Buyer` ↔ `Farmer` ↔ `Escrow/Logistics` coordinator) exchanging `offer`, `counter`, `accept`, and `reject` signals.
7. **Component Diagram** → Modular Frontend Architecture:
   - `AppShell` (Navigation, i18n, Role Switcher) → `Pages` (`/src/pages/*`) → `Reusable UI & Domain Components` (`/src/components/*`) → `NetRealisationEngine` (`/src/lib/*`) → `Mock Repositories` (`/src/data/*`).
8. **Deployment Diagram** → Static SPA Client Deployment:
   - Vite-bundled React SPA (`dist/`) served over CDN/HTTPS to mobile & desktop browsers, communicating with REST/Escrow/e-NAM APIs in production (simulated via `AppContext` & `/src/data` in this demo).
