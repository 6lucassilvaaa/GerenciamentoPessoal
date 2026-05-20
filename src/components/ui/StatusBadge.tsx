import React from 'react';
import { TaskStatus, Priority } from '@/lib/data';

interface StatusBadgeProps {
  status: TaskStatus;
}

interface PriorityBadgeProps {
  priority: Priority;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const map: Record<TaskStatus, { label: string; className: string }> = {
    pendente: { label: 'Pendente', className: 'badge-pending' },
    em_andamento: { label: 'Em Andamento', className: 'badge-progress' },
    concluída: { label: 'Concluída', className: 'badge-completed' },
    atrasada: { label: 'Atrasada', className: 'badge-overdue' },
  };
  const { label, className } = map[status];
  return <span className={className}>{label}</span>;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const map: Record<Priority, { label: string; className: string }> = {
    alta: { label: '↑ Alta', className: 'badge-high' },
    média: { label: '→ Média', className: 'badge-medium' },
    baixa: { label: '↓ Baixa', className: 'badge-low' },
  };
  const { label, className } = map[priority];
  return <span className={className}>{label}</span>;
}