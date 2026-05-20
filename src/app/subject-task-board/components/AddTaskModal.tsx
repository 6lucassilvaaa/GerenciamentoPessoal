'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '@/components/ui/Modal';
import { Task, Priority, AttachmentLink, AttachmentFile } from '@/lib/data';
import { uploadAttachment } from '@/lib/supabase';
import { Paperclip, Link2, X, Plus, Upload, Image } from 'lucide-react';
import { toast } from 'sonner';

interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  status: Task['status'];
  dueDate: string;
  tags: string;
}

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  subjectId: string;
  editTask?: Task | null;
  onSave: (task: Task) => Promise<void>;
}

export default function AddTaskModal({ open, onClose, subjectId, editTask, onSave }: AddTaskModalProps) {
  const [links, setLinks] = useState<AttachmentLink[]>([]);
  const [files, setFiles] = useState<AttachmentFile[]>([]);
  const [images, setImages] = useState<AttachmentFile[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [pendingImages, setPendingImages] = useState<File[]>([]);
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: {
      title: '',
      description: '',
      priority: 'média',
      status: 'pendente',
      dueDate: '',
      tags: '',
    },
  });

  // Sync form + attachment state whenever the modal opens or editTask changes
  useEffect(() => {
    if (open) {
      reset({
        title: editTask?.title ?? '',
        description: editTask?.description ?? '',
        priority: editTask?.priority ?? 'média',
        status: editTask?.status ?? 'pendente',
        dueDate: editTask?.dueDate ?? '',
        tags: editTask?.tags.join(', ') ?? '',
      });
      setLinks(editTask?.attachmentLinks ?? []);
      setFiles(editTask?.attachmentFiles ?? []);
      setImages(editTask?.attachmentImages ?? []);
      setPendingFiles([]);
      setPendingImages([]);
      setNewLinkUrl('');
      setNewLinkLabel('');
    }
  }, [open, editTask, reset]);

  const handleClose = () => {
    reset();
    setLinks([]);
    setFiles([]);
    setImages([]);
    setPendingFiles([]);
    setPendingImages([]);
    setNewLinkUrl('');
    setNewLinkLabel('');
    onClose();
  };

  const addLink = () => {
    if (!newLinkUrl.trim()) return;
    const newLink: AttachmentLink = {
      id: `link-${Date.now()}`,
      url: newLinkUrl.trim(),
      label: newLinkLabel.trim() || newLinkUrl.trim(),
    };
    setLinks((prev) => [...prev, newLink]);
    setNewLinkUrl('');
    setNewLinkLabel('');
  };

  const removeLink = (id: string) => setLinks((prev) => prev.filter((l) => l.id !== id));

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    droppedFiles.forEach((file) => {
      if (file.type.startsWith('image/')) {
        setPendingImages((prev) => [...prev, file]);
      } else {
        setPendingFiles((prev) => [...prev, file]);
      }
    });
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>, type: 'file' | 'image') => {
    if (!e.target.files) return;
    Array.from(e.target.files).forEach((file) => {
      if (type === 'image') {
        setPendingImages((prev) => [...prev, file]);
      } else {
        setPendingFiles((prev) => [...prev, file]);
      }
    });
    e.target.value = '';
  };

  const removePendingFile = (name: string) =>
    setPendingFiles((prev) => prev.filter((f) => f.name !== name));

  const removePendingImage = (name: string) =>
    setPendingImages((prev) => prev.filter((f) => f.name !== name));

  const onSubmit = async (data: TaskFormData) => {
    setIsSubmitting(true);

    try {
      // Faz upload dos arquivos pendentes para o Supabase Storage
      const uploadedFiles: AttachmentFile[] = [...files];
      for (const file of pendingFiles) {
        const url = await uploadAttachment(file, `tasks/${subjectId}/files`);
        uploadedFiles.push({
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          size: file.size,
          type: file.type,
          url,
        });
      }

      const uploadedImages: AttachmentFile[] = [...images];
      for (const file of pendingImages) {
        const url = await uploadAttachment(file, `tasks/${subjectId}/images`);
        uploadedImages.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          size: file.size,
          type: file.type,
          url,
        });
      }

      const task: Task = {
        id: editTask?.id ?? '',
        subjectId,
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate,
        createdAt: editTask?.createdAt ?? new Date().toISOString(),
        attachmentFiles: uploadedFiles,
        attachmentLinks: links,
        attachmentImages: uploadedImages,
        tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };

      await onSave(task);
      toast.success(editTask ? 'Tarefa atualizada com sucesso!' : 'Tarefa criada com sucesso!');
      handleClose();
    } catch (err) {
      toast.error('Erro ao salvar tarefa. Verifique sua conexão.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={editTask ? 'Editar Tarefa' : 'Nova Tarefa'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-1.5" htmlFor="task-title">
            Título da tarefa <span className="text-red-500">*</span>
          </label>
          <input
            id="task-title"
            className="input-field"
            placeholder="Ex: Normalização até 3FN — exercícios do capítulo 5"
            {...register('title', { required: 'O título é obrigatório' })}
          />
          {errors.title && <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-1.5" htmlFor="task-desc">
            Descrição
          </label>
          <p className="text-xs text-muted-foreground mb-1.5">Descreva detalhes, instruções ou contexto da tarefa.</p>
          <textarea
            id="task-desc"
            rows={4}
            className="input-field resize-none"
            placeholder="Detalhe o que precisa ser feito, critérios de avaliação, observações..."
            {...register('description')}
          />
        </div>

        {/* Priority + Status row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5" htmlFor="task-priority">
              Prioridade <span className="text-red-500">*</span>
            </label>
            <select
              id="task-priority"
              className="input-field"
              {...register('priority', { required: true })}
            >
              <option value="alta">↑ Alta</option>
              <option value="média">→ Média</option>
              <option value="baixa">↓ Baixa</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5" htmlFor="task-status">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              id="task-status"
              className="input-field"
              {...register('status', { required: true })}
            >
              <option value="pendente">Pendente</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="concluída">Concluída</option>
              <option value="atrasada">Atrasada</option>
            </select>
          </div>
        </div>

        {/* Due date + Tags */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5" htmlFor="task-due">
              Data de entrega <span className="text-red-500">*</span>
            </label>
            <input
              id="task-due"
              type="date"
              className="input-field"
              {...register('dueDate', { required: 'Informe a data de entrega' })}
            />
            {errors.dueDate && <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.dueDate.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5" htmlFor="task-tags">
              Tags
            </label>
            <p className="text-xs text-muted-foreground mb-1.5">Separe com vírgulas.</p>
            <input
              id="task-tags"
              className="input-field"
              placeholder="Ex: SQL, revisão, prova"
              {...register('tags')}
            />
          </div>
        </div>

        {/* File drop zone */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-1.5">Arquivos</label>
          <p className="text-xs text-muted-foreground mb-2">Arraste ou clique para selecionar. O upload é feito ao salvar.</p>
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            className={`attachment-zone border-2 border-dashed rounded-xl p-6 text-center cursor-pointer ${isDragging ? 'drag-over' : 'border-border'}`}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={20} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Arraste arquivos aqui ou <span className="text-primary font-semibold">clique para selecionar</span></p>
            <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, ZIP, código — qualquer tipo (máx. 50MB)</p>
          </div>
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => handleFileInput(e, 'file')} />

          {/* Já salvos */}
          {files.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {files.map((file) => (
                <div key={`saved-file-${file.id}`} className="flex items-center gap-2 p-2 bg-muted rounded-lg text-xs">
                  <Paperclip size={12} className="text-muted-foreground shrink-0" />
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-primary font-medium hover:underline">{file.name}</a>
                  <span className="text-muted-foreground shrink-0">{Math.round(file.size / 1024)}KB</span>
                  <button type="button" onClick={() => setFiles((prev) => prev.filter((f) => f.id !== file.id))} className="text-muted-foreground hover:text-red-600 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Pendentes (aguardando upload) */}
          {pendingFiles.length > 0 && (
            <div className="mt-2 space-y-1.5">
              <p className="text-xs text-amber-500 font-medium">Aguardando upload:</p>
              {pendingFiles.map((file) => (
                <div key={`pending-file-${file.name}`} className="flex items-center gap-2 p-2 bg-amber-950/30 border border-amber-800/40 rounded-lg text-xs">
                  <Paperclip size={12} className="text-amber-400 shrink-0" />
                  <span className="flex-1 truncate text-foreground font-medium">{file.name}</span>
                  <span className="text-muted-foreground shrink-0">{Math.round(file.size / 1024)}KB</span>
                  <button type="button" onClick={() => removePendingFile(file.name)} className="text-muted-foreground hover:text-red-600 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Image upload */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-1.5">Imagens</label>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="btn-secondary text-sm w-full justify-center py-2.5"
          >
            <Image size={16} />
            Adicionar Imagens
          </button>
          <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFileInput(e, 'image')} />

          {/* Já salvas */}
          {images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((img) => (
                <div key={`saved-img-${img.id}`} className="relative group">
                  <a href={img.url} target="_blank" rel="noopener noreferrer">
                    <img src={img.url} alt={img.name} className="w-16 h-12 rounded-lg object-cover border border-border hover:opacity-80 transition-opacity" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={9} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Pendentes */}
          {pendingImages.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {pendingImages.map((file) => (
                <div key={`pending-img-${file.name}`} className="relative group">
                  <div className="w-16 h-12 rounded-lg bg-amber-950/30 border border-amber-800/40 flex items-center justify-center">
                    <Image size={16} className="text-amber-400" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate w-16">{file.name.slice(0, 8)}...</p>
                  <button
                    type="button"
                    onClick={() => removePendingImage(file.name)}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={9} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Links section */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-1.5">Links Externos</label>
          <div className="flex gap-2">
            <div className="flex-1 space-y-2">
              <input
                type="url"
                className="input-field"
                placeholder="https://..."
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())}
              />
              <input
                type="text"
                className="input-field"
                placeholder="Rótulo do link (opcional)"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())}
              />
            </div>
            <button
              type="button"
              onClick={addLink}
              className="btn-secondary px-3 self-start"
              title="Adicionar link"
            >
              <Plus size={16} />
            </button>
          </div>

          {links.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {links.map((link) => (
                <div key={`link-form-${link.id}`} className="flex items-center gap-2 p-2 bg-muted rounded-lg text-xs">
                  <Link2 size={12} className="text-primary shrink-0" />
                  <span className="flex-1 truncate text-primary font-medium">{link.label}</span>
                  <button type="button" onClick={() => removeLink(link.id)} className="text-muted-foreground hover:text-red-600 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form actions */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <button type="button" onClick={handleClose} className="btn-ghost">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary min-w-[140px] justify-center"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {pendingFiles.length + pendingImages.length > 0 ? 'Enviando arquivos...' : 'Salvando...'}
              </>
            ) : (
              editTask ? 'Salvar Alterações' : 'Criar Tarefa'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
