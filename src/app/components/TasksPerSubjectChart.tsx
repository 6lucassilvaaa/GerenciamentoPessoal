'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Task, SUBJECTS } from '@/lib/data';

interface TasksPerSubjectChartProps {
  tasks: Task[];
}

const subjectColors: Record<string, string> = {
  'banco-de-dados': '#7C3AED',
  'engenharia-de-software': '#2563EB',
  'linguagem-de-programacao': '#059669',
  'front-end': '#D97706',
  'redes': '#DC2626',
  'projeto-de-extensao': '#0891B2',
  'projeto-integrador': '#9333EA',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { name: string; total: number; completed: number; pending: number; overdue: number } }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-xl shadow-card px-4 py-3 text-sm">
      <p className="font-semibold text-foreground mb-2">{data.name}</p>
      <div className="space-y-1">
        <div className="flex justify-between gap-6">
          <span className="text-muted-foreground">Total</span>
          <span className="font-semibold text-foreground tabular-nums">{data.total}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-emerald-400">Concluídas</span>
          <span className="font-semibold text-emerald-400 tabular-nums">{data.completed}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-amber-400">Pendentes</span>
          <span className="font-semibold text-amber-400 tabular-nums">{data.pending}</span>
        </div>
        {data.overdue > 0 && (
          <div className="flex justify-between gap-6">
            <span className="text-red-400">Atrasadas</span>
            <span className="font-semibold text-red-400 tabular-nums">{data.overdue}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TasksPerSubjectChart({ tasks }: TasksPerSubjectChartProps) {
  const data = SUBJECTS.map((subject) => {
    const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
    return {
      name: subject.shortName,
      fullName: subject.name,
      total: subjectTasks.length,
      completed: subjectTasks.filter((t) => t.status === 'concluída').length,
      pending: subjectTasks.filter((t) => t.status === 'pendente').length,
      overdue: subjectTasks.filter((t) => t.status === 'atrasada').length,
    };
  });

  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-foreground">Tarefas por Matéria</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Distribuição total de tarefas</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
            Concluídas
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
            Pendentes
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={28}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)', fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', radius: 4 }} />
          <Bar dataKey="total" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={`cell-${entry.name}`}
                fill={subjectColors[SUBJECTS.find((s) => s.shortName === entry.name)?.id ?? ''] ?? 'var(--primary)'}
                opacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}