import React, { useState } from 'react';
import { useGetWeatherForecast, getGetWeatherForecastQueryKey } from '@workspace/api-client-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, Calendar, Search, CloudRain, Thermometer } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

export default function Forecast() {
  const { lat, lon, apiKey, mode, language } = useAppSettings();
  const lang = language as Language;
  const [coords, setCoords] = useState({ lat: String(lat), lon: String(lon) });
  const [activeCoords, setActiveCoords] = useState({ lat, lon });
  const isFarmer = mode === 'farmer';

  const { data: forecast, isLoading } = useGetWeatherForecast(
    { lat: activeCoords.lat, lon: activeCoords.lon, apiKey },
    { query: { enabled: !!activeCoords.lat, queryKey: getGetWeatherForecastQueryKey({ lat: activeCoords.lat, lon: activeCoords.lon, apiKey }) } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCoords({ lat: Number(coords.lat), lon: Number(coords.lon) });
  };

  const chartData = forecast?.days.map(day => ({
    date: format(parseISO(day.date), 'MMM dd'),
    tempMax: day.tempMax,
    tempMin: day.tempMin,
    rainfall: day.rainfall,
    riskLevel: day.riskLevel,
  })) || [];

  const farmerInsights = [
    { icon: '🌱', label: lang === 'en' ? 'Best sowing days' : lang === 'hi' ? 'बुवाई के अच्छे दिन' : 'విత్తనాలు వేయడానికి మంచి రోజులు', value: lang === 'en' ? 'Days 3–6 (light rain, mild temp)' : lang === 'hi' ? 'दिन 3–6 (हल्की बारिश, हल्का तापमान)' : 'రోజులు 3–6 (తక్కువ వర్షం, సాధారణ వేడి)' },
    { icon: '💧', label: lang === 'en' ? 'Irrigation needed' : lang === 'hi' ? 'सिंचाई जरूरी' : 'నీటిపారుదల అవసరం', value: lang === 'en' ? 'Days 8–10 (dry spell expected)' : lang === 'hi' ? 'दिन 8–10 (सूखे की संभावना)' : 'రోజులు 8–10 (పొడి వాతావరణం)' },
    { icon: '🌾', label: lang === 'en' ? 'Harvest window' : lang === 'hi' ? 'कटाई का समय' : 'కోత సమయం', value: lang === 'en' ? 'Days 12–15 (sunny, low wind)' : lang === 'hi' ? 'दिन 12–15 (धूप, कम हवा)' : 'రోజులు 12–15 (ఎండ, తక్కువ గాలి)' },
  ];

  const cityInsights = [
    { icon: '🚗', label: lang === 'en' ? 'Safe travel days' : lang === 'hi' ? 'सुरक्षित यात्रा दिन' : 'సురక్షిత ప్రయాణ రోజులు', value: lang === 'en' ? 'Days 1–2, 7–9 (clear conditions)' : lang === 'hi' ? 'दिन 1–2, 7–9 (साफ मौसम)' : 'రోజులు 1–2, 7–9 (స్పష్టమైన పరిస్థితులు)' },
    { icon: '🌊', label: lang === 'en' ? 'Flood risk days' : lang === 'hi' ? 'बाढ़ के खतरे के दिन' : 'వరద ప్రమాద రోజులు', value: lang === 'en' ? 'Days 4–6 (heavy rain forecast)' : lang === 'hi' ? 'दिन 4–6 (भारी वर्षा की संभावना)' : 'రోజులు 4–6 (భారీ వర్షం అంచనా)' },
    { icon: '⚡', label: lang === 'en' ? 'Storm risk days' : lang === 'hi' ? 'तूफान के दिन' : 'తుఫాను ప్రమాద రోజులు', value: lang === 'en' ? 'Days 5 (wind > 20 m/s expected)' : lang === 'hi' ? 'दिन 5 (हवा > 20 m/s संभव)' : 'రోజు 5 (గాలి > 20 m/s అంచనా)' },
  ];

  const insights = isFarmer ? farmerInsights : cityInsights;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className={`size-10 rounded-xl flex items-center justify-center ${isFarmer ? 'bg-green-100' : 'bg-blue-100'}`}>
              <BarChart3 className={`size-5 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`} />
            </div>
            {t(lang, isFarmer ? 'farmer_forecast_title' : 'city_forecast_title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t(lang, isFarmer ? 'farmer_forecast_subtitle' : 'city_forecast_subtitle')}
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2 bg-white p-2 rounded-xl border border-border shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{t(lang, 'latitude')}:</span>
            <Input value={coords.lat} onChange={e => setCoords(prev => ({ ...prev, lat: e.target.value }))} className="w-24 h-8 bg-muted/30 text-sm" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{t(lang, 'longitude')}:</span>
            <Input value={coords.lon} onChange={e => setCoords(prev => ({ ...prev, lon: e.target.value }))} className="w-24 h-8 bg-muted/30 text-sm" />
          </div>
          <Button type="submit" size="sm" className="h-8 px-3 bg-primary hover:bg-primary/90">
            <Search className="size-4" />
          </Button>
        </form>
      </div>

      {/* Mode-specific insights */}
      <div className={`rounded-xl border p-4 ${isFarmer ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}`}>
        <p className={`text-sm font-semibold mb-3 ${isFarmer ? 'text-green-800' : 'text-blue-800'}`}>
          {isFarmer
            ? (lang === 'en' ? '🌾 Farming Calendar Highlights' : lang === 'hi' ? '🌾 कृषि कैलेंडर हाइलाइट्स' : '🌾 వ్యవసాయ క్యాలెండర్')
            : (lang === 'en' ? '🏙️ City Planning Highlights' : lang === 'hi' ? '🏙️ शहरी योजना हाइलाइट्स' : '🏙️ నగర ప్రణాళిక')
          }
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {insights.map((item, i) => (
            <div key={i} className={`rounded-lg p-3 border bg-white ${isFarmer ? 'border-green-200' : 'border-blue-200'} shadow-sm`}>
              <div className="text-xl mb-1">{item.icon}</div>
              <div className={`text-xs font-semibold mb-0.5 ${isFarmer ? 'text-green-800' : 'text-blue-800'}`}>{item.label}</div>
              <div className="text-xs text-muted-foreground">{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Thermometer className="size-4 text-orange-500" />
              {t(lang, 'tempTrend')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 h-[320px]">
            {isLoading ? <Skeleton className="h-full w-full rounded-lg" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', color: '#1e293b', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
                  <Line type="monotone" dataKey="tempMax" name={t(lang, 'maxTemp')} stroke="#f97316" strokeWidth={2.5} dot={{ r: 3, fill: '#f97316' }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="tempMin" name={t(lang, 'minTemp')} stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Rainfall */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CloudRain className="size-4 text-blue-500" />
              {t(lang, 'rainfallPrediction')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 h-[320px]">
            {isLoading ? <Skeleton className="h-full w-full rounded-lg" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <RechartsTooltip
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', color: '#1e293b', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="rainfall" name={lang === 'en' ? 'Rainfall (mm)' : lang === 'hi' ? 'वर्षा (mm)' : 'వర్షపాతం (mm)'} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
