'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  LayoutDashboard,
  Database,
  Layers,
  Code2,
  Monitor,
  Network,
  Users,
  GitMerge,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  X,
  CreditCard,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  pendingCounts: Record<string, number>;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const subjectIconMap: Record<string, React.ReactNode> = {
  'banco-de-dados': <Database size={18} />,
  'engenharia-de-software': <Layers size={18} />,
  'linguagem-de-programacao': <Code2 size={18} />,
  'front-end': <Monitor size={18} />,
  'redes': <Network size={18} />,
  'projeto-de-extensao': <Users size={18} />,
  'projeto-integrador': <GitMerge size={18} />,
};

export default function Sidebar({ pendingCounts, mobileOpen, onMobileClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const mainNav: NavItem[] = [
    {
      id: 'nav-dashboard',
      label: 'Dashboard',
      href: '/',
      icon: <LayoutDashboard size={18} />,
    },
    {
      id: 'nav-subscriptions',
      label: 'Assinaturas',
      href: '/subscriptions',
      icon: <CreditCard size={18} />,
    },
  ];

  const subjectNav: NavItem[] = [
    { id: 'nav-bd', label: 'Banco de Dados', href: '/subject-task-board?subject=banco-de-dados', icon: subjectIconMap['banco-de-dados'], badge: pendingCounts['banco-de-dados'] },
    { id: 'nav-es', label: 'Eng. de Software', href: '/subject-task-board?subject=engenharia-de-software', icon: subjectIconMap['engenharia-de-software'], badge: pendingCounts['engenharia-de-software'] },
    { id: 'nav-lp', label: 'Ling. de Programação', href: '/subject-task-board?subject=linguagem-de-programacao', icon: subjectIconMap['linguagem-de-programacao'], badge: pendingCounts['linguagem-de-programacao'] },
    { id: 'nav-fe', label: 'Front-End', href: '/subject-task-board?subject=front-end', icon: subjectIconMap['front-end'], badge: pendingCounts['front-end'] },
    { id: 'nav-rd', label: 'Redes', href: '/subject-task-board?subject=redes', icon: subjectIconMap['redes'], badge: pendingCounts['redes'] },
    { id: 'nav-pe', label: 'Proj. de Extensão', href: '/subject-task-board?subject=projeto-de-extensao', icon: subjectIconMap['projeto-de-extensao'], badge: pendingCounts['projeto-de-extensao'] },
    { id: 'nav-pi', label: 'Proj. Integrador', href: '/subject-task-board?subject=projeto-integrador', icon: subjectIconMap['projeto-integrador'], badge: pendingCounts['projeto-integrador'] },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    const base = href.split('?')[0];
    const param = href.split('subject=')[1];
    if (pathname.startsWith(base)) {
      return searchParams.get('subject') === param;
    }
    return false;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center h-16 px-4 border-b border-border ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <AppLogo size={32} />
          {!collapsed && (
            <span className="font-bold text-base text-foreground truncate">AcadManager</span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {/* Main */}
        {mainNav.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            onClick={onMobileClose}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative
              ${isActive(item.href)
                ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:bg-muted hover:text-foreground'
              }
              ${collapsed ? 'justify-center' : ''}
            `}
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="truncate">{item.label}</span>}
            {collapsed && (
              <span className="absolute left-full ml-2 px-2 py-1 bg-foreground text-background text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity duration-150">
                {item.label}
              </span>
            )}
          </Link>
        ))}

        {/* Subjects section */}
        <div className={`pt-4 pb-1 ${collapsed ? 'hidden' : ''}`}>
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Matérias</p>
        </div>
        {collapsed && <div className="my-2 border-t border-border" />}

        {subjectNav.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            onClick={onMobileClose}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative
              ${isActive(item.href)
                ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:bg-muted hover:text-foreground'
              }
              ${collapsed ? 'justify-center' : ''}
            `}
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && (
              <>
                <span className="truncate flex-1">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </>
            )}
            {collapsed && (
              <>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
                )}
                <span className="absolute left-full ml-2 px-2 py-1 bg-foreground text-background text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity duration-150">
                  {item.label} {item.badge && item.badge > 0 ? `(${item.badge})` : ''}
                </span>
              </>
            )}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className={`p-4 border-t border-border ${collapsed ? 'flex justify-center' : ''}`}>
        {!collapsed && (
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <BookOpen size={16} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">Meu Semestre</p>
              <p className="text-xs text-muted-foreground">2026.1</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <BookOpen size={16} className="text-primary" />
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150 z-10"
        aria-label={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col relative bg-card border-r border-border sidebar-transition shrink-0
          ${collapsed ? 'w-16' : 'w-60'}
        `}
        style={{ minHeight: '100vh' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-foreground/20 backdrop-blur-sm fade-in"
            onClick={onMobileClose}
          />
          <aside className="absolute left-0 top-0 h-full w-64 bg-card border-r border-border shadow-modal slide-up flex flex-col relative">
            <button
              onClick={onMobileClose}
              className="absolute top-4 right-4 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Fechar menu"
            >
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}