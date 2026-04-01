import React from 'react';
import { Link, useLocation } from 'wouter';
import { Activity, Map, BarChart3, Bell, SlidersHorizontal, TableProperties } from 'lucide-react';
import { useAppSettings } from '@/hooks/use-app-settings';
import { Badge } from '@/components/ui/badge';
import { t } from '@/lib/translations';
import type { Language } from '@/lib/translations';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { mode, language, setSettings } = useAppSettings();
  const lang = language as Language;

  const navItems = [
    { href: '/', label: t(lang, 'nav_dashboard'), icon: Activity },
    { href: '/map', label: t(lang, 'nav_map'), icon: Map },
    { href: '/forecast', label: t(lang, 'nav_forecast'), icon: BarChart3 },
    { href: '/advisory', label: t(lang, 'nav_advisory'), icon: Bell },
    { href: '/simulation', label: t(lang, 'nav_simulation'), icon: SlidersHorizontal },
    { href: '/districts', label: t(lang, 'nav_districts'), icon: TableProperties },
  ];

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हि' },
    { code: 'te', label: 'తె' },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/20">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-white flex flex-col z-20 shadow-sm">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-lg bg-primary flex items-center justify-center">
              <Activity className="size-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm text-foreground leading-tight">
                {t(lang, 'appName')}
              </div>
              <div className="text-[10px] text-muted-foreground">India Climate Platform</div>
            </div>
          </div>
        </div>

        {/* Mode indicator */}
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <div className="text-[10px] text-muted-foreground uppercase font-medium mb-1.5 tracking-wide">
            {t(lang, 'modeLabel')}
          </div>
          <Badge
            className={`text-xs px-3 py-1 rounded-full font-medium ${
              mode === 'farmer'
                ? 'bg-green-100 text-green-800 border border-green-200'
                : 'bg-blue-100 text-blue-800 border border-blue-200'
            }`}
          >
            {t(lang, mode === 'farmer' ? 'mode_farmer' : 'mode_city')}
          </Badge>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 flex flex-col gap-0.5 px-3 overflow-y-auto">
          <div className="text-[10px] font-medium text-muted-foreground uppercase px-3 mb-2 tracking-wide">
            {t(lang, 'modeSection')}
          </div>
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                }`}
              >
                <item.icon className={`size-4 shrink-0 ${isActive ? 'text-white' : 'text-muted-foreground'}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Language switcher + status */}
        <div className="p-4 border-t border-border space-y-3">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase font-medium mb-1.5 tracking-wide">Language</div>
            <div className="flex gap-1">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setSettings({ language: l.code })}
                  className={`flex-1 py-1 text-xs rounded-md font-medium transition-colors ${
                    language === l.code
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-green-500 animate-pulse" />
            {t(lang, 'systemOnline')}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-background">
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>
      </main>
    </div>
  );
}
