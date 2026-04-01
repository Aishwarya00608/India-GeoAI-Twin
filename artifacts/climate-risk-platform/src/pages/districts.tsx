import React, { useState } from 'react';
import { useGetHighRiskStatesData, type DistrictData } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TableProperties, ArrowUpDown } from 'lucide-react';

export default function Districts() {
  const { data, isLoading } = useGetHighRiskStatesData();
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [sortConfig, setSortConfig] = useState<{ key: keyof DistrictData; dir: 'asc' | 'desc' }>({ key: 'riskScore', dir: 'desc' });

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
      dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc'
    }));
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'critical': return 'bg-destructive/20 text-destructive border-destructive/50';
      case 'high': return 'bg-warning/20 text-warning border-warning/50';
      case 'medium': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50';
      case 'low': return 'bg-success/20 text-success border-success/50';
      default: return 'bg-secondary text-secondary-foreground border-border';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <TableProperties className="text-primary size-8" />
            District Registry
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-1 uppercase tracking-wider">
            Hyperlocal Risk Matrix
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={stateFilter} onValueChange={setStateFilter}>
            <SelectTrigger className="w-[180px] bg-card/50 font-mono text-xs border-border">
              <SelectValue placeholder="Filter by State" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ALL STATES</SelectItem>
              {states.map(s => (
                <SelectItem key={s.name} value={s.name}>{s.name.toUpperCase()}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-border bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="font-mono text-xs text-muted-foreground w-[200px]">DISTRICT</TableHead>
                  <TableHead className="font-mono text-xs text-muted-foreground">STATE</TableHead>
                  <TableHead className="font-mono text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('riskLevel')}>
                    <div className="flex items-center gap-1">RISK LEVEL <ArrowUpDown className="size-3" /></div>
                  </TableHead>
                  <TableHead className="font-mono text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('temperature')}>
                    <div className="flex items-center gap-1">TEMP <ArrowUpDown className="size-3" /></div>
                  </TableHead>
                  <TableHead className="font-mono text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('rainfall')}>
                     <div className="flex items-center gap-1">RAIN <ArrowUpDown className="size-3" /></div>
                  </TableHead>
                  <TableHead className="font-mono text-xs text-muted-foreground text-right">POPULATION</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-border">
                      <TableCell colSpan={6} className="h-14 bg-muted/10 animate-pulse" />
                    </TableRow>
                  ))
                ) : sorted.length === 0 ? (
                  <TableRow className="border-border">
                    <TableCell colSpan={6} className="h-24 text-center font-mono text-sm text-muted-foreground">
                      No district data available.
                    </TableCell>
                  </TableRow>
                ) : (
                  sorted.map((district) => (
                    <TableRow key={district.name} className="border-border hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium text-foreground">{district.name}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{district.state}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`font-mono text-[10px] tracking-wider uppercase ${getRiskColor(district.riskLevel)}`}>
                          {district.riskLevel}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{district.temperature}°C</TableCell>
                      <TableCell className="font-mono text-sm">{district.rainfall}mm</TableCell>
                      <TableCell className="text-right font-mono text-sm text-muted-foreground">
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
