'use client';

import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';

interface TopbarProps {
  onMenuClick: () => void;
  title?: string;
  subtitle?: string;
}

export default function Topbar({ onMenuClick, title, subtitle }: TopbarProps) {
  return (
    <header className="h-16 bg-card border-b border-border flex items-center px-4 gap-4 sticky top-0 z-30">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150"
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>

      {/* Mobile logo */}
      <div className="lg:hidden flex items-center gap-2">
        <AppLogo size={28} />
        <span className="font-bold text-sm text-foreground">AcadManager</span>
      </div>

      {/* Page title — desktop */}
      {title && (
        <div className="hidden lg:block">
          <h1 className="text-lg font-semibold text-foreground leading-tight">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      )}

      <div className="flex-1" />

      {/* Search hint */}
      <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-muted rounded-xl text-sm text-muted-foreground cursor-pointer hover:bg-border transition-colors duration-150 select-none">
        <Search size={14} />
        <span>Buscar tarefas...</span>
        <kbd className="ml-2 px-1.5 py-0.5 bg-card border border-border rounded text-xs font-mono">⌘K</kbd>
      </div>

      {/* Notifications */}
      <button className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150">
        <Bell size={18} />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
      </button>
    </header>
  );
}