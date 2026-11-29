import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppProduct, UserRole, DemandScoreResult } from '../types';
import { SEED_APPS, SEED_SCORES } from '../api/seedData';

interface AppContextType {
  activeApp: AppProduct;
  allApps: AppProduct[];
  userRole: UserRole;
  isDemoMode: boolean;
  activeScore: DemandScoreResult | null;
  setActiveAppId: (id: string) => void;
  setUserRole: (role: UserRole) => void;
  setIsDemoMode: (isDemo: boolean) => void;
  addNewApp: (app: AppProduct) => void;
  updateActiveApp: (updated: Partial<AppProduct>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allApps, setAllApps] = useState<AppProduct[]>(() => {
    const saved = localStorage.getItem('tractionlab_apps');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return SEED_APPS;
  });

  const [activeAppId, setActiveAppIdState] = useState<string>(() => {
    return localStorage.getItem('tractionlab_active_app_id') || SEED_APPS[0].id;
  });

  const [userRole, setUserRole] = useState<UserRole>('builder');
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);

  const activeApp = allApps.find((a) => a.id === activeAppId) || allApps[0] || SEED_APPS[0];
  const activeScore = SEED_SCORES[activeApp.id] || null;

  const setActiveAppId = (id: string) => {
    setActiveAppIdState(id);
    localStorage.setItem('tractionlab_active_app_id', id);
  };

  const addNewApp = (newApp: AppProduct) => {
    const updated = [newApp, ...allApps];
    setAllApps(updated);
    setActiveAppId(newApp.id);
    localStorage.setItem('tractionlab_apps', JSON.stringify(updated));
  };

  const updateActiveApp = (updated: Partial<AppProduct>) => {
    const updatedList = allApps.map((a) => (a.id === activeApp.id ? { ...a, ...updated } : a));
    setAllApps(updatedList);
    localStorage.setItem('tractionlab_apps', JSON.stringify(updatedList));
  };

  return (
    <AppContext.Provider
      value={{
        activeApp,
        allApps,
        userRole,
        isDemoMode,
        activeScore,
        setActiveAppId,
        setUserRole,
        setIsDemoMode,
        addNewApp,
        updateActiveApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
