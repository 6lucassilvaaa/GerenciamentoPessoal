'use client';

import React, { useState } from 'react';
import { Task } from '@/lib/data';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { Paperclip, Link2, Image, Calendar, ChevronDown, ChevronUp, Pencil, Trash2, CheckCircle2,  } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Task['status']) => void;
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

const statusCycleMap: Record<Task['status'], Task['status']> = {
  pendente: 'em_andamento',
  em_andamento: 'concluída',
  concluída: 'pendente',
  atrasada: 'em_andamento',
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const days = getDaysUntil(task.dueDate);
  const isOverdue = task.status === 'atrasada' || (days < 0 && task.status !== 'concluída');
  const hasFiles = task.attachmentFiles.length > 0;
  const hasLinks = task.attachmentLinks.length > 0;
  const hasImages = task.attachmentImages.length > 0;
  const totalAttachments = task.attachmentFiles.length + task.attachmentLinks.length + task.attachmentImages.length;

  return (
    <div
      className={`card-base card-hover flex flex-col overflow-hidden transition-all duration-200
        ${task.status === 'concluída' ? 'opacity-75' : ''}
        ${isOverdue ? 'border-red-800/60 bg-red-950/20' : ''}
      `}
    >
      {/* Card Header */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            <button
              onClick={() => onStatusChange(task.id, statusCycleMap[task.status])}
              className="mt-0.5 shrink-0 transition-transform duration-150 hover:scale-110"
              title={`Marcar como ${statusCycleMap[task.status]}`}
            >
              {task.status === 'concluída' ? (
                <CheckCircle2 size={18} className="text-emerald-500" />
              ) : (
                <div className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center
                  ${isOverdue ? 'border-red-400' : task.status === 'em_andamento' ? 'border-blue-400' : 'border-muted-foreground'}
                `}>
                  {task.status === 'em_andamento' && (
                    <div className="w-2 h-2 rounded-full bg-blue-400" />
                  )}
                </div>
              )}
            </button>
            <h3 className={`text-sm font-semibold text-foreground leading-snug ${task.status === 'concluída' ? 'line-through text-muted-foreground' : ''}`}>
              {task.title}
            </h3>
          </div>
          {/* Actions — visible on hover */}
          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors duration-150"
              title="Editar tarefa"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-900/30 transition-colors duration-150"
              title="Excluir tarefa — esta ação não pode ser desfeita"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3 pl-7">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        {/* Description preview */}
        {task.description && (
          <p className={`text-xs text-muted-foreground leading-relaxed pl-7 ${expanded ? '' : 'line-clamp-2'}`}>
            {task.description}
          </p>
        )}
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-4 pb-3 space-y-3 slide-up">
          {/* Tags */}
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pl-7">
              {task.tags.map((tag) => (
                <span key={`tag-${task.id}-${tag}`} className="text-xs px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full font-medium">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Attachments */}
          {hasFiles && (
            <div className="pl-7">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Arquivos</p>
              <div className="space-y-1">
                {task.attachmentFiles.map((file) => (
                  <a
                    key={`file-${file.id}`}
                    href={file.url}
                    className="flex items-center gap-2 text-xs text-primary hover:underline p-1.5 rounded-lg hover:bg-primary/5 transition-colors"
                  >
                    <Paperclip size={12} />
                    <span className="truncate">{file.name}</span>
                    <span className="text-muted-foreground shrink-0">({Math.round(file.size / 1024)}KB)</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {hasLinks && (
            <div className="pl-7">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Links</p>
              <div className="space-y-1">
                {task.attachmentLinks.map((link) => (
                  <a
                    key={`link-${link.id}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-primary hover:underline p-1.5 rounded-lg hover:bg-primary/5 transition-colors"
                  >
                    <Link2 size={12} />
                    <span className="truncate">{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {hasImages && (
            <div className="pl-7">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Imagens</p>
              <div className="flex flex-wrap gap-2">
                {task.attachmentImages.map((img) => (
                  <a key={`img-${img.id}`} href={img.url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={img.url}
                      alt={img.name}
                      className="w-20 h-14 object-cover rounded-lg border border-border hover:opacity-80 transition-opacity"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Card Footer */}
      <div className="px-4 py-2.5 border-t border-border bg-muted/30 flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1.5">
          <Calendar size={12} className={`${isOverdue ? 'text-red-500' : 'text-muted-foreground'}`} />
          <span className={`text-xs font-medium tabular-nums ${isOverdue ? 'text-red-600' : days <= 2 && task.status !== 'concluída' ? 'text-amber-600' : 'text-muted-foreground'}`}>
            {formatDate(task.dueDate)}
            {task.status !== 'concluída' && (
              <span className="ml-1">
                {isOverdue
                  ? `(${Math.abs(days)}d atrasada)`
                  : days === 0
                  ? '(hoje)'
                  : days === 1
                  ? '(amanhã)'
                  : days <= 7
                  ? `(${days}d)`
                  : ''}
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {totalAttachments > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {hasFiles && (
                <span className="flex items-center gap-0.5">
                  <Paperclip size={11} />
                  <span className="tabular-nums">{task.attachmentFiles.length}</span>
                </span>
              )}
              {hasLinks && (
                <span className="flex items-center gap-0.5">
                  <Link2 size={11} />
                  <span className="tabular-nums">{task.attachmentLinks.length}</span>
                </span>
              )}
              {hasImages && (
                <span className="flex items-center gap-0.5">
                  <Image size={11} />
                  <span className="tabular-nums">{task.attachmentImages.length}</span>
                </span>
              )}
            </div>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors duration-150 px-1.5 py-1 rounded-lg hover:bg-muted"
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            <span>{expanded ? 'Menos' : 'Mais'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}