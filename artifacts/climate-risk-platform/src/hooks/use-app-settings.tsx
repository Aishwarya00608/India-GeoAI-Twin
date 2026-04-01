import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AdvisoryRequestMode } from '@workspace/api-client-react';
import type { Language } from '@/lib/translations';

export interface AppSettings {
  lat: number;
  lon: number;
  locationName: string;
  mode: AdvisoryRequestMode;
  apiKey: string;
  language: Language;
}

interface AppSettingsContextType extends AppSettings {
  setSettings: (settings: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  lat: 20.2961,
  lon: 85.8245,
  locationName: 'Bhubaneswar, Odisha',
  mode: 'farmer',
  apiKey: '15afbf6b9dd18a59256491a7bbc52014',
  language: 'en',
};

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettingsState] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('geoai_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultSettings, ...parsed };
    }
    return defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('geoai_settings', JSON.stringify(settings));
    document.documentElement.classList.remove('dark');
  }, [settings]);

  const setSettings = (newSettings: Partial<AppSettings>) => {
    setSettingsState((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <AppSettingsContext.Provider value={{ ...settings, setSettings }}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (context === undefined) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return context;
}
