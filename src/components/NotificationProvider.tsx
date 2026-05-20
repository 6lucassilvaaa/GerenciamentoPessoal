'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { supabase, subjectTableMap } from '@/lib/supabase';
import { SUBJECTS } from '@/lib/data';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function daysUntil(dateStr: string): number {
  if (!dateStr) return 0;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  // Parse date string treating it as local time to avoid timezone shifts
  const [year, month, day] = dateStr.split('T')[0].split('-').map(Number);
  const target = new Date(year, month - 1, day);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function NotificationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let cancelled = false;

    async function checkDeadlines() {
      console.log('NotificationProvider: checking deadlines...');
      const now = new Date();
      const sevenDaysFromNow = new Date(now.getTime() + SEVEN_DAYS_MS);

      // -- Tarefas --
      const taskPromises = SUBJECTS.map(async (subject) => {
        const table = subjectTableMap[subject.id];
        const { data, error } = await supabase
          .from(table)
          .select('id, title, due_date, status')
          .neq('status', 'concluída')
          .lte('due_date', sevenDaysFromNow.toISOString().slice(0, 10))
          .gte('due_date', now.toISOString().slice(0, 10));
        
        if (error) {
          console.error(`NotificationProvider: error fetching ${table}:`, error);
        }
        return (data ?? []).map((t: { id: string; title: string; due_date: string; status: string }) => ({
          ...t,
          subjectName: subject.name,
        }));
      });

      const taskResults = await Promise.all(taskPromises);
      const upcomingTasks = taskResults.flat();
      console.log('NotificationProvider: upcoming tasks:', upcomingTasks);

      // -- Assinaturas --
      const { data: subs, error: subError } = await supabase
        .from('subscriptions')
        .select('id, name, next_billing_date')
        .eq('active', true)
        .lte('next_billing_date', sevenDaysFromNow.toISOString())
        .gte('next_billing_date', now.toISOString());

      if (subError) {
        console.error('NotificationProvider: error fetching subscriptions:', subError);
      }
      console.log('NotificationProvider: subscriptions:', subs);

      if (cancelled) {
        console.log('NotificationProvider: check cancelled');
        return;
      }

      // Dispara toasts para tarefas
      upcomingTasks.forEach((task) => {
        if (!task.due_date) return;
        const days = daysUntil(task.due_date);
        
        // Skip tasks that are already late (negative days) if we only want upcoming
        if (days < 0) return;

        const label =
          days === 0
            ? 'vence hoje'
            : days === 1
            ? 'vence amanhã'
            : `vence em ${days} dia${days > 1 ? 's' : ''}`;

        console.log(`NotificationProvider: triggering toast for task "${task.title}"`);
        toast.warning(`📚 ${task.subjectName}: "${task.title}" — ${label}`, {
          duration: 8000,
          id: `task-deadline-${task.id}`,
        });
      });

      // Dispara toasts para assinaturas
      (subs ?? []).forEach((sub: { id: string; name: string; next_billing_date: string }) => {
        if (!sub.next_billing_date) return;
        const days = daysUntil(sub.next_billing_date.slice(0, 10));
        
        if (days < 0) return;

        const label =
          days === 0
            ? 'vence hoje'
            : days === 1
            ? 'vence amanhã'
            : `vence em ${days} dia${days > 1 ? 's' : ''}`;

        console.log(`NotificationProvider: triggering toast for subscription "${sub.name}"`);
        toast.warning(`💳 Assinatura "${sub.name}" — ${label}`, {
          duration: 8000,
          id: `sub-deadline-${sub.id}`,
        });
      });
    }

    // Pequeno delay para não bloquear o render inicial
    const timer = setTimeout(checkDeadlines, 1500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return <>{children}</>;
}
