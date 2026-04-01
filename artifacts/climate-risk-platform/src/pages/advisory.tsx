import React, { useState } from 'react';
import { useGetAdvisory, useAssessRisk, useGetCurrentWeather, getGetCurrentWeatherQueryKey } from '@workspace/api-client-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Tractor, Building2, AlertTriangle, Info, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

export default function Advisory() {
  const { lat, lon, apiKey, mode, language, setSettings } = useAppSettings();
  const lang = language as Language;
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: weather } = useGetCurrentWeather(
    { lat, lon, apiKey },
    { query: { enabled: !!lat, queryKey: getGetCurrentWeatherQueryKey({ lat, lon, apiKey }) } }
  );

  const assessRisk = useAssessRisk();
  const getAdvisory = useGetAdvisory();

  const handleGenerateAdvisory = async () => {
    if (!weather) return;
    setIsGenerating(true);
    try {
      const riskResult = await assessRisk.mutateAsync({
        data: {
          temperature: weather.temperature,
          humidity: weather.humidity,
          rainfall: weather.rainfall,
          windSpeed: weather.windSpeed,
          lat,
          lon,
        }
      });
      await getAdvisory.mutateAsync({
        data: {
          mode,
          riskData: riskResult,
          weatherData: weather,
          location: weather.location,
        }
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const activeAdvisories = getAdvisory.data?.advisories || [];
  const isFarmer = mode === 'farmer';

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'urgent': return { card: 'border-red-200 bg-red-50/60', badge: 'bg-red-100 text-red-700 border-red-200', top: 'bg-red-400' };
      case 'high': return { card: 'border-orange-200 bg-orange-50/60', badge: 'bg-orange-100 text-orange-700 border-orange-200', top: 'bg-orange-400' };
      case 'medium': return { card: 'border-yellow-200 bg-yellow-50/60', badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', top: 'bg-yellow-400' };
      default: return { card: 'border-green-200 bg-green-50/40', badge: 'bg-green-100 text-green-700 border-green-200', top: 'bg-green-400' };
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert': return <ShieldAlert className="size-5" />;
      case 'warning': return <AlertTriangle className="size-5" />;
      case 'recommendation': return <CheckCircle2 className="size-5" />;
      default: return <Info className="size-5" />;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className={`size-10 rounded-xl flex items-center justify-center ${isFarmer ? 'bg-green-100' : 'bg-blue-100'}`}>
              <Bell className={`size-5 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`} />
            </div>
            {t(lang, isFarmer ? 'farmer_advisory_title' : 'city_advisory_title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t(lang, isFarmer ? 'farmer_advisory_subtitle' : 'city_advisory_subtitle')}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-1 bg-muted p-1 rounded-lg border border-border">
          <Button
            variant={mode === 'farmer' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSettings({ mode: 'farmer' })}
            className={`gap-2 text-sm w-32 ${mode === 'farmer' ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-muted-foreground'}`}
          >
            <Tractor className="size-4" />
            {lang === 'en' ? 'Farmer' : lang === 'hi' ? 'किसान' : 'రైతు'}
          </Button>
          <Button
            variant={mode === 'city' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSettings({ mode: 'city' })}
            className={`gap-2 text-sm w-32 ${mode === 'city' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-muted-foreground'}`}
          >
            <Building2 className="size-4" />
            {lang === 'en' ? 'City' : lang === 'hi' ? 'शहर' : 'నగరం'}
          </Button>
        </div>
      </div>

      {/* Quick tip row — mode-specific examples */}
      <div className={`rounded-xl border p-4 flex items-start gap-3 ${isFarmer ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}`}>
        <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${isFarmer ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
          {isFarmer ? <Tractor className="size-4" /> : <Building2 className="size-4" />}
        </div>
        <div>
          <p className={`text-sm font-semibold ${isFarmer ? 'text-green-800' : 'text-blue-800'}`}>
            {isFarmer
              ? (lang === 'en' ? 'Farmer mode: Get crop & field advisories' : lang === 'hi' ? 'किसान मोड: फसल और खेत की सलाह पाएं' : 'రైతు మోడ్: పంట మరియు పొలం సూచనలు పొందండి')
              : (lang === 'en' ? 'City mode: Get urban safety & travel advisories' : lang === 'hi' ? 'शहर मोड: शहरी सुरक्षा और यात्रा सलाह पाएं' : 'నగర మోడ్: నగర భద్రత మరియు ప్రయాణ సూచనలు పొందండి')
            }
          </p>
          <p className={`text-xs mt-1 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`}>
            {isFarmer
              ? (lang === 'en' ? 'e.g. "Sow in 3 days" · "Irrigation needed tomorrow" · "Harvest window opening"' : lang === 'hi' ? 'जैसे "3 दिनों में बुवाई करें" · "कल सिंचाई जरूरी"' : 'ఉదా. "3 రోజుల్లో విత్తండి" · "రేపు నీరు పోయాలి"')
              : (lang === 'en' ? 'e.g. "Avoid travel in 6 hours" · "Flood risk in your area" · "Stay indoors tonight"' : lang === 'hi' ? 'जैसे "6 घंटे में यात्रा से बचें" · "आपके क्षेत्र में बाढ़ का खतरा"' : 'ఉదా. "6 గంటల్లో ప్రయాణం వద్దు" · "మీ ప్రాంతంలో వరద ప్రమాదం"')
            }
          </p>
        </div>
      </div>

      {/* Generate button */}
      <div className="flex justify-between items-center bg-white border border-border rounded-xl p-4 shadow-sm">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-foreground">{t(lang, 'readyToGenerate')}</p>
          <p className="text-xs text-muted-foreground">
            {weather?.location || '...'} · {isFarmer ? t(lang, 'mode_farmer') : t(lang, 'mode_city')}
          </p>
        </div>
        <Button
          onClick={handleGenerateAdvisory}
          disabled={!weather || isGenerating || assessRisk.isPending || getAdvisory.isPending}
          className={`gap-2 ${isFarmer ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
        >
          <Bell className="size-4" />
          {isGenerating ? t(lang, 'generating') : t(lang, 'generateReport')}
        </Button>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {getAdvisory.data?.summary && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4 text-sm text-primary/90 leading-relaxed">
              {getAdvisory.data.summary}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          <AnimatePresence>
            {activeAdvisories.map((advisory, i) => {
              const style = getPriorityStyle(advisory.priority);
              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  key={i}
                >
                  <Card className={`border ${style.card} overflow-hidden shadow-sm`}>
                    <div className={`h-1 w-full ${style.top}`} />
                    <CardHeader className="pb-2 pt-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${style.badge}`}>
                            {getIcon(advisory.type)}
                          </div>
                          <CardTitle className="text-base font-semibold text-foreground">{advisory.title}</CardTitle>
                        </div>
                        <Badge variant="outline" className={`text-xs font-medium ${style.badge} border`}>
                          {advisory.priority}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-1 pb-4">
                      <p className="text-muted-foreground text-sm leading-relaxed">{advisory.message}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {!isGenerating && activeAdvisories.length === 0 && !getAdvisory.isPending && (
            <div className="text-center py-16 text-muted-foreground border border-dashed border-border rounded-xl bg-muted/20">
              <Bell className="size-12 mx-auto mb-4 opacity-20" />
              <p className="text-sm font-medium">{t(lang, 'awaitingCommand')}</p>
            </div>
          )}

          {(isGenerating || getAdvisory.isPending) && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
