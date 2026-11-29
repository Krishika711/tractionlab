import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppProduct, UserRole, DemandScoreResult } from '../types';
import { SEED_APPS, SEED_SCORES } from '../api/seedData';
import { api } from '../api/client';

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
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Sync with backend on mount
  useEffect(() => {
    api.listApps()
      .then((backendApps: AppProduct[]) => {
        if (backendApps && Array.isArray(backendApps) && backendApps.length > 0) {
          setAllApps(backendApps);
          if (!backendApps.some((a) => a.id === activeAppId)) {
            setActiveAppIdState(backendApps[0].id);
          }
        }
      })
      .catch((err: unknown) => {
        console.warn('[AppContext] Falling back to local apps', err);
      });
  }, []);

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

    // Also persist to backend
    api.createApp(newApp).catch((err: unknown) => {
      console.warn('[AppContext] Error syncing new app to backend', err);
    });
  };

  const updateActiveApp = (updated: Partial<AppProduct>) => {
    const updatedList = allApps.map((a) => (a.id === activeApp.id ? { ...a, ...updated } : a));
    setAllApps(updatedList);
    localStorage.setItem('tractionlab_apps', JSON.stringify(updatedList));

    // Also persist to backend
    api.updateApp(activeApp.id, updated).catch((err: unknown) => {
      console.warn('[AppContext] Error syncing app update to backend', err);
    });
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
