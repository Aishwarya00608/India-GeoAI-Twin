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

const PRESET_CITIES = [
  { name: 'Bhubaneswar, Odisha', lat: 20.2961, lon: 85.8245 },
  { name: 'Guwahati, Assam', lat: 26.1445, lon: 91.7362 },
  { name: 'Visakhapatnam, AP', lat: 17.6868, lon: 83.2185 },
  { name: 'Kochi, Kerala', lat: 9.9312, lon: 76.2673 },
  { name: 'Mumbai, Maharashtra', lat: 19.0760, lon: 72.8777 },
];

const RiskBadge = ({ level }: { level: string | undefined }) => {
  if (!level) return null;
  const colors: Record<string, string> = {
    critical: 'bg-destructive text-destructive-foreground',
    high: 'bg-warning text-warning-foreground',
    medium: 'bg-yellow-500 text-black',
    low: 'bg-success text-success-foreground'
  };
  return (
    <Badge className={`${colors[level.toLowerCase()] || 'bg-primary'} font-mono uppercase text-[10px] tracking-wider px-2 py-0.5 rounded-sm shadow-none`}>
      {level}
    </Badge>
  );
};

export default function Dashboard() {
  const { lat, lon, apiKey, mode, setSettings } = useAppSettings();
  const { data: stats, isLoading: statsLoading } = useGetDistrictStats();

  const [localLat, setLocalLat] = useState(lat.toString());
  const [localLon, setLocalLon] = useState(lon.toString());
  const [localKey, setLocalKey] = useState(apiKey);

  const { data: weather, refetch: refetchWeather, isFetching: weatherLoading } = useGetCurrentWeather(
    { lat, lon, apiKey },
    { query: { enabled: !!lat, queryKey: getGetCurrentWeatherQueryKey({lat, lon, apiKey}) } }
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
          location: weather.location
        }
      });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Activity className="text-primary size-8" />
            Mission Control
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-1 uppercase tracking-wider">
            GeoAI Climate Risk Dashboard • Real-time Monitoring
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-md bg-secondary/50 border border-border text-xs font-mono text-muted-foreground flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            LIVE SAT FEED
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <Card className="border-border bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4 border-b border-border/50 py-3">
          <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground flex items-center gap-2">
            <Settings2 className="size-4" />
            GLOBAL PARAMETERS
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase">Preset Location</label>
            <Select onValueChange={handleCitySelect}>
              <SelectTrigger className="w-[200px] h-9 font-mono text-xs bg-background/50 border-border">
                <SelectValue placeholder="Select City" />
              </SelectTrigger>
              <SelectContent>
                {PRESET_CITIES.map(c => (
                  <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase flex items-center gap-1"><Navigation className="size-3"/> LAT</label>
            <Input value={localLat} onChange={e => setLocalLat(e.target.value)} className="w-24 h-9 font-mono text-xs bg-background/50 border-border" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase flex items-center gap-1"><Navigation className="size-3"/> LON</label>
            <Input value={localLon} onChange={e => setLocalLon(e.target.value)} className="w-24 h-9 font-mono text-xs bg-background/50 border-border" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase flex items-center gap-1"><Key className="size-3"/> API KEY (OPTIONAL)</label>
            <Input type="password" value={localKey} onChange={e => setLocalKey(e.target.value)} className="w-32 h-9 font-mono text-xs bg-background/50 border-border" placeholder="OpenWeather" />
          </div>
          <Button size="sm" onClick={handleUpdateLocation} className="h-9 gap-2 font-mono text-xs" disabled={weatherLoading}>
            <Search className="size-3" /> {weatherLoading ? 'FETCHING...' : 'GET WEATHER'}
          </Button>
          <Button size="sm" variant="secondary" onClick={handleCheckRisk} disabled={!weather || assessRisk.isPending} className="h-9 gap-2 font-mono text-xs border-primary/20 bg-primary/10 text-primary hover:bg-primary/20">
            <ShieldAlert className="size-3" /> {assessRisk.isPending ? 'ANALYZING...' : 'CHECK RISK'}
          </Button>

          <div className="ml-auto flex bg-background/50 p-1 rounded-md border border-border">
            <Button 
              size="sm" 
              variant={mode === 'farmer' ? 'default' : 'ghost'} 
              className="h-7 text-xs font-mono px-4"
              onClick={() => setSettings({ mode: 'farmer' })}
            >
              FARMER
            </Button>
            <Button 
              size="sm" 
              variant={mode === 'city' ? 'default' : 'ghost'} 
              className="h-7 text-xs font-mono px-4"
              onClick={() => setSettings({ mode: 'city' })}
            >
              CITY
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Weather & Risk Results Preview */}
      {(weather || assessRisk.data) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {weather && (
            <Card className="border-border bg-card/30 backdrop-blur-sm lg:col-span-1">
              <CardHeader className="pb-2 border-b border-border/50">
                 <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground">LOCAL SENSORS</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-bold">{weather.location}</h3>
                  <p className="text-muted-foreground capitalize">{weather.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 font-mono text-sm">
                  <div className="bg-background/50 p-3 rounded-lg border border-border">
                    <span className="text-muted-foreground text-[10px] block mb-1">TEMP</span>
                    <div className="text-2xl">{weather.temperature}°C</div>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg border border-border">
                    <span className="text-muted-foreground text-[10px] block mb-1">RAIN</span>
                    <div className="text-2xl">{weather.rainfall}mm</div>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg border border-border">
                    <span className="text-muted-foreground text-[10px] block mb-1">WIND</span>
                    <div className="text-xl">{weather.windSpeed}m/s</div>
                  </div>
                  <div className="bg-background/50 p-3 rounded-lg border border-border">
                    <span className="text-muted-foreground text-[10px] block mb-1">HUMIDITY</span>
                    <div className="text-xl">{weather.humidity}%</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          {assessRisk.data && (
            <Card className={`lg:col-span-2 border ${assessRisk.data.overallRisk === 'critical' ? 'border-destructive bg-destructive/5' : 'border-warning bg-warning/5'} backdrop-blur-sm`}>
              <CardHeader className={`pb-2 border-b ${assessRisk.data.overallRisk === 'critical' ? 'border-destructive/20' : 'border-warning/20'}`}>
                 <CardTitle className={`text-sm font-mono tracking-wider ${assessRisk.data.overallRisk === 'critical' ? 'text-destructive' : 'text-warning'} flex justify-between`}>
                    <span>RISK ASSESSMENT</span>
                    <span className="opacity-70">ML CONFIDENCE: {(assessRisk.data.mlConfidence * 100).toFixed(1)}%</span>
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="text-center md:text-left flex-shrink-0">
                    <p className="text-[10px] font-mono uppercase mb-2 opacity-70">Overall Score</p>
                    <div className={`text-6xl font-bold font-mono ${assessRisk.data.overallRisk === 'critical' ? 'text-destructive' : 'text-warning'} mb-2`}>
                      {assessRisk.data.riskScore}
                    </div>
                    <RiskBadge level={assessRisk.data.overallRisk} />
                  </div>
                  
                  <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-background/80 border border-border p-3 rounded-lg text-center">
                       <Flame className="size-4 mx-auto mb-2 text-warning" />
                       <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1">Heatwave</div>
                       <RiskBadge level={assessRisk.data.heatwaveRisk} />
                    </div>
                    <div className="bg-background/80 border border-border p-3 rounded-lg text-center">
                       <Waves className="size-4 mx-auto mb-2 text-primary" />
                       <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1">Flood</div>
                       <RiskBadge level={assessRisk.data.floodRisk} />
                    </div>
                    <div className="bg-background/80 border border-border p-3 rounded-lg text-center">
                       <Tornado className="size-4 mx-auto mb-2 text-muted-foreground" />
                       <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1">Cyclone</div>
                       <RiskBadge level={assessRisk.data.cycloneRisk} />
                    </div>
                    <div className="bg-background/80 border border-border p-3 rounded-lg text-center">
                       <ActivitySquare className="size-4 mx-auto mb-2 text-orange-500" />
                       <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1">Earthquake</div>
                       <RiskBadge level={assessRisk.data.earthquakeRisk} />
                    </div>
                  </div>
                </div>

                {assessRisk.data.factors && assessRisk.data.factors.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-border/50">
                    <p className="text-[10px] font-mono uppercase text-muted-foreground mb-2">Contributing Factors</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {assessRisk.data.factors.map((factor, i) => (
                        <li key={i} className="text-xs flex items-start gap-2">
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

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Monitored Districts" 
          value={statsLoading ? null : stats?.totalDistricts} 
          icon={MapIcon}
          trend="+5"
          trendLabel="this week"
        />
        <StatCard 
          title="Critical Risk Areas" 
          value={statsLoading ? null : stats?.highRiskCount} 
          icon={AlertTriangle}
          valueColor="text-destructive"
          trend="Severe"
          trendLabel="warnings active"
        />
        <StatCard 
          title="Avg Temperature" 
          value={statsLoading ? null : `${stats?.avgTemperature.toFixed(1)}°C`} 
          icon={Thermometer}
          trend="+1.2°C"
          trendLabel="vs avg"
        />
        <StatCard 
          title="Avg Rainfall" 
          value={statsLoading ? null : `${stats?.avgRainfall.toFixed(1)}mm`} 
          icon={Droplets}
          trend="-15%"
          trendLabel="vs avg"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        {/* Main Map Area */}
        <Card className="col-span-1 lg:col-span-2 border-border bg-card/50 backdrop-blur-sm flex flex-col">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground flex items-center gap-2">
              <ShieldAlert className="size-4 text-primary" />
              SATELLITE TELEMETRY OVERVIEW
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 relative min-h-[300px]">
            <MapComponent centerLat={lat} centerLon={lon} zoom={5} className="h-full w-full rounded-none rounded-b-lg border-0" />
          </CardContent>
        </Card>

        {/* Right Sidebar - Alerts */}
        <Card className="col-span-1 border-border bg-card/50 backdrop-blur-sm flex flex-col">
          <CardHeader className="pb-4 border-b border-border/50">
            <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground flex items-center gap-2">
              <Wind className="size-4 text-destructive" />
              CRITICAL ALERTS
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto">
            {statsLoading ? (
              <div className="p-4 space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : stats?.criticalAlerts && stats.criticalAlerts.length > 0 ? (
              <div className="divide-y divide-border/50">
                {stats.criticalAlerts.map((alert, i) => (
                  <div key={i} className="p-4 hover:bg-white/5 transition-colors border-l-2 border-l-transparent hover:border-l-destructive">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-destructive">
                        <AlertTriangle className="size-4" />
                      </div>
                      <div>
                        <p className="text-sm text-foreground/90 leading-snug">{alert}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-2 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                          ACTION REQUIRED
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground font-mono text-sm">
                No critical alerts at this time.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  valueColor = "text-foreground",
  trend,
  trendLabel
}: any) {
  return (
    <Card className="border-border bg-card/50 backdrop-blur-sm overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardContent className="p-6 relative z-10">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-xs font-mono tracking-wider text-muted-foreground uppercase">{title}</p>
            <div className="flex items-baseline gap-2">
              {value === null ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <span className={`text-3xl font-bold tracking-tighter font-mono ${valueColor}`}>{value}</span>
              )}
            </div>
          </div>
          <div className="p-2 rounded-md bg-secondary/50 text-muted-foreground group-hover:text-primary transition-colors">
            {Icon && <Icon className="size-5" />}
          </div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span className={trend.startsWith('+') ? 'text-warning' : 'text-primary'}>{trend}</span>
            <span>{trendLabel}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
