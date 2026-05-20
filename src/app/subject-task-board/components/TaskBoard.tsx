'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Task, SUBJECTS } from '@/lib/data';
import { supabase, subjectTableMap } from '@/lib/supabase';
import SubjectSelector from './SubjectSelector';
import TaskCard from './TaskCard';
import AddTaskModal from './AddTaskModal';

import {
  Plus,
  Filter,
  Search,
  SortAsc,
  Database,
  Layers,
  Code2,
  Monitor,
  Network,
  Users,
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Circle,
  Trash2,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

interface TaskBoardProps {
  initialSubjectId: string;
}

type FilterStatus = 'all' | Task['status'];
type SortMode = 'dueDate' | 'priority' | 'createdAt' | 'title';

const priorityOrder: Record<Task['priority'], number> = { alta: 0, média: 1, baixa: 2 };

const subjectIconMap: Record<string, React.ReactNode> = {
  'banco-de-dados': <Database size={20} />,
  'engenharia-de-software': <Layers size={20} />,
  'linguagem-de-programacao': <Code2 size={20} />,
  'front-end': <Monitor size={20} />,
  'redes': <Network size={20} />,
  'projeto-de-extensao': <Users size={20} />,
  'projeto-integrador': <GitMerge size={20} />,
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

const subjectTextMap: Record<string, string> = {
  'banco-de-dados': 'text-violet-400',
  'engenharia-de-software': 'text-blue-400',
  'linguagem-de-programacao': 'text-emerald-400',
  'front-end': 'text-amber-400',
  'redes': 'text-red-400',
  'projeto-de-extensao': 'text-cyan-400',
  'projeto-integrador': 'text-purple-400',
};

function rowToTask(row: Record<string, unknown>, subjectId: string): Task {
  return {
    id: row.id as string,
    subjectId,
    title: row.title as string,
    description: (row.description as string) ?? '',
    priority: row.priority as Task['priority'],
    status: row.status as Task['status'],
    dueDate: (row.due_date as string).slice(0, 10),
    createdAt: row.created_at as string,
    attachmentFiles: (row.attachment_files as Task['attachmentFiles']) ?? [],
    attachmentLinks: (row.attachment_links as Task['attachmentLinks']) ?? [],
    attachmentImages: (row.attachment_images as Task['attachmentImages']) ?? [],
    tags: (row.tags as string[]) ?? [],
  };
}

function taskToRow(task: Task) {
  return {
    subject_id: task.subjectId,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    due_date: task.dueDate,
    tags: task.tags,
    attachment_files: task.attachmentFiles,
    attachment_links: task.attachmentLinks,
    attachment_images: task.attachmentImages,
  };
}

export default function TaskBoard({ initialSubjectId }: TaskBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('dueDate');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const selectedSubject = SUBJECTS.find((s) => s.id === selectedSubjectId) ?? SUBJECTS[0];

  // Carrega tarefas de todas as matérias do Supabase
  const fetchAllTasks = useCallback(async () => {
    setLoading(true);
    const results = await Promise.all(
      SUBJECTS.map(async (subject) => {
        const table = subjectTableMap[subject.id];
        const { data, error } = await supabase.from(table).select('*');
        if (error) {
          console.error(`Erro ao carregar ${table}:`, error.message);
          return [];
        }
        return (data ?? []).map((row) => rowToTask(row as Record<string, unknown>, subject.id));
      })
    );
    setTasks(results.flat());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAllTasks();
  }, [fetchAllTasks]);

  const taskCounts = useMemo(() => {
    const counts: Record<string, { total: number; pending: number; completed: number; overdue: number }> = {};
    SUBJECTS.forEach((s) => {
      const st = tasks.filter((t) => t.subjectId === s.id);
      counts[s.id] = {
        total: st.length,
        pending: st.filter((t) => t.status === 'pendente' || t.status === 'em_andamento').length,
        completed: st.filter((t) => t.status === 'concluída').length,
        overdue: st.filter((t) => t.status === 'atrasada').length,
      };
    });
    return counts;
  }, [tasks]);

  const displayedTasks = useMemo(() => {
    let filtered = tasks.filter((t) => t.subjectId === selectedSubjectId);
    if (filterStatus !== 'all') {
      filtered = filtered.filter((t) => t.status === filterStatus);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return [...filtered].sort((a, b) => {
      if (sortMode === 'dueDate') return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (sortMode === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority];
      if (sortMode === 'createdAt') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortMode === 'title') return a.title.localeCompare(b.title, 'pt-BR');
      return 0;
    });
  }, [tasks, selectedSubjectId, filterStatus, searchQuery, sortMode]);

  const currentSubjectTasks = tasks.filter((t) => t.subjectId === selectedSubjectId);
  const totalCurrent = currentSubjectTasks.length;
  const completedCurrent = currentSubjectTasks.filter((t) => t.status === 'concluída').length;
  const overdueCurrent = currentSubjectTasks.filter((t) => t.status === 'atrasada').length;
  const pendingCurrent = currentSubjectTasks.filter((t) => t.status === 'pendente').length;
  const inProgressCurrent = currentSubjectTasks.filter((t) => t.status === 'em_andamento').length;
  const completionRate = totalCurrent > 0 ? Math.round((completedCurrent / totalCurrent) * 100) : 0;

  const handleSaveTask = async (task: Task) => {
    const table = subjectTableMap[task.subjectId];
    const row = taskToRow(task);
    const exists = tasks.find((t) => t.id === task.id);

    if (exists) {
      const { error } = await supabase.from(table).update(row).eq('id', task.id);
      if (error) { toast.error('Erro ao atualizar tarefa.'); return; }
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
    } else {
      const { data, error } = await supabase.from(table).insert(row).select().single();
      if (error || !data) { toast.error('Erro ao criar tarefa.'); return; }
      const saved = rowToTask(data as Record<string, unknown>, task.subjectId);
      setTasks((prev) => [...prev, saved]);
    }
    setEditTask(null);
  };

  const handleEdit = (task: Task) => {
    setEditTask(task);
    setModalOpen(true);
  };

  const handleDeleteConfirm = (taskId: string) => {
    setDeleteConfirmId(taskId);
  };

  const handleDeleteExecute = async () => {
    if (!deleteConfirmId) return;
    const taskToDelete = tasks.find((t) => t.id === deleteConfirmId);
    if (!taskToDelete) return;
    const table = subjectTableMap[taskToDelete.subjectId];
    const { error } = await supabase.from(table).delete().eq('id', deleteConfirmId);
    if (error) { toast.error('Erro ao excluir tarefa.'); return; }
    setTasks((prev) => prev.filter((t) => t.id !== deleteConfirmId));
    toast.success('Tarefa excluída.');
    setDeleteConfirmId(null);
  };

  const handleStatusChange = async (taskId: string, status: Task['status']) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const table = subjectTableMap[task.subjectId];
    const { error } = await supabase.from(table).update({ status }).eq('id', taskId);
    if (error) { toast.error('Erro ao atualizar status.'); return; }
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    const statusLabels: Record<Task['status'], string> = {
      pendente: 'Pendente',
      em_andamento: 'Em Andamento',
      concluída: 'Concluída',
      atrasada: 'Atrasada',
    };
    toast.success(`Status atualizado para "${statusLabels[status]}"`);
  };

  const filterOptions: { value: FilterStatus; label: string; icon: React.ReactNode }[] = [
    { value: 'all', label: 'Todas', icon: <Circle size={13} /> },
    { value: 'pendente', label: 'Pendentes', icon: <Clock size={13} /> },
    { value: 'em_andamento', label: 'Em Andamento', icon: <Clock size={13} /> },
    { value: 'concluída', label: 'Concluídas', icon: <CheckCircle2 size={13} /> },
    { value: 'atrasada', label: 'Atrasadas', icon: <AlertTriangle size={13} /> },
  ];

  const bgColor = subjectBgMap[selectedSubjectId] ?? 'bg-secondary';
  const textColor = subjectTextMap[selectedSubjectId] ?? 'text-primary';

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-4 h-full">
        {/* Subject Selector — left panel */}
        <div className="lg:w-64 xl:w-72 shrink-0">
          <SubjectSelector
            subjects={SUBJECTS}
            selectedId={selectedSubjectId}
            onSelect={(id) => {
              setSelectedSubjectId(id);
              setFilterStatus('all');
              setSearchQuery('');
            }}
            taskCounts={taskCounts}
          />
        </div>

        {/* Main board */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Subject header */}
          <div className="card-base p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${bgColor} flex items-center justify-center shrink-0`}>
                  <span className={textColor}>{subjectIconMap[selectedSubjectId]}</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">{selectedSubject.name}</h1>
                  <p className="text-xs text-muted-foreground mt-0.5 max-w-md">{selectedSubject.description}</p>
                </div>
              </div>
              <button
                onClick={() => { setEditTask(null); setModalOpen(true); }}
                className="btn-primary shrink-0"
              >
                <Plus size={16} />
                Nova Tarefa
              </button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 pt-4 border-t border-border">
              <div className="text-center">
                <p className="text-xl font-extrabold text-foreground tabular-nums">{totalCurrent}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-extrabold text-amber-400 tabular-nums">{pendingCurrent}</p>
                <p className="text-xs text-muted-foreground">Pendentes</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-extrabold text-blue-400 tabular-nums">{inProgressCurrent}</p>
                <p className="text-xs text-muted-foreground">Andamento</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-extrabold text-emerald-400 tabular-nums">{completedCurrent}</p>
                <p className="text-xs text-muted-foreground">Concluídas</p>
              </div>
              <div className="text-center">
                <p className={`text-xl font-extrabold tabular-nums ${overdueCurrent > 0 ? 'text-red-400' : 'text-muted-foreground'}`}>
                  {overdueCurrent}
                </p>
                <p className="text-xs text-muted-foreground">Atrasadas</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-muted-foreground">Progresso geral</p>
                <p className="text-xs font-bold text-foreground tabular-nums">{completionRate}%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full progress-bar-fill ${
                    completionRate >= 80 ? 'bg-emerald-500' : completionRate >= 50 ? 'bg-primary' : 'bg-amber-500'
                  }`}
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* Filters + Search bar */}
          <div className="card-base p-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  className="input-field pl-9 h-9 text-sm"
                  placeholder="Buscar tarefas por título, descrição ou tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <SortAsc size={14} className="text-muted-foreground shrink-0" />
                <select
                  className="input-field h-9 text-sm w-44"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                >
                  <option value="dueDate">Ordenar: Prazo</option>
                  <option value="priority">Ordenar: Prioridade</option>
                  <option value="createdAt">Ordenar: Mais recentes</option>
                  <option value="title">Ordenar: Título A-Z</option>
                </select>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`btn-ghost h-9 px-3 ${showFilters ? 'bg-primary/10 text-primary' : ''}`}
              >
                <Filter size={14} />
                Filtros
                {filterStatus !== 'all' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </button>
            </div>

            {showFilters && (
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border slide-up">
                {filterOptions.map((opt) => (
                  <button
                    key={`filter-${opt.value}`}
                    onClick={() => setFilterStatus(opt.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150
                      ${filterStatus === opt.value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                      }
                    `}
                  >
                    {opt.icon}
                    {opt.label}
                    {opt.value !== 'all' && (
                      <span className="tabular-nums">
                        ({tasks.filter((t) => t.subjectId === selectedSubjectId && t.status === opt.value).length})
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Results summary */}
          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-muted-foreground">
              {loading ? (
                <span className="flex items-center gap-2"><Loader2 size={13} className="animate-spin" /> Carregando tarefas...</span>
              ) : (
                <>
                  <span className="font-semibold text-foreground tabular-nums">{displayedTasks.length}</span>
                  {filterStatus !== 'all' || searchQuery
                    ? ` tarefa${displayedTasks.length !== 1 ? 's' : ''} encontrada${displayedTasks.length !== 1 ? 's' : ''}`
                    : ` tarefa${displayedTasks.length !== 1 ? 's' : ''}`}
                  {filterStatus !== 'all' && (
                    <button onClick={() => setFilterStatus('all')} className="ml-2 text-primary hover:underline text-xs">
                      Limpar filtro
                    </button>
                  )}
                </>
              )}
            </p>
            {overdueCurrent > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-red-600 font-semibold">
                <AlertTriangle size={13} />
                <span>{overdueCurrent} atrasada{overdueCurrent > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>

          {/* Task cards grid */}
          {loading ? (
            <div className="card-base p-12 flex flex-col items-center justify-center text-center">
              <Loader2 size={32} className="animate-spin text-primary mb-4" />
              <p className="text-sm text-muted-foreground">Buscando tarefas no Supabase...</p>
            </div>
          ) : displayedTasks.length === 0 ? (
            <div className="card-base p-12 flex flex-col items-center justify-center text-center">
              {searchQuery || filterStatus !== 'all' ? (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-4">
                    <Search size={22} className="text-muted-foreground" />
                  </div>
                  <p className="text-base font-semibold text-foreground">Nenhuma tarefa encontrada</p>
                  <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">
                    Tente ajustar sua busca ou filtro.
                  </p>
                  <button
                    onClick={() => { setFilterStatus('all'); setSearchQuery(''); }}
                    className="btn-secondary mt-4"
                  >
                    Limpar filtros
                  </button>
                </>
              ) : (
                <>
                  <div className={`w-14 h-14 rounded-2xl ${bgColor} flex items-center justify-center mb-4`}>
                    <span className={textColor}>{subjectIconMap[selectedSubjectId]}</span>
                  </div>
                  <p className="text-base font-semibold text-foreground">Nenhuma tarefa em {selectedSubject.name}</p>
                  <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">
                    Adicione sua primeira tarefa para esta matéria.
                  </p>
                  <button
                    onClick={() => { setEditTask(null); setModalOpen(true); }}
                    className="btn-primary mt-4"
                  >
                    <Plus size={16} />
                    Criar primeira tarefa
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 gap-4 group">
              {displayedTasks.map((task) => (
                <div key={`board-${task.id}`} className="group">
                  <TaskCard
                    task={task}
                    onEdit={handleEdit}
                    onDelete={handleDeleteConfirm}
                    onStatusChange={handleStatusChange}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Task Modal */}
      <AddTaskModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTask(null); }}
        subjectId={selectedSubjectId}
        editTask={editTask}
        onSave={handleSaveTask}
      />

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
          <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-card rounded-2xl border border-border shadow-modal w-full max-w-sm p-6 scale-enter">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-900/40 flex items-center justify-center">
                <AlertTriangle size={20} className="text-red-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground">Excluir tarefa?</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Esta ação não pode ser desfeita.</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              A tarefa e todos os seus anexos serão removidos permanentemente.
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button onClick={() => setDeleteConfirmId(null)} className="btn-ghost">
                Cancelar
              </button>
              <button
                onClick={handleDeleteExecute}
                className="btn-primary bg-red-600 hover:bg-red-700"
              >
                <Trash2 size={14} />
                Excluir tarefa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
