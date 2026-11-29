import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';
import { DemoBanner } from './components/DemoBanner';

// Pages
import { HomePage } from './pages/Home/HomePage';
import { OnboardingPage } from './pages/Onboarding/OnboardingPage';
import { BuilderDashboardPage } from './pages/Dashboard/BuilderDashboardPage';
import { MarketingStudioPage } from './pages/Studio/MarketingStudioPage';
import { MarketIntelPage } from './pages/MarketIntel/MarketIntelPage';
import { DemandScorePage } from './pages/DemandScore/DemandScorePage';
import { RevenueValuationPage } from './pages/RevenueValuation/RevenueValuationPage';
import { MarketplacePage } from './pages/Marketplace/MarketplacePage';
import { PublicLandingPage } from './pages/PublicLanding/PublicLandingPage';
import { PublicListingPage } from './pages/PublicListing/PublicListingPage';
import { MyAppsPage } from './pages/MyApps/MyAppsPage';
import { ValidatorTesterPage } from './pages/Validator/ValidatorTesterPage';
import { MatchesPage } from './pages/Matches/MatchesPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { AuthPage } from './pages/Auth/AuthPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <DemoBanner />
        <Routes>
          {/* Public Top-Level Experiences */}
          <Route path="/" element={<HomePage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Public Landing & Listing Testing Pages */}
          <Route path="/l/:appId" element={<PublicLandingPage />} />
          <Route path="/apps/:appId/listing" element={<PublicListingPage />} />

          {/* Authenticated Workspace Shell */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<BuilderDashboardPage />} />
            <Route path="/apps" element={<MyAppsPage />} />
            <Route path="/validator" element={<ValidatorTesterPage />} />
            <Route path="/studio" element={<MarketingStudioPage />} />
            <Route path="/market-intelligence" element={<MarketIntelPage />} />
            <Route path="/demand-score" element={<DemandScorePage />} />
            <Route path="/revenue-valuation" element={<RevenueValuationPage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
