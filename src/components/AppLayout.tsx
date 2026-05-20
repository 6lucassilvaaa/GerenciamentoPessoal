'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { SUBJECTS } from '@/lib/data';
import { supabase, subjectTableMap } from '@/lib/supabase';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

// Cache em memória de módulo — sobrevive a re-renderizações e navegações
// client-side, sendo invalidado apenas no reload completo da página.
let cachedCounts: Record<string, number> | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 60_000; // 1 minuto

export default function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCounts, setPendingCounts] = useState<Record<string, number>>(
    cachedCounts ?? {}
  );
  const fetchedRef = useRef(false);

  useEffect(() => {
    const now = Date.now();

    // Usa o cache se ainda estiver válido
    if (cachedCounts && now - cacheTimestamp < CACHE_TTL_MS) {
      setPendingCounts(cachedCounts);
      return;
    }

    // Evita duplo-fetch em StrictMode (React 19 monta duas vezes em dev)
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    async function fetchCounts() {
      const results = await Promise.all(
        SUBJECTS.map(async (subject) => {
          const table = subjectTableMap[subject.id];
          const { count } = await supabase
            .from(table)
            .select('id', { count: 'exact', head: true })
            .in('status', ['pendente', 'em_andamento', 'atrasada']);
          return { id: subject.id, count: count ?? 0 };
        })
      );

      const map: Record<string, number> = {};
      results.forEach(({ id, count }) => {
        map[id] = count;
      });

      // Atualiza cache de módulo
      cachedCounts = map;
      cacheTimestamp = Date.now();
      setPendingCounts(map);
    }

    fetchCounts();
  }, []);

  return (
    <div className="flex min-h-screen bg-background">
      {/*
        Suspense obrigatório: Sidebar usa useSearchParams() internamente.
        O Next.js 15 exige um boundary ao redor de qualquer componente que
        chame hooks de navegação client-side durante o pré-render estático.
      */}
      <Suspense fallback={
        <aside className="hidden lg:flex w-60 shrink-0 bg-card border-r border-border" style={{ minHeight: '100vh' }} />
      }>
        <Sidebar
          pendingCounts={pendingCounts}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />
      </Suspense>
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onMenuClick={() => setMobileOpen(true)}
          title={title}
          subtitle={subtitle}
        />
        <main className="flex-1 p-4 lg:p-6 xl:p-8 max-w-screen-2xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
