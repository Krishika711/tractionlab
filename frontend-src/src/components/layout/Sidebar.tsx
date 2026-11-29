import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Boxes,
  Sparkles,
  Globe2,
  PieChart,
  DollarSign,
  Users2,
  Store,
  Settings,
  ChevronDown,
  Plus,
  PanelLeftClose,
  PanelLeft,
  Cpu,
  ArrowRightLeft,
  CheckCircle2,
  ShieldCheck,
  Briefcase,
  FileCheck,
  TrendingUp,
  Scale,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeApp, allApps, setActiveAppId, userRole, setUserRole, isDemoMode } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [appDropdownOpen, setAppDropdownOpen] = useState(false);
  const navigate = useNavigate();

  // Differentiated Builder vs Buyer Navigations
  const builderNavItems = [
    { name: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { name: 'My Applications', to: '/apps', icon: Boxes },
    { name: 'Marketing Studio', to: '/studio', icon: Sparkles },
    { name: 'Validator Tester', to: '/validator', icon: ShieldCheck, badge: 'NEW' },
    { name: 'Market Intelligence', to: '/market-intelligence', icon: Globe2 },
    { name: 'Demand Score', to: '/demand-score', icon: PieChart },
    { name: 'Revenue & Valuation', to: '/revenue-valuation', icon: DollarSign },
    { name: 'Buyer Matches', to: '/matches', icon: Users2 },
    { name: 'Marketplace', to: '/marketplace', icon: Store },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  const buyerNavItems = [
    { name: 'Acquirer Deal Flow', to: '/dashboard', icon: Briefcase, badge: 'LIVE' },
    { name: 'Portfolio Watchlist', to: '/apps', icon: Boxes },
    { name: 'Due Diligence Vault', to: '/validator', icon: FileCheck },
    { name: 'Market Penetration', to: '/market-intelligence', icon: Globe2 },
    { name: 'Defensible Audit', to: '/demand-score', icon: PieChart },
    { name: 'Valuation & Multiples', to: '/revenue-valuation', icon: TrendingUp },
    { name: 'Founder Deal Room', to: '/matches', icon: Scale },
    { name: 'Pre-Revenue Deals', to: '/marketplace', icon: Store },
    { name: 'Buyer Mandate', to: '/settings', icon: Settings },
  ];

  const currentNavItems = userRole === 'buyer' ? buyerNavItems : builderNavItems;

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-40 bg-white border-r border-[#E8DFC8] flex flex-col transition-all duration-300 shadow-sm ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#E8DFC8]">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden group">
          <div className="w-8 h-8 rounded-lg bg-[#FAF5ED] border border-[#E8DFC8] group-hover:border-[#C59341] flex items-center justify-center shrink-0 transition-colors shadow-sm">
            <Cpu className="w-4 h-4 text-[#C59341]" />
          </div>
          {!collapsed && (
            <span className="font-display font-bold text-base tracking-tight text-[#1C1A18]">
              Traction<span className="text-[#C59341]">Lab</span>
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 text-[#7D756C] hover:text-[#1C1A18] rounded-lg hover:bg-[#FAF7F2] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* App Selector Dropdown */}
      <div className="p-3 border-b border-[#E8DFC8] relative">
        {!collapsed ? (
          <div>
            <button
              onClick={() => setAppDropdownOpen(!appDropdownOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] hover:border-[#C59341] transition-colors text-left"
            >
              <div className="truncate pr-2">
                <div className="text-[10px] font-mono text-[#7D756C] uppercase tracking-wider">Active Workspace</div>
                <div className="text-sm font-semibold text-[#1C1A18] truncate">{activeApp?.name || 'Select App'}</div>
              </div>
              <ChevronDown className="w-4 h-4 text-[#7D756C] shrink-0" />
            </button>

            {appDropdownOpen && (
              <div className="absolute left-3 right-3 top-16 mt-1.5 rounded-xl bg-white border border-[#E8DFC8] shadow-gallery-card z-50 py-1.5 backdrop-blur-xl">
                <div className="px-3 py-1 text-[11px] font-mono text-[#7D756C]">Switch Application</div>
                {allApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => {
                      setActiveAppId(app.id);
                      setAppDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-[#FAF7F2] transition-colors ${
                      app.id === activeApp.id
                        ? 'text-[#8F6522] font-semibold bg-[#FAF5ED]'
                        : 'text-[#7D756C] hover:text-[#1C1A18]'
                    }`}
                  >
                    <span className="truncate">{app.name}</span>
                    {app.id === activeApp.id && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#C59341]" />}
                  </button>
                ))}
                <div className="border-t border-[#E8DFC8] my-1" />
                <button
                  onClick={() => {
                    setAppDropdownOpen(false);
                    navigate('/onboarding');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-[#1C1A18] hover:bg-[#FAF7F2] flex items-center gap-2 transition-colors font-medium"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C59341]" />
                  <span>New Application</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={() => setAppDropdownOpen(!appDropdownOpen)}
              className="w-10 h-10 rounded-xl bg-[#FAF5ED] border border-[#E8DFC8] hover:border-[#C59341] flex items-center justify-center text-xs font-bold text-[#C59341] transition-colors shadow-sm"
              title={activeApp?.name}
            >
              {activeApp?.name?.substring(0, 2).toUpperCase() || 'TL'}
            </button>
          </div>
        )}
      </div>

      {/* Role Switcher Pill */}
      <div className="px-3 py-2.5">
        {!collapsed ? (
          <div className="flex items-center p-1 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] text-xs">
            <button
              onClick={() => setUserRole('builder')}
              className={`flex-1 py-1.5 rounded-lg text-center font-medium transition-all ${
                userRole === 'builder'
                  ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm font-semibold'
                  : 'text-[#7D756C] hover:text-[#1C1A18]'
              }`}
            >
              Builder
            </button>
            <button
              onClick={() => setUserRole('buyer')}
              className={`flex-1 py-1.5 rounded-lg text-center font-medium transition-all ${
                userRole === 'buyer'
                  ? 'bg-[#1C1A18] text-[#FAF7F2] shadow-sm font-semibold'
                  : 'text-[#7D756C] hover:text-[#1C1A18]'
              }`}
            >
              Buyer
            </button>
          </div>
        ) : (
          <button
            onClick={() => setUserRole(userRole === 'builder' ? 'buyer' : 'builder')}
            title={`Switch to ${userRole === 'builder' ? 'Buyer' : 'Builder'}`}
            className="w-full flex justify-center py-2 text-[#7D756C] hover:text-[#C59341] transition-colors"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {currentNavItems.map((item) => (
          <NavLink
            key={item.name + item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#FAF5ED] text-[#1C1A18] font-bold border border-[#C59341]/40 shadow-sm'
                  : 'text-[#5C554B] hover:text-[#1C1A18] hover:bg-[#FAF7F2] border border-transparent'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
            title={collapsed ? item.name : undefined}
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3">
                  {isActive && !collapsed && (
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#C59341]" />
                  )}
                  <item.icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-[#C59341]' : 'text-[#7D756C] group-hover:text-[#1C1A18]'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </div>
                {!collapsed && item.badge && (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] font-mono font-bold rounded ${
                      item.badge === 'NEW'
                        ? 'bg-[#526647] text-white'
                        : 'bg-[#C59341] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer / Demo Badge */}
      <div className="p-3 border-t border-[#E8DFC8]">
        {!collapsed ? (
          <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFC8] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isDemoMode ? 'bg-[#C59341]' : 'bg-[#2E7D52]'}`} />
              <span className="text-[#7D756C] font-mono">{isDemoMode ? 'Demo Adapter' : 'Production API'}</span>
            </div>
            <Link to="/settings" className="text-[11px] text-[#8F6522] hover:text-[#C59341] font-semibold">
              Config
            </Link>
          </div>
        ) : (
          <div className="flex justify-center">
            <span
              className={`w-2.5 h-2.5 rounded-full ${isDemoMode ? 'bg-[#C59341]' : 'bg-[#2E7D52]'}`}
              title={isDemoMode ? 'Demo Mode' : 'Production API'}
            />
          </div>
        )}
      </div>
    </aside>
  );
};
