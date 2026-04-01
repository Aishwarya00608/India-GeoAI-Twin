import React, { useState } from 'react';
import { useRunSimulation, useGetCurrentWeather, getGetCurrentWeatherQueryKey } from '@workspace/api-client-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { SlidersHorizontal, ArrowRight, Play, TrendingUp, Thermometer, Droplets } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Simulation() {
  const { lat, lon, apiKey } = useAppSettings();
  const [rainChange, setRainChange] = useState([0]);
  const [tempChange, setTempChange] = useState([0]);
  
  const { data: weather } = useGetCurrentWeather(
    { lat, lon, apiKey },
    { query: { enabled: !!lat, queryKey: getGetCurrentWeatherQueryKey({lat, lon, apiKey}) } }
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
        lon
      }
    });
  };

  const result = runSimulation.data;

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

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <SlidersHorizontal className="text-primary size-8" />
          Digital Twin Simulation
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-1 uppercase tracking-wider">
          Parametric Climate Stress Testing
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <Card className="col-span-1 border-border bg-card/80 backdrop-blur-md shadow-2xl h-fit">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground">SIMULATION PARAMETERS</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium flex items-center gap-2 text-foreground">
                  <Droplets className="size-4 text-primary" />
                  Rainfall Flux
                </label>
                <span className="font-mono text-sm text-primary font-bold">
                  {rainChange[0] > 0 ? '+' : ''}{rainChange[0]}%
                </span>
              </div>
              <Slider 
                value={rainChange} 
                onValueChange={setRainChange} 
                min={-50} max={50} step={5}
                className="py-2"
              />
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                <span>-50%</span>
                <span>0%</span>
                <span>+50%</span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/50">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium flex items-center gap-2 text-foreground">
                  <Thermometer className="size-4 text-destructive" />
                  Temperature Delta
                </label>
                <span className="font-mono text-sm text-destructive font-bold">
                  {tempChange[0] > 0 ? '+' : ''}{tempChange[0]}°C
                </span>
              </div>
              <Slider 
                value={tempChange} 
                onValueChange={setTempChange} 
                min={-5} max={5} step={0.5}
                className="py-2"
              />
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                <span>-5°C</span>
                <span>0°C</span>
                <span>+5°C</span>
              </div>
            </div>

            <Button 
              className="w-full gap-2 font-mono font-bold tracking-wider mt-4" 
              size="lg"
              onClick={handleRun}
              disabled={!weather || runSimulation.isPending}
            >
              <Play className="size-4" />
              {runSimulation.isPending ? 'PROCESSING...' : 'EXECUTE SIMULATION'}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          {!result && !runSimulation.isPending ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground border border-dashed border-border rounded-xl bg-card/20 min-h-[400px]">
              <SlidersHorizontal className="size-16 mb-4 opacity-20" />
              <p className="font-mono text-sm uppercase tracking-wider">Awaiting Parameters</p>
              <p className="text-xs mt-2 opacity-60">Adjust sliders and execute simulation to view impacts.</p>
            </div>
          ) : runSimulation.isPending ? (
             <div className="space-y-6">
                <Skeleton className="h-24 w-full" />
                <div className="grid grid-cols-2 gap-4"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
             </div>
          ) : result ? (
            <>
              <Card className="border-border bg-primary/5 border-primary/20">
                <CardContent className="p-4 flex items-center justify-between">
                   <div className="flex-1">
                      <p className="text-xs font-mono text-primary uppercase tracking-wider mb-1">Scenario Outcome</p>
                      <p className="text-sm font-medium text-foreground">{result.scenario}</p>
                   </div>
                   <div className="text-right px-4 border-l border-primary/20 ml-4">
                     <p className="text-[10px] font-mono text-muted-foreground uppercase">Flood Zone Expansion</p>
                     <p className="text-2xl font-mono font-bold text-destructive">+{result.floodZoneExpansion}%</p>
                   </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Original Risk */}
                <Card className="border-border bg-card/40 backdrop-blur-sm">
                  <CardHeader className="pb-4 border-b border-border/50">
                    <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground flex justify-between">
                      <span>CURRENT STATE</span>
                      <RiskBadge level={result.originalRisk.overallRisk} />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="text-center">
                      <div className="text-4xl font-mono font-bold text-foreground mb-1">{result.originalRisk.riskScore}</div>
                      <div className="text-xs font-mono text-muted-foreground uppercase">Overall Risk Score</div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Heatwave</span>
                        <RiskBadge level={result.originalRisk.heatwaveRisk} />
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Flood</span>
                        <RiskBadge level={result.originalRisk.floodRisk} />
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Drought</span>
                        <RiskBadge level={result.originalRisk.droughtRisk} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Simulated Risk */}
                <Card className="border-destructive/30 bg-destructive/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-10">
                    <TrendingUp className="size-24 text-destructive" />
                  </div>
                  <CardHeader className="pb-4 border-b border-destructive/20 relative z-10">
                    <CardTitle className="text-sm font-mono tracking-wider text-destructive flex justify-between">
                      <span>PROJECTED STATE</span>
                      <RiskBadge level={result.simulatedRisk.overallRisk} />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6 relative z-10">
                    <div className="text-center">
                      <div className="text-4xl font-mono font-bold text-destructive mb-1">{result.simulatedRisk.riskScore}</div>
                      <div className="text-xs font-mono text-destructive/70 uppercase">Overall Risk Score</div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground/80">Heatwave</span>
                        <RiskBadge level={result.simulatedRisk.heatwaveRisk} />
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground/80">Flood</span>
                        <RiskBadge level={result.simulatedRisk.floodRisk} />
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground/80">Drought</span>
                        <RiskBadge level={result.simulatedRisk.droughtRisk} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {result.insights && result.insights.length > 0 && (
                <Card className="border-border bg-card/60 backdrop-blur-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground">KEY INSIGHTS</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.insights.map((insight, i) => (
                        <li key={i} className="text-sm text-foreground/80 flex items-start gap-2">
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
