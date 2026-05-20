import React from 'react';
import Link from 'next/link';
import { Task, SUBJECTS } from '@/lib/data';
import { Calendar, AlertCircle } from 'lucide-react';

interface UpcomingDeadlinesProps {
  tasks: Task[];
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getDaysUntil(dateStr: string): number {
  const today = new Date('2026-05-19');
  const due = new Date(dateStr);
  const diff = due.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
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

export default function UpcomingDeadlines({ tasks }: UpcomingDeadlinesProps) {
  const upcoming = tasks
    .filter((t) => t.status !== 'concluída')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 6);

  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-foreground">Próximos Prazos</h2>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar size={12} />
          <span>Ordenado por data</span>
        </div>
      </div>

      {upcoming.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-10 h-10 rounded-xl bg-emerald-900/40 flex items-center justify-center mb-3">
            <Calendar size={20} className="text-emerald-400" />
          </div>
          <p className="text-sm font-semibold text-foreground">Nenhum prazo pendente</p>
          <p className="text-xs text-muted-foreground mt-1">Todas as tarefas estão em dia.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {upcoming.map((task) => {
            const days = getDaysUntil(task.dueDate);
            const subject = SUBJECTS.find((s) => s.id === task.subjectId);
            const subjectColor = subjectColorMap[task.subjectId] ?? 'bg-secondary text-secondary-foreground';
            const isOverdue = days < 0;
            const isUrgent = days >= 0 && days <= 2;

            return (
              <Link
                key={`deadline-${task.id}`}
                href={`/subject-task-board?subject=${task.subjectId}`}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors duration-150 group"
              >
                {isOverdue || isUrgent ? (
                  <AlertCircle size={16} className={`mt-0.5 shrink-0 ${isOverdue ? 'text-red-400' : 'text-amber-400'}`} />
                ) : (
                  <Calendar size={16} className="mt-0.5 text-muted-foreground shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${subjectColor}`}>
                      {subject?.shortName}
                    </span>
                    <span className={`text-xs font-medium ${isOverdue ? 'text-red-400' : isUrgent ? 'text-amber-400' : 'text-muted-foreground'}`}>
                      {isOverdue
                        ? `${Math.abs(days)} dia${Math.abs(days) > 1 ? 's' : ''} atrasada`
                        : days === 0
                        ? 'Vence hoje'
                        : days === 1
                        ? 'Vence amanhã'
                        : `${formatDate(task.dueDate)}`}
                    </span>
                  </div>
                </div>
                {isOverdue && (
                  <span className="shrink-0 w-2 h-2 rounded-full bg-red-500 mt-1.5 animate-pulse" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}