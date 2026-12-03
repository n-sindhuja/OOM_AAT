import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AppShell } from './components/AppShell';
import { AppProvider } from './context/AppContext';
import { BuyerPortalPage } from './pages/BuyerPortalPage';
import { CreateLotPage } from './pages/CreateLotPage';
import { FarmerDashboardPage } from './pages/FarmerDashboardPage';
import { FpoViewPage } from './pages/FpoViewPage';
import { LandingPage } from './pages/LandingPage';
import { LogisticsPaymentPage } from './pages/LogisticsPaymentPage';
import { MarketComparisonPage } from './pages/MarketComparisonPage';
import { MarketIntelligencePage } from './pages/MarketIntelligencePage';
import { OfferNegotiationPage } from './pages/OfferNegotiationPage';
import { PriceIntelligencePage } from './pages/PriceIntelligencePage';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<FarmerDashboardPage />} />
          <Route path="/lots/new" element={<CreateLotPage />} />
          <Route path="/prices" element={<PriceIntelligencePage />} />
          <Route path="/net-realisation" element={<MarketComparisonPage />} />
          <Route path="/buyer" element={<BuyerPortalPage />} />
          <Route path="/buyer/lots/:lotId" element={<BuyerPortalPage />} />
          <Route path="/negotiations" element={<OfferNegotiationPage />} />
          <Route path="/logistics" element={<LogisticsPaymentPage />} />
          <Route path="/fpo" element={<FpoViewPage />} />
          <Route path="/intelligence" element={<MarketIntelligencePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell>
          <AnimatedRoutes />
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
