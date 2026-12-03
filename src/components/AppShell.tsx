import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Calculator,
  Gavel,
  Globe2,
  Home,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ShoppingBag,
  Sprout,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_LABELS } from '../i18n';
import type { Language, UserRole } from '../types/domain';
import { ToastContainer } from './ui/ToastContainer';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { role, setRole, language, setLanguage, t, offers } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const activeOfferCount = offers.filter(
    (o) => o.status === 'Pending' || o.status === 'Countered',
  ).length;

  const navItems = [
    { to: '/', label: t.nav.home, icon: Home },
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/lots/new', label: t.nav.createLot, icon: PlusCircle },
    { to: '/prices', label: t.nav.prices, icon: TrendingUp },
    { to: '/net-realisation', label: t.nav.netEngine, icon: Calculator },
    { to: '/buyer', label: t.nav.buyerPortal, icon: ShoppingBag },
    { to: '/negotiations', label: t.nav.negotiations, icon: Gavel, badge: activeOfferCount },
    { to: '/logistics', label: t.nav.logistics, icon: Truck },
    { to: '/fpo', label: t.nav.fpo, icon: Users },
    { to: '/intelligence', label: t.nav.intelligence, icon: BarChart3 },
  ];

  const mobileTabs = [
    { to: '/dashboard', label: 'Desk', icon: LayoutDashboard },
    { to: '/net-realisation', label: 'Net ₹', icon: Calculator },
    { to: '/lots/new', label: 'Sell', icon: PlusCircle },
    { to: '/buyer', label: 'Market', icon: ShoppingBag },
    { to: '/logistics', label: 'Track', icon: Truck },
  ];

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'buyer' && location.pathname === '/dashboard') {
      navigate('/buyer');
    } else if (nextRole === 'fpo' && location.pathname === '/dashboard') {
      navigate('/fpo');
    } else if (nextRole === 'farmer' && (location.pathname === '/buyer' || location.pathname === '/fpo')) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-paper bg-grain text-ink flex flex-col">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 border-b-3 border-ink bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-2">
            {/* Brand Logo */}
            <NavLink
              to="/"
              className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2.5 border-ink bg-marigold shadow-brutal-sm">
                <Sprout className="h-5 w-5 text-ink" aria-hidden="true" />
              </div>
              <div className="leading-none">
                <span className="font-display text-lg font-extrabold tracking-tight block">
                  {t.brand}
                </span>
                <span className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-ink/70">
                  {t.tagline}
                </span>
              </div>
            </NavLink>

            {/* Role Switcher + Language Toggle */}
            <div className="flex items-center gap-2">
              {/* Role Switcher */}
              <div
                className="hidden sm:flex items-center rounded-xl border-2 border-ink bg-muted p-0.5 shadow-brutal-sm"
                role="group"
                aria-label="Demo role switcher"
              >
                {(['farmer', 'fpo', 'buyer'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
                      role === r
                        ? 'bg-ink text-marigold'
                        : 'text-ink/80 hover:bg-card'
                    }`}
                  >
                    {t.roles[r]}
                  </button>
                ))}
              </div>

              {/* Language Switcher */}
              <div
                className="flex items-center rounded-xl border-2 border-ink bg-card p-0.5 shadow-brutal-sm"
                role="group"
                aria-label="Language switcher"
              >
                <Globe2 className="ml-1.5 mr-1 h-3.5 w-3.5 text-ink/70 hidden sm:block" aria-hidden="true" />
                {(['en', 'hi', 'kn'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    aria-label={`Switch language to ${LANGUAGE_LABELS[lang].native}`}
                    className={`rounded-lg px-2 py-1 text-xs font-extrabold ${
                      language === lang
                        ? 'bg-marigold text-ink border border-ink'
                        : 'text-ink/75 hover:bg-muted'
                    }`}
                  >
                    {LANGUAGE_LABELS[lang].short}
                  </button>
                ))}
              </div>

              {/* Mobile All-Screens Drawer Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-marigold shadow-brutal-sm"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Desktop Navigation Strip */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all ${
                      isActive
                        ? 'border-ink bg-marigold text-ink shadow-[2px_2px_0_#14110F]'
                        : 'border-transparent text-ink/80 hover:border-ink hover:bg-card'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-0.5 rounded-full border border-ink bg-chili px-1.5 py-0 text-[10px] font-mono font-bold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t-2 border-ink bg-card px-4 py-4 space-y-4">
            {/* Mobile Role Switcher */}
            <div>
              <p className="text-[11px] font-bold uppercase text-ink/70 mb-1.5">Active Demo Role</p>
              <div className="grid grid-cols-3 gap-2">
                {(['farmer', 'fpo', 'buyer'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      handleRoleChange(r);
                      setMobileMenuOpen(false);
                    }}
                    className={`rounded-xl border-2 border-ink py-2 text-xs font-extrabold ${
                      role === r ? 'bg-ink text-marigold' : 'bg-paper text-ink'
                    }`}
                  >
                    {t.roles[r]}
                  </button>
                ))}
              </div>
            </div>

            {/* All 10 Pages Grid */}
            <nav aria-label="Mobile full navigation" className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2.5 text-xs font-extrabold ${
                        isActive ? 'bg-marigold text-ink shadow-brutal-sm' : 'bg-paper text-ink'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      {/* Desktop Footer */}
      <footer className="hidden lg:block border-t-3 border-ink bg-ink text-paper py-6">
        <div className="mx-auto max-w-7xl px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-marigold px-2 py-1 font-display font-extrabold text-ink">
              SAKTI SAHAYAK
            </span>
            <span className="font-medium text-paper/80">
              Smart India Hackathon • OOM Lab Agri-Marketplace Prototype (Mocked Mandi Data)
            </span>
          </div>
          <div className="flex items-center gap-4 font-mono text-paper/75">
            <span>Role: {t.roles[role]}</span>
            <span>•</span>
            <span>States: Created → Listed → Negotiation → Sold</span>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav
        aria-label="Mobile quick tabs"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t-3 border-ink bg-card px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-extrabold transition-colors ${
                    isActive
                      ? 'bg-marigold text-ink border-2 border-ink'
                      : 'text-ink/75 hover:bg-muted'
                  }`
                }
              >
                <Icon className="h-4 w-4 mb-0.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <ToastContainer />
    </div>
  );
};
