import React from 'react';
import { MapComponent } from '@/components/map';
import { Map as MapIcon, Layers } from 'lucide-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

export default function MapPage() {
  const { mode, language } = useAppSettings();
  const lang = language as Language;
  const isFarmer = mode === 'farmer';

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border bg-white flex justify-between items-center z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className={`size-9 rounded-lg flex items-center justify-center ${isFarmer ? 'bg-green-100' : 'bg-blue-100'}`}>
            <MapIcon className={`size-4 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`} />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">
              {t(lang, isFarmer ? 'farmer_map_title' : 'city_map_title')}
            </h1>
            <p className="text-xs text-muted-foreground">
              {t(lang, isFarmer ? 'farmer_map_subtitle' : 'city_map_subtitle')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${isFarmer ? 'border-green-200 bg-green-50 text-green-700' : 'border-blue-200 bg-blue-50 text-blue-700'}`}>
            <Layers className="size-3.5" />
            <span>{t(lang, isFarmer ? 'farmer_mapLayers' : 'city_mapLayers')}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 relative z-0">
        <MapComponent centerLat={20.5937} centerLon={78.9629} zoom={5} className="h-full w-full rounded-none border-0" />
      </div>
    </div>
  );
}
