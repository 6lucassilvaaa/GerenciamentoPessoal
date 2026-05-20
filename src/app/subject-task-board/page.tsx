import React, { Suspense } from 'react';
import AppLayout from '@/components/AppLayout';
import TaskBoard from './components/TaskBoard';
import { SUBJECTS } from '@/lib/data';
import SubjectTaskBoardLoading from './loading';

interface SubjectTaskBoardPageProps {
  searchParams: Promise<{ subject?: string }>;
}

export default async function SubjectTaskBoardPage({ searchParams }: SubjectTaskBoardPageProps) {
  // Next.js 15: searchParams é uma Promise — await é obrigatório.
  // O loading.tsx absorve esse delay, garantindo UI instantânea no clique.
  const params = await searchParams;
  const subjectId = params.subject ?? SUBJECTS[0].id;
  const validSubjectId = SUBJECTS.find((s) => s.id === subjectId)?.id ?? SUBJECTS[0].id;
  const subject = SUBJECTS.find((s) => s.id === validSubjectId) ?? SUBJECTS[0];

  return (
    <AppLayout
      title={subject.name}
      subtitle="Gerenciar tarefas, anexos e prazos"
    >
      {/*
        <Suspense> explícito aqui garante que se TaskBoard for convertido
        para Server Component no futuro, o streaming continuará funcionando.
        O fallback espelha o skeleton do loading.tsx para consistência visual.
      */}
      <Suspense fallback={<SubjectTaskBoardLoading />}>
        <TaskBoard initialSubjectId={validSubjectId} />
      </Suspense>
    </AppLayout>
  );
}
