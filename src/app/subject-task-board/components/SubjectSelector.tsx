'use client';

import React from 'react';
import { Subject } from '@/lib/data';
import { Database, Layers, Code2, Monitor, Network, Users, GitMerge } from 'lucide-react';

interface SubjectSelectorProps {
  subjects: Subject[];
  selectedId: string;
  onSelect: (id: string) => void;
  taskCounts: Record<string, { total: number; pending: number; completed: number; overdue: number }>;
}

const iconMap: Record<string, React.ReactNode> = {
  'banco-de-dados': <Database size={16} />,
  'engenharia-de-software': <Layers size={16} />,
  'linguagem-de-programacao': <Code2 size={16} />,
  'front-end': <Monitor size={16} />,
  'redes': <Network size={16} />,
  'projeto-de-extensao': <Users size={16} />,
  'projeto-integrador': <GitMerge size={16} />,
};

const subjectColorMap: Record<string, { text: string; bg: string; activeBg: string; activeBorder: string }> = {
  'banco-de-dados': { text: 'text-violet-400', bg: 'bg-violet-900/40', activeBg: 'bg-violet-900/30', activeBorder: 'border-violet-500' },
  'engenharia-de-software': { text: 'text-blue-400', bg: 'bg-blue-900/40', activeBg: 'bg-blue-900/30', activeBorder: 'border-blue-500' },
  'linguagem-de-programacao': { text: 'text-emerald-400', bg: 'bg-emerald-900/40', activeBg: 'bg-emerald-900/30', activeBorder: 'border-emerald-500' },
  'front-end': { text: 'text-amber-400', bg: 'bg-amber-900/40', activeBg: 'bg-amber-900/30', activeBorder: 'border-amber-500' },
  'redes': { text: 'text-red-400', bg: 'bg-red-900/40', activeBg: 'bg-red-900/30', activeBorder: 'border-red-500' },
  'projeto-de-extensao': { text: 'text-cyan-400', bg: 'bg-cyan-900/40', activeBg: 'bg-cyan-900/30', activeBorder: 'border-cyan-500' },
  'projeto-integrador': { text: 'text-purple-400', bg: 'bg-purple-900/40', activeBg: 'bg-purple-900/30', activeBorder: 'border-purple-500' },
};

export default function SubjectSelector({ subjects, selectedId, onSelect, taskCounts }: SubjectSelectorProps) {
  return (
    <div className="card-base p-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">Matérias</p>
      <div className="space-y-1">
        {subjects.map((subject) => {
          const counts = taskCounts[subject.id] ?? { total: 0, pending: 0, completed: 0, overdue: 0 };
          const isSelected = selectedId === subject.id;
          const colors = subjectColorMap[subject.id];

          return (
            <button
              key={`selector-${subject.id}`}
              onClick={() => onSelect(subject.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left
                ${isSelected
                  ? `${colors.activeBg} ${colors.text} border ${colors.activeBorder}`
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                }
              `}
            >
              <div className={`w-7 h-7 rounded-lg ${colors.bg} flex items-center justify-center shrink-0`}>
                <span className={colors.text}>{iconMap[subject.id]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm leading-tight">{subject.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                  {counts.completed}/{counts.total} concluídas
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                {counts.overdue > 0 && (
                  <span className="text-xs font-bold text-red-400 bg-red-900/40 border border-red-700/50 px-1.5 py-0.5 rounded-full tabular-nums">
                    {counts.overdue}↑
                  </span>
                )}
                {counts.pending > 0 && counts.overdue === 0 && (
                  <span className="text-xs font-semibold text-amber-400 bg-amber-900/40 border border-amber-700/50 px-1.5 py-0.5 rounded-full tabular-nums">
                    {counts.pending}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}