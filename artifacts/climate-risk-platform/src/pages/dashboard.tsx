import React, { useState } from 'react';
import { useGetDistrictStats, useGetCurrentWeather, useAssessRisk, getGetCurrentWeatherQueryKey } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Thermometer, Droplets, Wind, AlertTriangle, ShieldAlert, Navigation, Key, Search, Activity, Settings2, Flame, Waves, Tornado, Map as MapIcon, ActivitySquare } from 'lucide-react';
import { MapComponent } from '@/components/map';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

const PRESET_CITIES = [
  { name: 'Bhubaneswar, Odisha', lat: 20.2961, lon: 85.8245 },
  { name: 'Guwahati, Assam', lat: 26.1445, lon: 91.7362 },
  { name: 'Visakhapatnam, AP', lat: 17.6868, lon: 83.2185 },
  { name: 'Kochi, Kerala', lat: 9.9312, lon: 76.2673 },
  { name: 'Mumbai, Maharashtra', lat: 19.0760, lon: 72.8777 },
];

const RiskBadge = ({ level, lang }: { level: string | undefined; lang: Language }) => {
  if (!level) return null;
  const colors: Record<string, string> = {
    critical: 'bg-red-100 text-red-700 border-red-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-green-100 text-green-700 border-green-200',
  };
  const labels: Record<string, string> = {
    critical: t(lang, 'risk_critical'),
    high: t(lang, 'risk_high'),
    medium: t(lang, 'risk_medium'),
    low: t(lang, 'risk_low'),
  };
  return (
    <Badge className={`${colors[level.toLowerCase()] || 'bg-muted'} text-xs font-semibold px-2.5 py-0.5 rounded-full border shadow-none`}>
      {labels[level.toLowerCase()] || level}
    </Badge>
  );
};

export default function Dashboard() {
  const { lat, lon, apiKey, mode, language, setSettings } = useAppSettings();
  const lang = language as Language;
  const { data: stats, isLoading: statsLoading } = useGetDistrictStats();

  const [localLat, setLocalLat] = useState(lat.toString());
  const [localLon, setLocalLon] = useState(lon.toString());
  const [localKey, setLocalKey] = useState(apiKey);

  const { data: weather, refetch: refetchWeather, isFetching: weatherLoading } = useGetCurrentWeather(
    { lat, lon, apiKey },
    { query: { enabled: !!lat, queryKey: getGetCurrentWeatherQueryKey({ lat, lon, apiKey }) } }
  );

  const assessRisk = useAssessRisk();

  const handleUpdateLocation = () => {
    setSettings({ lat: parseFloat(localLat), lon: parseFloat(localLon), apiKey: localKey });
    setTimeout(() => refetchWeather(), 100);
  };

  const handleCitySelect = (val: string) => {
    const city = PRESET_CITIES.find(c => c.name === val);
    if (city) {
      setLocalLat(city.lat.toString());
      setLocalLon(city.lon.toString());
      setSettings({ lat: city.lat, lon: city.lon, locationName: city.name });
      setTimeout(() => refetchWeather(), 100);
    }
  };

  const handleCheckRisk = () => {
    if (weather) {
      assessRisk.mutate({
        data: {
          temperature: weather.temperature,
          humidity: weather.humidity,
          rainfall: weather.rainfall,
          windSpeed: weather.windSpeed,
          lat,
          lon,
          location: weather.location,
        }
      });
    }
  };

  const isFarmer = mode === 'farmer';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className={`size-10 rounded-xl flex items-center justify-center ${isFarmer ? 'bg-green-100' : 'bg-blue-100'}`}>
              <Activity className={`size-5 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`} />
            </div>
            {t(lang, isFarmer ? 'farmer_dashboard_title' : 'city_dashboard_title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t(lang, isFarmer ? 'farmer_dashboard_subtitle' : 'city_dashboard_subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`px-3 py-1.5 rounded-full border text-xs font-medium flex items-center gap-2 ${isFarmer ? 'border-green-200 bg-green-50 text-green-700' : 'border-blue-200 bg-blue-50 text-blue-700'}`}>
            <span className="size-2 rounded-full bg-current animate-pulse" />
            Live
          </div>
        </div>
      </div>

      {/* Mode + Location Controls */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3 pt-4 border-b border-border/60">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Settings2 className="size-4" />
            {t(lang, 'location')} &amp; Mode
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">{t(lang, 'selectCity')}</label>
            <Select onValueChange={handleCitySelect}>
              <SelectTrigger className="w-[200px] h-9 text-sm bg-background">
                <SelectValue placeholder={t(lang, 'selectCity')} />
              </SelectTrigger>
              <SelectContent>
                {PRESET_CITIES.map(c => (
                  <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground flex items-center gap-1"><Navigation className="size-3" /> {t(lang, 'latitude')}</label>
            <Input value={localLat} onChange={e => setLocalLat(e.target.value)} className="w-28 h-9 text-sm bg-background" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground flex items-center gap-1"><Navigation className="size-3" /> {t(lang, 'longitude')}</label>
            <Input value={localLon} onChange={e => setLocalLon(e.target.value)} className="w-28 h-9 text-sm bg-background" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground flex items-center gap-1"><Key className="size-3" /> {t(lang, 'apiKeyLabel')}</label>
            <Input type="password" value={localKey} onChange={e => setLocalKey(e.target.value)} className="w-36 h-9 text-sm bg-background" placeholder="OpenWeather" />
          </div>
          <Button size="sm" onClick={handleUpdateLocation} className="h-9 gap-2 bg-primary hover:bg-primary/90" disabled={weatherLoading}>
            <Search className="size-4" />
            {weatherLoading ? t(lang, 'fetching') : t(lang, 'getWeather')}
          </Button>
          <Button size="sm" variant="outline" onClick={handleCheckRisk} disabled={!weather || assessRisk.isPending} className="h-9 gap-2 border-primary/30 text-primary hover:bg-primary/10">
            <ShieldAlert className="size-4" />
            {assessRisk.isPending ? t(lang, 'analyzing') : t(lang, 'checkRisk')}
          </Button>

          {/* Mode toggle */}
          <div className="ml-auto flex bg-muted p-1 rounded-lg border border-border gap-1">
            <Button
              size="sm"
              variant={mode === 'farmer' ? 'default' : 'ghost'}
              className={`h-7 text-xs px-3 rounded-md gap-1 ${mode === 'farmer' ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setSettings({ mode: 'farmer' })}
            >
              🌾 {lang === 'en' ? 'Farmer' : lang === 'hi' ? 'किसान' : 'రైతు'}
            </Button>
            <Button
              size="sm"
              variant={mode === 'city' ? 'default' : 'ghost'}
              className={`h-7 text-xs px-3 rounded-md gap-1 ${mode === 'city' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setSettings({ mode: 'city' })}
            >
              🏙️ {lang === 'en' ? 'City' : lang === 'hi' ? 'शहर' : 'నగరం'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Weather & Risk Results */}
      {(weather || assessRisk.data) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {weather && (
            <Card className="lg:col-span-1 border-border shadow-sm">
              <CardHeader className="pb-3 border-b border-border/60">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t(lang, isFarmer ? 'farmer_liveData' : 'city_liveData')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-foreground">{weather.location}</h3>
                  <p className="text-muted-foreground text-sm capitalize">{weather.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    { icon: Thermometer, label: t(lang, 'temperature'), value: `${weather.temperature}°C`, color: 'text-orange-500' },
                    { icon: Droplets, label: t(lang, 'rainfall'), value: `${weather.rainfall}mm`, color: 'text-blue-500' },
                    { icon: Wind, label: t(lang, 'windSpeed'), value: `${weather.windSpeed}m/s`, color: 'text-indigo-500' },
                    { icon: Droplets, label: t(lang, 'humidity'), value: `${weather.humidity}%`, color: 'text-teal-500' },
                  ].map(({ icon: Icon, label, value, color }) => (
                    <div key={label} className="bg-muted/40 p-3 rounded-xl border border-border">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className={`size-3.5 ${color}`} />
                        <span className="text-[11px] text-muted-foreground">{label}</span>
                      </div>
                      <div className="text-xl font-bold text-foreground">{value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          {assessRisk.data && (
            <Card className={`lg:col-span-2 border shadow-sm ${assessRisk.data.overallRisk === 'critical' ? 'border-red-200 bg-red-50/50' : assessRisk.data.overallRisk === 'high' ? 'border-orange-200 bg-orange-50/50' : 'border-green-200 bg-green-50/30'}`}>
              <CardHeader className="pb-3 border-b border-border/60">
                <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">
                  <span>{t(lang, 'riskAssessment')}</span>
                  <span className="text-xs font-normal">{t(lang, 'mlConfidence')}: {(assessRisk.data.mlConfidence * 100).toFixed(1)}%</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="text-center md:text-left flex-shrink-0">
                    <p className="text-xs text-muted-foreground mb-2">{t(lang, 'overallScore')}</p>
                    <div className={`text-5xl font-bold mb-2 ${assessRisk.data.overallRisk === 'critical' ? 'text-red-600' : assessRisk.data.overallRisk === 'high' ? 'text-orange-500' : 'text-green-600'}`}>
                      {assessRisk.data.riskScore}
                    </div>
                    <RiskBadge level={assessRisk.data.overallRisk} lang={lang} />
                  </div>
                  <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { icon: Flame, label: t(lang, 'heatwave'), level: assessRisk.data.heatwaveRisk, color: 'text-orange-500' },
                      { icon: Waves, label: t(lang, 'flood'), level: assessRisk.data.floodRisk, color: 'text-blue-500' },
                      { icon: Tornado, label: t(lang, 'cyclone'), level: assessRisk.data.cycloneRisk, color: 'text-indigo-500' },
                      { icon: ActivitySquare, label: t(lang, 'earthquake'), level: assessRisk.data.earthquakeRisk, color: 'text-orange-600' },
                    ].map(({ icon: Icon, label, level, color }) => (
                      <div key={label} className="bg-white border border-border p-3 rounded-xl text-center shadow-sm">
                        <Icon className={`size-4 mx-auto mb-1.5 ${color}`} />
                        <div className="text-xs text-muted-foreground mb-1.5">{label}</div>
                        <RiskBadge level={level} lang={lang} />
                      </div>
                    ))}
                  </div>
                </div>
                {assessRisk.data.factors && assessRisk.data.factors.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-border/60">
                    <p className="text-xs font-medium text-muted-foreground mb-2">{t(lang, 'contributingFactors')}</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                      {assessRisk.data.factors.map((factor, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span> {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t(lang, 'monitoredDistricts')} value={statsLoading ? null : stats?.totalDistricts} icon={MapIcon} trend="+5" trendLabel={t(lang, 'thisWeek')} trendColor="text-green-600" />
        <StatCard title={t(lang, 'criticalRiskAreas')} value={statsLoading ? null : stats?.highRiskCount} icon={AlertTriangle} valueColor="text-red-600" trend="Active" trendLabel={t(lang, 'warningsActive')} trendColor="text-red-500" />
        <StatCard title={t(lang, 'avgTemperature')} value={statsLoading ? null : `${stats?.avgTemperature.toFixed(1)}°C`} icon={Thermometer} trend="+1.2°C" trendLabel={t(lang, 'vsAvg')} trendColor="text-orange-500" />
        <StatCard title={t(lang, 'avgRainfall')} value={statsLoading ? null : `${stats?.avgRainfall.toFixed(1)}mm`} icon={Droplets} trend="-15%" trendLabel={t(lang, 'vsAvg')} trendColor="text-blue-500" />
      </div>

      {/* Map + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        <Card className="col-span-1 lg:col-span-2 border-border shadow-sm flex flex-col">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MapIcon className="size-4 text-primary" />
              {t(lang, 'districtMap')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 relative min-h-[300px]">
            <MapComponent centerLat={lat} centerLon={lon} zoom={5} className="h-full w-full rounded-none rounded-b-xl border-0" />
          </CardContent>
        </Card>

        <Card className="col-span-1 border-border shadow-sm flex flex-col">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="size-4 text-red-500" />
              {t(lang, 'criticalAlerts')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto">
            {statsLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </div>
            ) : stats?.criticalAlerts && stats.criticalAlerts.length > 0 ? (
              <div className="divide-y divide-border/60">
                {stats.criticalAlerts.map((alert, i) => (
                  <div key={i} className="p-4 hover:bg-muted/30 transition-colors border-l-2 border-l-transparent hover:border-l-red-400">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        <AlertTriangle className="size-4 text-red-500" />
                      </div>
                      <div>
                        <p className="text-sm text-foreground leading-snug">{alert}</p>
                        <p className="text-xs text-red-500 font-medium mt-1.5">
                          ⚠️ {t(lang, 'actionRequired')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground text-sm">
                ✅ {t(lang, 'noAlerts')}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, valueColor = 'text-foreground', trend, trendLabel, trendColor = 'text-muted-foreground' }: any) {
  return (
    <Card className="border-border shadow-sm">
      <CardContent className="p-5">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{title}</p>
            <div className="flex items-baseline gap-2">
              {value === null ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <span className={`text-2xl font-bold ${valueColor}`}>{value}</span>
              )}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-muted/50 text-muted-foreground">
            {Icon && <Icon className="size-5" />}
          </div>
        </div>
        {trend && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className={trendColor}>{trend}</span>
            <span className="text-muted-foreground">{trendLabel}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
