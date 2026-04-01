import React, { useState } from 'react';
import { useGetWeatherForecast, getGetWeatherForecastQueryKey } from '@workspace/api-client-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, Calendar, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { format, parseISO } from 'date-fns';

export default function Forecast() {
  const { lat, lon, apiKey } = useAppSettings();
  const [coords, setCoords] = useState({ lat: String(lat), lon: String(lon) });
  const [activeCoords, setActiveCoords] = useState({ lat, lon });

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
    riskLevel: day.riskLevel
  })) || [];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <BarChart3 className="text-primary size-8" />
            AI Forecast
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-1 uppercase tracking-wider">
            15-Day Predictive Modeling
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2 bg-card/50 p-2 rounded-lg border border-border backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground">LAT:</span>
            <Input 
              value={coords.lat} 
              onChange={e => setCoords(prev => ({...prev, lat: e.target.value}))}
              className="w-24 h-8 bg-background border-border font-mono text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground">LON:</span>
            <Input 
              value={coords.lon} 
              onChange={e => setCoords(prev => ({...prev, lon: e.target.value}))}
              className="w-24 h-8 bg-background border-border font-mono text-xs"
            />
          </div>
          <Button type="submit" size="sm" className="h-8">
            <Search className="size-4" />
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Trend */}
        <Card className="border-border bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-4 border-b border-border/50">
            <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground flex items-center gap-2">
              <Calendar className="size-4 text-warning" />
              TEMPERATURE TREND (°C)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[350px]">
            {isLoading ? <Skeleton className="h-full w-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                  <XAxis dataKey="date" stroke="#ffffff66" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff66" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#1a2236', borderColor: '#2d3748', color: '#fff', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                  <Line type="monotone" dataKey="tempMax" name="Max Temp" stroke="#ef4444" strokeWidth={2} dot={{ r: 3, fill: '#ef4444' }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="tempMin" name="Min Temp" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Rainfall Prediction */}
        <Card className="border-border bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-4 border-b border-border/50">
            <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground flex items-center gap-2">
              <Calendar className="size-4 text-primary" />
              RAINFALL PREDICTION (mm)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[350px]">
            {isLoading ? <Skeleton className="h-full w-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                  <XAxis dataKey="date" stroke="#ffffff66" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff66" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    cursor={{ fill: '#ffffff1a' }}
                    contentStyle={{ backgroundColor: '#1a2236', borderColor: '#2d3748', color: '#fff', borderRadius: '8px' }}
                  />
                  <Bar dataKey="rainfall" name="Rainfall" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
