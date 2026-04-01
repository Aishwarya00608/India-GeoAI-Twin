import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useGetHighRiskStatesData, type DistrictData, type RiskLevel } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

// Fix Leaflet's default icon path issues in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface MapComponentProps {
  centerLat: number;
  centerLon: number;
  zoom?: number;
  className?: string;
}

const getRiskColor = (risk: RiskLevel) => {
  switch (risk) {
    case 'critical':
      return '#ef4444'; // red-500
    case 'high':
      return '#f97316'; // orange-500
    case 'medium':
      return '#eab308'; // yellow-500
    case 'low':
      return '#22c55e'; // green-500
    default:
      return '#3b82f6'; // blue-500
  }
};

const MapUpdater = ({ lat, lon, zoom }: { lat: number; lon: number; zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], zoom);
  }, [lat, lon, zoom, map]);
  return null;
};

export function MapComponent({ centerLat, centerLon, zoom = 5, className = "h-full w-full" }: MapComponentProps) {
  const { data, isLoading } = useGetHighRiskStatesData();
  const [districts, setDistricts] = useState<DistrictData[]>([]);

  useEffect(() => {
    if (data?.states) {
      const allDistricts = data.states.flatMap(state => state.districts);
      setDistricts(allDistricts);
    }
  }, [data]);

  if (isLoading && districts.length === 0) {
    return <Skeleton className={className} />;
  }

  return (
    <div className={`relative ${className} overflow-hidden rounded-xl border border-border/50 shadow-sm z-0`}>
      <MapContainer
        center={[centerLat, centerLon]}
        zoom={zoom}
        style={{ height: '100%', width: '100%', background: '#0a0f1e' }}
        className="z-0"
      >
        <MapUpdater lat={centerLat} lon={centerLon} zoom={zoom} />
        
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Dark Satellite (CartoDB)">
            <TileLayer
              attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </LayersControl.BaseLayer>

          <LayersControl.Overlay checked name="Disaster Risk Levels">
            <React.Fragment>
              {districts.map((district, idx) => (
                <CircleMarker
                  key={`risk-${idx}`}
                  center={[district.lat, district.lon]}
                  radius={district.riskLevel === 'critical' ? 12 : district.riskLevel === 'high' ? 10 : 8}
                  pathOptions={{
                    color: getRiskColor(district.riskLevel),
                    fillColor: getRiskColor(district.riskLevel),
                    fillOpacity: district.riskLevel === 'critical' ? 0.7 : 0.5,
                    weight: 2
                  }}
                >
                  <Popup className="bg-card text-card-foreground border-border">
                    <div className="p-1 min-w-[200px]">
                      <h4 className="font-bold text-sm mb-1">{district.name}, {district.state}</h4>
                      <Badge 
                        variant="outline" 
                        style={{ borderColor: getRiskColor(district.riskLevel), color: getRiskColor(district.riskLevel) }}
                        className="mb-2 uppercase text-[10px] font-mono tracking-wider"
                      >
                        {district.riskLevel} RISK
                      </Badge>
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div>
                          <div className="text-muted-foreground">TEMP</div>
                          <div>{district.temperature}°C</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">RAIN</div>
                          <div>{district.rainfall}mm</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">WIND</div>
                          <div>{district.windSpeed}m/s</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">HUMIDITY</div>
                          <div>{district.humidity}%</div>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </React.Fragment>
          </LayersControl.Overlay>
          
          <LayersControl.Overlay name="Temperature Heatmap">
             <React.Fragment>
              {districts.map((district, idx) => (
                <CircleMarker
                  key={`temp-${idx}`}
                  center={[district.lat, district.lon]}
                  radius={20}
                  pathOptions={{
                    color: 'transparent',
                    fillColor: district.temperature > 40 ? '#ef4444' : district.temperature > 35 ? '#f97316' : '#eab308',
                    fillOpacity: 0.3,
                  }}
                />
              ))}
            </React.Fragment>
          </LayersControl.Overlay>
        </LayersControl>
      </MapContainer>
    </div>
  );
}
