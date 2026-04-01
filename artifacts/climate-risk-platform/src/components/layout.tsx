import React from 'react';
import { Link, useLocation } from 'wouter';
import { Activity, Map, BarChart3, Bell, SlidersHorizontal, TableProperties, Settings } from 'lucide-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Badge } from '@/components/ui/badge';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { mode } = useAppSettings();

  const navItems = [
    { href: '/', label: 'Dashboard', icon: Activity },
    { href: '/map', label: 'GeoAI Map', icon: Map },
    { href: '/forecast', label: 'AI Forecast', icon: BarChart3 },
    { href: '/advisory', label: 'Advisory', icon: Bell },
    { href: '/simulation', label: 'Digital Twin', icon: SlidersHorizontal },
    { href: '/districts', label: 'Districts', icon: TableProperties },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col z-20 shadow-xl">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded bg-primary/10 flex items-center justify-center text-primary">
              <Activity className="size-5" />
            </div>
            <span className="font-bold text-sm tracking-tight text-white">GEOAI <span className="text-primary opacity-80">CLIMATE</span></span>
          </div>
        </div>
        
        <div className="px-4 py-4 border-b border-border bg-background/50">
          <div className="text-xs font-mono text-muted-foreground uppercase mb-2">Operation Mode</div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium capitalize">{mode}</span>
            <Badge variant={mode === 'farmer' ? 'default' : 'secondary'} className="rounded-sm shadow-none font-mono text-[10px]">
              {mode === 'farmer' ? 'AGRI-SYS' : 'URBAN-SYS'}
            </Badge>
          </div>
        </div>

        <nav className="flex-1 py-4 flex flex-col gap-1 px-3 overflow-y-auto">
          <div className="text-[10px] font-mono text-muted-foreground uppercase px-3 mb-2 tracking-wider">Mission Control</div>
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                <item.icon className={`size-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border mt-auto bg-card">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="size-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
            <span className="font-mono text-xs">SYSTEM ONLINE</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.css/noise.svg')] opacity-[0.03] mix-blend-overlay pointer-events-none" />
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
