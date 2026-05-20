import React from 'react';
import { Task, SUBJECTS } from '@/lib/data';
import { CheckCircle2, PlusCircle, Clock, AlertTriangle } from 'lucide-react';

interface RecentActivityProps {
  tasks: Task[];
}

const subjectColorMap: Record<string, string> = {
  'banco-de-dados': 'bg-violet-900/40 text-violet-300',
  'engenharia-de-software': 'bg-blue-900/40 text-blue-300',
  'linguagem-de-programacao': 'bg-emerald-900/40 text-emerald-300',
  'front-end': 'bg-amber-900/40 text-amber-300',
  'redes': 'bg-red-900/40 text-red-300',
  'projeto-de-extensao': 'bg-cyan-900/40 text-cyan-300',
  'projeto-integrador': 'bg-purple-900/40 text-purple-300',
};

export default function RecentActivity({ tasks }: RecentActivityProps) {
  // Sort by createdAt descending, take last 7
  const recent = [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 7);

  const getActivityIcon = (status: string) => {
    if (status === 'concluída') return <CheckCircle2 size={14} className="text-emerald-400" />;
    if (status === 'atrasada') return <AlertTriangle size={14} className="text-red-400" />;
    if (status === 'em_andamento') return <Clock size={14} className="text-blue-400" />;
    return <PlusCircle size={14} className="text-primary" />;
  };

  const getActivityLabel = (status: string) => {
    if (status === 'concluída') return 'Concluída';
    if (status === 'atrasada') return 'Atrasada';
    if (status === 'em_andamento') return 'Em andamento';
    return 'Adicionada';
  };

  function formatCreatedAt(dateStr: string): string {
    const parts = dateStr.split('T')[0].split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}`;
  }

  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-foreground">Atividade Recente</h2>
        <span className="text-xs text-muted-foreground">Últimas {recent.length} tarefas</span>
      </div>
      <div className="space-y-3">
        {recent.map((task) => {
          const subject = SUBJECTS.find((s) => s.id === task.subjectId);
          const subjectColor = subjectColorMap[task.subjectId] ?? 'bg-secondary text-secondary-foreground';
          return (
            <div key={`activity-${task.id}`} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                {getActivityIcon(task.status)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground leading-snug truncate">{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${subjectColor}`}>
                    {subject?.shortName}
                  </span>
                  <span className="text-xs text-muted-foreground">{getActivityLabel(task.status)}</span>
                  <span className="text-xs text-muted-foreground">· {formatCreatedAt(task.createdAt)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}