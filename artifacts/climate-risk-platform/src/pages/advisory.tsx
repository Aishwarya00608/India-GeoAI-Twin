import React, { useState } from 'react';
import { useGetAdvisory, useAssessRisk, useGetCurrentWeather, getGetCurrentWeatherQueryKey } from '@workspace/api-client-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Tractor, Building2, AlertTriangle, Info, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Advisory() {
  const { lat, lon, apiKey, mode, setSettings } = useAppSettings();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const { data: weather, isLoading: weatherLoading } = useGetCurrentWeather(
    { lat, lon, apiKey },
    { query: { enabled: !!lat, queryKey: getGetCurrentWeatherQueryKey({lat, lon, apiKey}) } }
  );

  const assessRisk = useAssessRisk();
  const getAdvisory = useGetAdvisory();

  const handleGenerateAdvisory = async () => {
    if (!weather) return;
    setIsGenerating(true);
    try {
      const riskResult = await assessRisk.mutateAsync({ data: {
        temperature: weather.temperature,
        humidity: weather.humidity,
        rainfall: weather.rainfall,
        windSpeed: weather.windSpeed,
        lat, lon
      }});

      await getAdvisory.mutateAsync({ data: {
        mode,
        riskData: riskResult,
        weatherData: weather,
        location: weather.location
      }});
    } finally {
      setIsGenerating(false);
    }
  };

  const activeAdvisories = getAdvisory.data?.advisories || [];

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'urgent': return 'text-destructive border-destructive bg-destructive/10';
      case 'high': return 'text-warning border-warning bg-warning/10';
      case 'medium': return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10';
      default: return 'text-primary border-primary/50 bg-primary/10';
    }
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'alert': return <ShieldAlert className="size-5" />;
      case 'warning': return <AlertTriangle className="size-5" />;
      case 'recommendation': return <CheckCircle2 className="size-5" />;
      default: return <Info className="size-5" />;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Bell className="text-primary size-8" />
            Advisory System
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-1 uppercase tracking-wider">
            Context-Aware Actionable Intelligence
          </p>
        </div>

        <div className="flex items-center gap-2 bg-card/50 p-1.5 rounded-lg border border-border backdrop-blur-sm">
          <Button 
            variant={mode === 'farmer' ? 'default' : 'ghost'} 
            size="sm"
            onClick={() => setSettings({ mode: 'farmer' })}
            className="gap-2 font-mono text-xs w-32"
          >
            <Tractor className="size-4" />
            FARMER
          </Button>
          <Button 
            variant={mode === 'city' ? 'default' : 'ghost'} 
            size="sm"
            onClick={() => setSettings({ mode: 'city' })}
            className="gap-2 font-mono text-xs w-32"
          >
            <Building2 className="size-4" />
            CITY
          </Button>
        </div>
      </div>

      <div className="flex justify-between items-center bg-secondary/30 border border-border rounded-lg p-4 backdrop-blur-sm">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">Ready to generate intelligence report</p>
          <p className="text-xs text-muted-foreground font-mono">Location: {weather?.location || 'Loading...'} | Mode: {mode.toUpperCase()}</p>
        </div>
        <Button 
          onClick={handleGenerateAdvisory} 
          disabled={!weather || isGenerating || assessRisk.isPending || getAdvisory.isPending}
          className="gap-2 font-mono"
        >
          {isGenerating ? 'GENERATING...' : 'GENERATE REPORT'}
        </Button>
      </div>

      <div className="space-y-4 pt-4">
        {getAdvisory.data?.summary && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4 text-sm font-mono text-primary/90 leading-relaxed">
              &gt; {getAdvisory.data.summary}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          <AnimatePresence>
            {activeAdvisories.map((advisory, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={i}
              >
                <Card className={`border ${getPriorityColor(advisory.priority).split(' ')[1]} bg-card/60 backdrop-blur-sm overflow-hidden`}>
                  <div className={`h-1 w-full ${getPriorityColor(advisory.priority).split(' ')[2].replace('/10', '')}`} />
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md ${getPriorityColor(advisory.priority).split(' ')[2]} ${getPriorityColor(advisory.priority).split(' ')[0]}`}>
                          {getIcon(advisory.type)}
                        </div>
                        <CardTitle className="text-lg font-bold text-foreground">{advisory.title}</CardTitle>
                      </div>
                      <Badge variant="outline" className={`font-mono text-[10px] uppercase tracking-wider ${getPriorityColor(advisory.priority)}`}>
                        {advisory.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2 pb-4">
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {advisory.message}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {!isGenerating && activeAdvisories.length === 0 && !getAdvisory.isPending && (
             <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg bg-card/20">
               <Bell className="size-12 mx-auto mb-4 opacity-20" />
               <p className="font-mono text-sm uppercase tracking-wider">Awaiting Execution Command</p>
               <p className="text-xs mt-2 opacity-60">Generate a report to view advisories.</p>
             </div>
          )}
          
          {(isGenerating || getAdvisory.isPending) && (
            <div className="space-y-4">
              {[1,2,3].map(i => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
