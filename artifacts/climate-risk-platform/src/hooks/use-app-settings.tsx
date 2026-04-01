import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AdvisoryRequestMode } from '@workspace/api-client-react';

export interface AppSettings {
  lat: number;
  lon: number;
  locationName: string;
  mode: AdvisoryRequestMode;
  apiKey: string;
}

interface AppSettingsContextType extends AppSettings {
  setSettings: (settings: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  lat: 20.2961,
  lon: 85.8245,
  locationName: 'Bhubaneswar, Odisha',
  mode: 'farmer',
  apiKey: '',
};

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettingsState] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('geoai_settings');
    const savedApiKey = localStorage.getItem('openweather_api_key') || '';
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultSettings, ...parsed, apiKey: savedApiKey || parsed.apiKey };
    }
    return { ...defaultSettings, apiKey: savedApiKey };
  });

  useEffect(() => {
    localStorage.setItem('geoai_settings', JSON.stringify(settings));
    if (settings.apiKey) {
      localStorage.setItem('openweather_api_key', settings.apiKey);
    }
    // Force dark mode
    document.documentElement.classList.add('dark');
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
