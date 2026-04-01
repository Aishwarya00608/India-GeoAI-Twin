import React from 'react';
import { MapComponent } from '@/components/map';
import { Card } from '@/components/ui/card';
import { Map as MapIcon, Layers, Maximize } from 'lucide-react';

export default function MapPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border bg-card/50 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded bg-primary/10 flex items-center justify-center text-primary">
            <MapIcon className="size-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Full GeoAI Map</h1>
            <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">High-resolution interactive telemetry</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary/50 border border-border text-xs font-mono text-muted-foreground">
            <Layers className="size-3.5" />
            <span>Multiple Layers Active</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 relative z-0">
        <MapComponent centerLat={20.5937} centerLon={78.9629} zoom={5} className="h-full w-full rounded-none border-0" />
      </div>
    </div>
  );
}
