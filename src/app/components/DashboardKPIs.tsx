import React from 'react';
import { Task } from '@/lib/data';
import { CheckCircle2, Clock, AlertTriangle, BookOpen } from 'lucide-react';

interface DashboardKPIsProps {
  tasks: Task[];
}

export default function DashboardKPIs({ tasks }: DashboardKPIsProps) {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'pendente').length;
  const inProgress = tasks.filter((t) => t.status === 'em_andamento').length;
  const completed = tasks.filter((t) => t.status === 'concluída').length;
  const overdue = tasks.filter((t) => t.status === 'atrasada').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Hero: Total Tasks */}
      <div className="card-base p-5 card-hover col-span-1 sm:col-span-2 xl:col-span-1 bg-gradient-to-br from-primary/10 to-secondary border-primary/30">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total de Tarefas</p>
            <p className="text-4xl font-extrabold text-foreground tabular-nums">{total}</p>
            <p className="text-sm text-muted-foreground mt-1">{completionRate}% concluídas</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <BookOpen size={20} className="text-primary" />
          </div>
        </div>
        <div className="mt-4">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full progress-bar-fill"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pending */}
      <div className="card-base p-5 card-hover bg-amber-950/40 border-amber-800/50">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">Pendentes</p>
            <p className="text-3xl font-extrabold text-amber-300 tabular-nums">{pending}</p>
            <p className="text-sm text-amber-400/80 mt-1">{inProgress} em andamento</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-900/50 flex items-center justify-center">
            <Clock size={20} className="text-amber-400" />
          </div>
        </div>
      </div>

      {/* Completed */}
      <div className="card-base p-5 card-hover bg-emerald-950/40 border-emerald-800/50">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Concluídas</p>
            <p className="text-3xl font-extrabold text-emerald-300 tabular-nums">{completed}</p>
            <p className="text-sm text-emerald-400/80 mt-1">de {total} tarefas</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-900/50 flex items-center justify-center">
            <CheckCircle2 size={20} className="text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Overdue */}
      <div className={`card-base p-5 card-hover ${overdue > 0 ? 'bg-red-950/40 border-red-800/50' : 'bg-muted border-border'}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${overdue > 0 ? 'text-red-400' : 'text-muted-foreground'}`}>Atrasadas</p>
            <p className={`text-3xl font-extrabold tabular-nums ${overdue > 0 ? 'text-red-300' : 'text-muted-foreground'}`}>{overdue}</p>
            <p className={`text-sm mt-1 ${overdue > 0 ? 'text-red-400/80' : 'text-muted-foreground'}`}>
              {overdue > 0 ? 'Atenção necessária' : 'Tudo em dia'}
            </p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${overdue > 0 ? 'bg-red-900/50' : 'bg-muted'}`}>
            <AlertTriangle size={20} className={overdue > 0 ? 'text-red-400' : 'text-muted-foreground'} />
          </div>
        </div>
        {overdue > 0 && (
          <div className="mt-3 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-red-400 font-medium">Requer atenção imediata</span>
          </div>
        )}
      </div>
    </div>
  );
}