import React, { useState } from 'react';
import { useGetHighRiskStatesData, type DistrictData } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TableProperties, ArrowUpDown } from 'lucide-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

export default function Districts() {
  const { data, isLoading } = useGetHighRiskStatesData();
  const { mode, language } = useAppSettings();
  const lang = language as Language;
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [sortConfig, setSortConfig] = useState<{ key: keyof DistrictData; dir: 'asc' | 'desc' }>({ key: 'riskScore', dir: 'desc' });
  const isFarmer = mode === 'farmer';

  const states = data?.states || [];
  const allDistricts = states.flatMap(s => s.districts);

  const filtered = stateFilter === 'all'
    ? allDistricts
    : allDistricts.filter(d => d.state === stateFilter);

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    if (aVal < bVal) return sortConfig.dir === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.dir === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key: keyof DistrictData) => {
    setSortConfig(current => ({
      key,
      dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc',
    }));
  };

  const getRiskStyle = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getRiskLabel = (risk: string) => {
    const map: Record<string, string> = {
      critical: t(lang, 'risk_critical'),
      high: t(lang, 'risk_high'),
      medium: t(lang, 'risk_medium'),
      low: t(lang, 'risk_low'),
    };
    return map[risk.toLowerCase()] || risk;
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className={`size-10 rounded-xl flex items-center justify-center ${isFarmer ? 'bg-green-100' : 'bg-blue-100'}`}>
              <TableProperties className={`size-5 ${isFarmer ? 'text-green-700' : 'text-blue-700'}`} />
            </div>
            {t(lang, isFarmer ? 'farmer_districts_title' : 'city_districts_title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t(lang, isFarmer ? 'farmer_districts_subtitle' : 'city_districts_subtitle')}
          </p>
        </div>

        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger className="w-[200px] bg-white text-sm border-border shadow-sm">
            <SelectValue placeholder={t(lang, 'state')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t(lang, 'allStates')}</SelectItem>
            {states.map(s => (
              <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary row */}
      {!isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: t(lang, 'monitoredDistricts'), value: allDistricts.length, color: 'text-foreground' },
            { label: t(lang, 'risk_critical'), value: allDistricts.filter(d => d.riskLevel === 'critical').length, color: 'text-red-600' },
            { label: t(lang, 'risk_high'), value: allDistricts.filter(d => d.riskLevel === 'high').length, color: 'text-orange-500' },
            { label: t(lang, 'risk_low'), value: allDistricts.filter(d => d.riskLevel === 'low').length, color: 'text-green-600' },
          ].map(({ label, value, color }) => (
            <Card key={label} className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Table */}
      <Card className="border-border shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs text-muted-foreground font-medium w-[200px]">{t(lang, 'districtName')}</TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">{t(lang, 'state')}</TableHead>
                  <TableHead
                    className="text-xs text-muted-foreground font-medium cursor-pointer hover:text-foreground transition-colors"
                    onClick={() => handleSort('riskLevel')}
                  >
                    <div className="flex items-center gap-1">{t(lang, 'riskLevel')} <ArrowUpDown className="size-3" /></div>
                  </TableHead>
                  <TableHead
                    className="text-xs text-muted-foreground font-medium cursor-pointer hover:text-foreground transition-colors"
                    onClick={() => handleSort('temperature')}
                  >
                    <div className="flex items-center gap-1">{t(lang, 'temp')} <ArrowUpDown className="size-3" /></div>
                  </TableHead>
                  <TableHead
                    className="text-xs text-muted-foreground font-medium cursor-pointer hover:text-foreground transition-colors"
                    onClick={() => handleSort('rainfall')}
                  >
                    <div className="flex items-center gap-1">{t(lang, 'rain')} <ArrowUpDown className="size-3" /></div>
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium text-right">{t(lang, 'population')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i} className="border-border">
                      <TableCell colSpan={6} className="h-12 bg-muted/10 animate-pulse" />
                    </TableRow>
                  ))
                ) : sorted.length === 0 ? (
                  <TableRow className="border-border">
                    <TableCell colSpan={6} className="h-24 text-center text-sm text-muted-foreground">
                      {t(lang, 'noData')}
                    </TableCell>
                  </TableRow>
                ) : (
                  sorted.map((district) => (
                    <TableRow key={district.name} className="border-border hover:bg-muted/30 transition-colors">
                      <TableCell className="font-semibold text-foreground">{district.name}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{district.state}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs font-medium rounded-full px-2.5 ${getRiskStyle(district.riskLevel)}`}>
                          {getRiskLabel(district.riskLevel)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-foreground">{district.temperature}°C</TableCell>
                      <TableCell className="text-sm text-foreground">{district.rainfall}mm</TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {(district.population / 1000000).toFixed(1)}M
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
