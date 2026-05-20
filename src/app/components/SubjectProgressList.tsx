import React from 'react';
import Link from 'next/link';
import { Task, SUBJECTS } from '@/lib/data';
import { ChevronRight } from 'lucide-react';

interface SubjectProgressListProps {
  tasks: Task[];
}

const subjectColorMap: Record<string, string> = {
  'banco-de-dados': 'bg-violet-500',
  'engenharia-de-software': 'bg-blue-500',
  'linguagem-de-programacao': 'bg-emerald-500',
  'front-end': 'bg-amber-500',
  'redes': 'bg-red-500',
  'projeto-de-extensao': 'bg-cyan-500',
  'projeto-integrador': 'bg-purple-500',
};

const subjectTextColorMap: Record<string, string> = {
  'banco-de-dados': 'text-violet-400',
  'engenharia-de-software': 'text-blue-400',
  'linguagem-de-programacao': 'text-emerald-400',
  'front-end': 'text-amber-400',
  'redes': 'text-red-400',
  'projeto-de-extensao': 'text-cyan-400',
  'projeto-integrador': 'text-purple-400',
};

const subjectBgMap: Record<string, string> = {
  'banco-de-dados': 'bg-violet-900/40',
  'engenharia-de-software': 'bg-blue-900/40',
  'linguagem-de-programacao': 'bg-emerald-900/40',
  'front-end': 'bg-amber-900/40',
  'redes': 'bg-red-900/40',
  'projeto-de-extensao': 'bg-cyan-900/40',
  'projeto-integrador': 'bg-purple-900/40',
};

export default function SubjectProgressList({ tasks }: SubjectProgressListProps) {
  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-foreground">Progresso por Matéria</h2>
        <span className="text-xs text-muted-foreground">7 matérias</span>
      </div>
      <div className="space-y-3">
        {SUBJECTS.map((subject) => {
          const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
          const total = subjectTasks.length;
          const completed = subjectTasks.filter((t) => t.status === 'concluída').length;
          const overdue = subjectTasks.filter((t) => t.status === 'atrasada').length;
          const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
          const barColor = subjectColorMap[subject.id] ?? 'bg-primary';
          const textColor = subjectTextColorMap[subject.id] ?? 'text-primary';
          const bgColor = subjectBgMap[subject.id] ?? 'bg-secondary';

          return (
            <Link
              key={`progress-${subject.id}`}
              href={`/subject-task-board?subject=${subject.id}`}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors duration-150 group"
            >
              <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center shrink-0`}>
                <span className={`text-xs font-bold ${textColor}`}>{subject.shortName}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-medium text-foreground truncate">{subject.name}</p>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {overdue > 0 && (
                      <span className="text-xs font-semibold text-red-400 bg-red-900/40 px-1.5 py-0.5 rounded-full border border-red-700/50">
                        {overdue} atrasada{overdue > 1 ? 's' : ''}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-muted-foreground tabular-nums">{rate}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full progress-bar-fill`}
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                    {completed}/{total}
                  </span>
                </div>
              </div>
              <ChevronRight size={14} className="text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}