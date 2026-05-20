'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import DashboardKPIs from '@/app/components/DashboardKPIs';
import SubjectProgressList from '@/app/components/SubjectProgressList';
import UpcomingDeadlines from '@/app/components/UpcomingDeadlines';
import RecentActivity from '@/app/components/RecentActivity';
import { Task, SUBJECTS } from '@/lib/data';
import { supabase, subjectTableMap } from '@/lib/supabase';
import dynamic from 'next/dynamic';

const TasksPerSubjectChart = dynamic(() => import('@/app/components/TasksPerSubjectChart'), { ssr: false });
const CompletionRateChart = dynamic(() => import('@/app/components/CompletionRateChart'), { ssr: false });

function rowToTask(row: Record<string, unknown>, subjectId: string): Task {
  return {
    id: row.id as string,
    subjectId,
    title: row.title as string,
    description: (row.description as string) ?? '',
    priority: row.priority as Task['priority'],
    status: row.status as Task['status'],
    dueDate: (row.due_date as string).slice(0, 10),
    createdAt: row.created_at as string,
    attachmentFiles: (row.attachment_files as Task['attachmentFiles']) ?? [],
    attachmentLinks: (row.attachment_links as Task['attachmentLinks']) ?? [],
    attachmentImages: (row.attachment_images as Task['attachmentImages']) ?? [],
    tags: (row.tags as string[]) ?? [],
  };
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllTasks() {
      const results = await Promise.all(
        SUBJECTS.map(async (subject) => {
          const table = subjectTableMap[subject.id];
          const { data } = await supabase.from(table).select('*');
          return (data ?? []).map((row) => rowToTask(row as Record<string, unknown>, subject.id));
        })
      );
      setTasks(results.flat());
      setLoading(false);
    }
    fetchAllTasks();
  }, []);

  return (
    <AppLayout title="Dashboard" subtitle="Visão geral do semestre 2026.1">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bom dia 👋</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Aqui está o resumo do seu semestre acadêmico.</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted rounded-xl text-xs text-muted-foreground">
            {loading ? (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            )}
            <span>{loading ? 'Carregando...' : 'Atualizado agora'}</span>
          </div>
        </div>

        <DashboardKPIs tasks={tasks} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <TasksPerSubjectChart tasks={tasks} />
          </div>
          <div className="lg:col-span-1">
            <CompletionRateChart tasks={tasks} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <div className="lg:col-span-1 xl:col-span-2">
            <SubjectProgressList tasks={tasks} />
          </div>
          <div className="lg:col-span-1 xl:col-span-1">
            <UpcomingDeadlines tasks={tasks} />
          </div>
          <div className="lg:col-span-1 xl:col-span-2">
            <RecentActivity tasks={tasks} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
