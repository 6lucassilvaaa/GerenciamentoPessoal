'use client';

import React from 'react';
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Task } from '@/lib/data';

interface CompletionRateChartProps {
  tasks: Task[];
}

export default function CompletionRateChart({ tasks }: CompletionRateChartProps) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'concluída').length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const data = [
    { name: 'Progresso', value: rate, fill: 'var(--primary)' },
  ];

  return (
    <div className="card-base p-5 flex flex-col items-center justify-center">
      <h2 className="text-base font-semibold text-foreground self-start mb-3">Taxa de Conclusão</h2>
      <div className="relative w-full" style={{ height: 180 }}>
        <ResponsiveContainer width="100%" height={180}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="60%"
            outerRadius="85%"
            startAngle={90}
            endAngle={-270}
            data={data}
          >
            <RadialBar
              dataKey="value"
              cornerRadius={8}
              background={{ fill: 'var(--muted)' }}
            />
            <Tooltip
              content={() => null}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-extrabold text-foreground tabular-nums">{rate}%</span>
          <span className="text-xs text-muted-foreground mt-0.5">concluído</span>
        </div>
      </div>
      <div className="w-full grid grid-cols-3 gap-2 mt-2">
        <div className="text-center">
          <p className="text-lg font-bold text-emerald-400 tabular-nums">{completed}</p>
          <p className="text-xs text-muted-foreground">Concluídas</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-amber-400 tabular-nums">
            {tasks.filter((t) => t.status === 'pendente' || t.status === 'em_andamento').length}
          </p>
          <p className="text-xs text-muted-foreground">Em aberto</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-red-400 tabular-nums">
            {tasks.filter((t) => t.status === 'atrasada').length}
          </p>
          <p className="text-xs text-muted-foreground">Atrasadas</p>
        </div>
      </div>
    </div>
  );
}