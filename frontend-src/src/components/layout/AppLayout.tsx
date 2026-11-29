import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useApp } from '../../context/AppContext';
import { Menu, X, AlertTriangle, ExternalLink, Cpu, Plus } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { activeApp, isDemoMode, userRole } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1A18] flex relative selection:bg-[#C59341]/25 selection:text-[#1C1A18]">
      {/* Subtle Warm Amber Ambient Top Glow */}
      <div
        className="pointer-events-none fixed top-0 left-1/3 w-[680px] h-[340px] rounded-full opacity-35 blur-[140px] -z-0"
        style={{ background: 'radial-gradient(circle, rgba(212,163,89,0.18) 0%, transparent 70%)' }}
      />

      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-72 bg-[#FAF7F2] border-r border-[#E8DFC8] h-full shadow-2xl flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-[#E8DFC8]">
              <span className="font-display font-bold text-[#1C1A18] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#C59341]" />
                TractionLab
              </span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-[#7D756C] hover:text-[#1C1A18]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <Sidebar />
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 relative z-10">
        {/* Transparent Top Banner for Demo Mode / Provenance */}
        {isDemoMode && (
          <div className="bg-[#FAF5ED] border-b border-[#E8DFC8] px-4 py-2 flex items-center justify-between text-xs text-[#7D756C] font-mono">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-[#C59341] shrink-0" />
              <span>
                <strong className="text-[#8F6522]">DEMO MODE:</strong> Real API adapters isolated. Demonstration seed data active for{' '}
                <span className="text-[#1C1A18] font-semibold">{activeApp?.name}</span>.
              </span>
            </div>
            <Link to="/settings" className="text-[#8F6522] hover:text-[#C59341] hover:underline hidden sm:inline-flex items-center gap-1">
              <span>View API Contract</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Top App Header */}
        <header className="h-16 border-b border-[#E8DFC8] px-4 md:px-8 flex items-center justify-between bg-white/85 backdrop-blur-md sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-[#7D756C] hover:text-[#1C1A18] rounded-lg hover:bg-[#FAF5ED] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-mono text-[#7D756C]">
              <span className="capitalize font-semibold text-[#8F6522] px-2 py-0.5 rounded-full bg-[#FAF5ED] border border-[#C59341]/30">
                {userRole}
              </span>
              <span className="text-[#E8DFC8]">/</span>
              <span className="text-[#1C1A18] font-semibold truncate max-w-[200px]">{activeApp?.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/l/${activeApp?.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full btn-gallery-secondary text-xs font-medium shadow-gallery-sm"
            >
              <span>Public Landing Test</span>
              <ExternalLink className="w-3 h-3 text-[#C59341]" />
            </Link>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full btn-gold text-xs font-semibold shadow-gallery-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New App</span>
            </Link>
          </div>
        </header>

        {/* Dynamic Page Outlet */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
