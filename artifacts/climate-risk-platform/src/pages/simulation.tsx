import React, { useState } from 'react';
import { useRunSimulation, useGetCurrentWeather, getGetCurrentWeatherQueryKey } from '@workspace/api-client-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { SlidersHorizontal, ArrowRight, Play, TrendingUp, Thermometer, Droplets } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

export default function Simulation() {
  const { lat, lon, apiKey, mode, language } = useAppSettings();
  const lang = language as Language;
  const [rainChange, setRainChange] = useState([0]);
  const [tempChange, setTempChange] = useState([0]);
  const isFarmer = mode === 'farmer';

  const { data: weather } = useGetCurrentWeather(
    { lat, lon, apiKey },
    { query: { enabled: !!lat, queryKey: getGetCurrentWeatherQueryKey({ lat, lon, apiKey }) } }
  );

  const runSimulation = useRunSimulation();

  const handleRun = () => {
    if (!weather) return;
    runSimulation.mutate({
      data: {
        baseWeather: weather,
        rainfallChange: rainChange[0],
        temperatureChange: tempChange[0],
        lat,
        lon,
      }
    });
  };

  const result = runSimulation.data;

  const RiskBadge = ({ level }: { level: string | undefined }) => {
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

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <div className={`size-10 rounded-xl flex items-center justify-center ${isFarmer ? 'bg-green-100' : 'bg-blue-100'}`}>
            <SlidersHorizontal className={`size-5 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`} />
          </div>
          {t(lang, isFarmer ? 'farmer_simulation_title' : 'city_simulation_title')}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {t(lang, isFarmer ? 'farmer_simulation_subtitle' : 'city_simulation_subtitle')}
        </p>
      </div>

      {/* Mode-specific context */}
      <div className={`rounded-xl border p-4 flex gap-3 items-start ${isFarmer ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}`}>
        <span className="text-2xl">
          {isFarmer ? '🌾' : '🏙️'}
        </span>
        <div>
          <p className={`text-sm font-semibold ${isFarmer ? 'text-green-800' : 'text-blue-800'}`}>
            {isFarmer
              ? (lang === 'en' ? 'How does changing rainfall and temperature affect your crops?' : lang === 'hi' ? 'बारिश और तापमान में बदलाव से आपकी फसल पर क्या असर?' : 'వర్షపాతం మరియు ఉష్ణోగ్రత మార్పులు మీ పంటను ఎలా ప్రభావితం చేస్తాయి?')
              : (lang === 'en' ? 'How does extreme weather affect city safety and infrastructure?' : lang === 'hi' ? 'चरम मौसम शहरी सुरक्षा और बुनियादी ढांचे को कैसे प्रभावित करता है?' : 'తీవ్రమైన వాతావరణం నగర భద్రత మరియు మౌలిక సదుపాయాలను ఎలా ప్రభావితం చేస్తుంది?')
            }
          </p>
          <p className={`text-xs mt-1 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`}>
            {isFarmer
              ? (lang === 'en' ? 'Adjust sliders to simulate drought, excess rain, or heatwave conditions on your farm.' : lang === 'hi' ? 'स्लाइडर्स से सूखा, अधिक बारिश या गर्मी की स्थिति सिमुलेट करें।' : 'మీ పొలంలో కరువు, అధిక వర్షం లేదా అధిక వేడి అనుకరించడానికి స్లయిడర్లు సర్దుబాటు చేయండి.')
              : (lang === 'en' ? 'Simulate heavy rainfall, heatwaves, or cold snaps to see urban flood and safety risk projections.' : lang === 'hi' ? 'भारी बारिश, लू या ठंड से शहरी बाढ़ और सुरक्षा जोखिम देखें।' : 'భారీ వర్షం, వేడి అలలు లేదా శీతల పరిస్థితులను అనుకరించి నగర వరద మరియు భద్రతా ప్రమాద అంచనాలు చూడండి.')
            }
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <Card className="col-span-1 border-border shadow-sm h-fit">
          <CardHeader className="border-b border-border/60 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t(lang, 'simulationParams')}</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-7">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium flex items-center gap-2 text-foreground">
                  <Droplets className="size-4 text-blue-500" />
                  {t(lang, 'rainfallChange')}
                </label>
                <span className="text-sm font-bold text-blue-600">
                  {rainChange[0] > 0 ? '+' : ''}{rainChange[0]}%
                </span>
              </div>
              <Slider value={rainChange} onValueChange={setRainChange} min={-50} max={50} step={5} className="py-1" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>-50%</span>
                <span>0%</span>
                <span>+50%</span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/60">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium flex items-center gap-2 text-foreground">
                  <Thermometer className="size-4 text-orange-500" />
                  {t(lang, 'temperatureChange')}
                </label>
                <span className="text-sm font-bold text-orange-500">
                  {tempChange[0] > 0 ? '+' : ''}{tempChange[0]}°C
                </span>
              </div>
              <Slider value={tempChange} onValueChange={setTempChange} min={-5} max={5} step={0.5} className="py-1" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>-5°C</span>
                <span>0°C</span>
                <span>+5°C</span>
              </div>
            </div>

            <Button
              className={`w-full gap-2 font-semibold mt-2 ${isFarmer ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
              size="lg"
              onClick={handleRun}
              disabled={!weather || runSimulation.isPending}
            >
              <Play className="size-4" />
              {runSimulation.isPending ? t(lang, 'processing') : t(lang, 'runSimulation')}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="col-span-1 lg:col-span-2 space-y-5">
          {!result && !runSimulation.isPending ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground border border-dashed border-border rounded-xl bg-muted/10 min-h-[360px]">
              <SlidersHorizontal className="size-14 mb-4 opacity-20" />
              <p className="text-sm font-medium">{t(lang, 'waitingForInput')}</p>
            </div>
          ) : runSimulation.isPending ? (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full rounded-xl" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-56 rounded-xl" />
                <Skeleton className="h-56 rounded-xl" />
              </div>
            </div>
          ) : result ? (
            <>
              {/* Scenario banner */}
              <Card className={`border shadow-sm ${isFarmer ? 'border-green-200 bg-green-50/50' : 'border-blue-200 bg-blue-50/50'}`}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`}>{t(lang, 'scenarioOutcome')}</p>
                    <p className="text-sm font-medium text-foreground">{result.scenario}</p>
                  </div>
                  <div className={`text-right px-4 border-l ml-4 ${isFarmer ? 'border-green-200' : 'border-blue-200'}`}>
                    <p className="text-xs text-muted-foreground mb-0.5">{t(lang, 'floodZoneExpansion')}</p>
                    <p className="text-2xl font-bold text-red-600">+{result.floodZoneExpansion}%</p>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Current */}
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-3 border-b border-border/60">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">
                      <span>✅ {t(lang, 'currentState')}</span>
                      <RiskBadge level={result.originalRisk.overallRisk} />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 space-y-5">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-foreground mb-1">{result.originalRisk.riskScore}</div>
                      <div className="text-xs text-muted-foreground">{t(lang, 'overallScore')}</div>
                    </div>
                    <div className="space-y-2.5">
                      {[
                        { label: t(lang, 'heatwave'), level: result.originalRisk.heatwaveRisk },
                        { label: t(lang, 'flood'), level: result.originalRisk.floodRisk },
                        { label: t(lang, 'drought'), level: result.originalRisk.droughtRisk },
                      ].map(({ label, level }) => (
                        <div key={label} className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">{label}</span>
                          <RiskBadge level={level} />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Projected */}
                <Card className="border-red-200 bg-red-50/30 relative overflow-hidden shadow-sm">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <TrendingUp className="size-24 text-red-500" />
                  </div>
                  <CardHeader className="pb-3 border-b border-red-200/60 relative z-10">
                    <CardTitle className="text-sm font-medium text-red-700 flex justify-between">
                      <span>⚠️ {t(lang, 'projectedState')}</span>
                      <RiskBadge level={result.simulatedRisk.overallRisk} />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 space-y-5 relative z-10">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-red-600 mb-1">{result.simulatedRisk.riskScore}</div>
                      <div className="text-xs text-red-500/70">{t(lang, 'overallScore')}</div>
                    </div>
                    <div className="space-y-2.5">
                      {[
                        { label: t(lang, 'heatwave'), level: result.simulatedRisk.heatwaveRisk },
                        { label: t(lang, 'flood'), level: result.simulatedRisk.floodRisk },
                        { label: t(lang, 'drought'), level: result.simulatedRisk.droughtRisk },
                      ].map(({ label, level }) => (
                        <div key={label} className="flex justify-between items-center text-sm">
                          <span className="text-foreground/80">{label}</span>
                          <RiskBadge level={level} />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {result.insights && result.insights.length > 0 && (
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-3 border-b border-border/60">
                    <CardTitle className="text-sm font-medium text-muted-foreground">💡 {t(lang, 'keyInsights')}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-5">
                    <ul className="space-y-2">
                      {result.insights.map((insight, i) => (
                        <li key={i} className="text-sm text-foreground flex items-start gap-2">
                          <ArrowRight className="size-4 text-primary shrink-0 mt-0.5" />
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
