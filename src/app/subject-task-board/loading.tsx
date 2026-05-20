import React from 'react';
import AppLayout from '@/components/AppLayout';

// Barra de skeleton reutilizável
function Bone({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-xl bg-muted/60 ${className}`} />
  );
}

// Skeleton de um card de tarefa
function TaskCardSkeleton() {
  return (
    <div className="card-base p-4 flex flex-col gap-3">
      {/* título */}
      <div className="flex items-start gap-2">
        <Bone className="w-[18px] h-[18px] rounded-full shrink-0 mt-0.5" />
        <div className="flex-1 space-y-1.5">
          <Bone className="h-4 w-3/4" />
          <Bone className="h-4 w-1/2" />
        </div>
      </div>
      {/* badges */}
      <div className="flex gap-2 pl-7">
        <Bone className="h-5 w-16 rounded-full" />
        <Bone className="h-5 w-12 rounded-full" />
      </div>
      {/* descrição */}
      <div className="pl-7 space-y-1.5">
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-4/5" />
      </div>
      {/* footer */}
      <div className="mt-auto pt-2.5 border-t border-border flex items-center justify-between">
        <Bone className="h-3 w-24" />
        <Bone className="h-5 w-14 rounded-lg" />
      </div>
    </div>
  );
}

export default function SubjectTaskBoardLoading() {
  return (
    <AppLayout>
      <div className="flex flex-col lg:flex-row gap-4 h-full">

        {/* Subject Selector — painel esquerdo */}
        <div className="lg:w-64 xl:w-72 shrink-0">
          <div className="card-base p-3 space-y-1.5">
            {/* header do seletor */}
            <Bone className="h-4 w-28 mb-3" />
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl">
                <Bone className="w-[18px] h-[18px] rounded-md shrink-0" />
                <Bone className="h-3.5 flex-1" />
                <Bone className="w-5 h-5 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Conteúdo principal */}
        <div className="flex-1 min-w-0 space-y-4">

          {/* Header da matéria */}
          <div className="card-base p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Bone className="w-12 h-12 rounded-2xl shrink-0" />
                <div className="space-y-1.5">
                  <Bone className="h-5 w-48" />
                  <Bone className="h-3 w-72" />
                </div>
              </div>
              <Bone className="h-9 w-32 rounded-xl" />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-5 gap-3 mt-5 pt-4 border-t border-border">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <Bone className="h-7 w-10" />
                  <Bone className="h-3 w-14" />
                </div>
              ))}
            </div>

            {/* Barra de progresso */}
            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between">
                <Bone className="h-3 w-24" />
                <Bone className="h-3 w-8" />
              </div>
              <Bone className="h-2 w-full rounded-full" />
            </div>
          </div>

          {/* Barra de filtros */}
          <div className="card-base p-3">
            <div className="flex gap-3">
              <Bone className="h-9 flex-1 rounded-xl" />
              <Bone className="h-9 w-44 rounded-xl" />
              <Bone className="h-9 w-24 rounded-xl" />
            </div>
          </div>

          {/* Summary row */}
          <div className="px-1">
            <Bone className="h-4 w-32" />
          </div>

          {/* Grid de cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <TaskCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
