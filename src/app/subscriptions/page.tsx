'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Subscription, BillingCycle } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  X,
  RefreshCw,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatCurrency(amount: number, currency: string = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(amount);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function daysUntil(iso: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function rowToSubscription(row: Record<string, unknown>): Subscription {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) ?? '',
    amount: Number(row.amount),
    currency: (row.currency as string) ?? 'BRL',
    billingCycle: row.billing_cycle as BillingCycle,
    nextBillingDate: row.next_billing_date as string,
    url: (row.url as string) ?? '',
    category: (row.category as string) ?? 'outros',
    active: row.active as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

const CYCLE_LABELS: Record<BillingCycle, string> = {
  mensal: 'Mensal',
  anual: 'Anual',
  semanal: 'Semanal',
  único: 'Pagamento único',
};

const CATEGORY_OPTIONS = [
  'streaming', 'software', 'cloud', 'educação', 'saúde', 'jogos', 'música', 'notícias', 'outros',
];

// ---------------------------------------------------------------------------
// Form Modal
// ---------------------------------------------------------------------------
interface SubscriptionFormData {
  name: string;
  description: string;
  amount: string;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  nextBillingTime: string;
  url: string;
  category: string;
  active: boolean;
}

interface SubscriptionModalProps {
  open: boolean;
  onClose: () => void;
  editSub: Subscription | null;
  onSave: (sub: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<void>;
}

function SubscriptionModal({ open, onClose, editSub, onSave }: SubscriptionModalProps) {
  const now = new Date();
  const defaultDate = now.toISOString().slice(0, 10);
  const defaultTime = now.toTimeString().slice(0, 5);

  const [form, setForm] = useState<SubscriptionFormData>({
    name: editSub?.name ?? '',
    description: editSub?.description ?? '',
    amount: editSub ? String(editSub.amount) : '',
    currency: editSub?.currency ?? 'BRL',
    billingCycle: editSub?.billingCycle ?? 'mensal',
    nextBillingDate: editSub ? editSub.nextBillingDate.slice(0, 10) : defaultDate,
    nextBillingTime: editSub ? new Date(editSub.nextBillingDate).toTimeString().slice(0, 5) : defaultTime,
    url: editSub?.url ?? '',
    category: editSub?.category ?? 'outros',
    active: editSub?.active ?? true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      const n = new Date();
      setForm({
        name: editSub?.name ?? '',
        description: editSub?.description ?? '',
        amount: editSub ? String(editSub.amount) : '',
        currency: editSub?.currency ?? 'BRL',
        billingCycle: editSub?.billingCycle ?? 'mensal',
        nextBillingDate: editSub ? editSub.nextBillingDate.slice(0, 10) : n.toISOString().slice(0, 10),
        nextBillingTime: editSub ? new Date(editSub.nextBillingDate).toTimeString().slice(0, 5) : n.toTimeString().slice(0, 5),
        url: editSub?.url ?? '',
        category: editSub?.category ?? 'outros',
        active: editSub?.active ?? true,
      });
    }
  }, [open, editSub]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Nome é obrigatório.'); return; }
    const amount = parseFloat(form.amount.replace(',', '.'));
    if (isNaN(amount) || amount < 0) { toast.error('Valor inválido.'); return; }

    // Se a data estiver vazia, usa agora; se o horário estiver vazio, usa 00:00
    const dateStr = form.nextBillingDate.trim() || new Date().toISOString().slice(0, 10);
    const timeStr = form.nextBillingTime.trim() || '00:00';
    const nextBillingDate = new Date(`${dateStr}T${timeStr}:00`).toISOString();

    setSaving(true);
    await onSave({
      id: editSub?.id,
      name: form.name.trim(),
      description: form.description.trim(),
      amount,
      currency: form.currency,
      billingCycle: form.billingCycle,
      nextBillingDate,
      url: form.url.trim(),
      category: form.category,
      active: form.active,
    });
    setSaving(false);
  };

  const field = (label: string, children: React.ReactNode, hint?: string) => (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-1.5">{label}</label>
      {hint && <p className="text-xs text-muted-foreground mb-1.5">{hint}</p>}
      {children}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
      <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl border border-border shadow-modal w-full max-w-lg p-6 scale-enter overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-foreground">{editSub ? 'Editar Assinatura' : 'Nova Assinatura'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {field('Nome *', (
            <input
              className="input-field"
              placeholder="Ex: Netflix, GitHub Copilot..."
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          ))}

          {field('Descrição', (
            <textarea
              className="input-field resize-none"
              rows={2}
              placeholder="Detalhes da assinatura..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          ))}

          <div className="grid grid-cols-2 gap-3">
            {field('Valor *', (
              <input
                className="input-field"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            ))}
            {field('Moeda', (
              <select className="input-field" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                <option value="BRL">BRL (R$)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {field('Ciclo de cobrança', (
              <select className="input-field" value={form.billingCycle} onChange={(e) => setForm({ ...form, billingCycle: e.target.value as BillingCycle })}>
                <option value="mensal">Mensal</option>
                <option value="anual">Anual</option>
                <option value="semanal">Semanal</option>
                <option value="único">Pagamento único</option>
              </select>
            ))}
            {field('Categoria', (
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {field('Próxima cobrança — Data', (
              <input
                className="input-field"
                type="date"
                value={form.nextBillingDate}
                onChange={(e) => setForm({ ...form, nextBillingDate: e.target.value })}
              />
            ), 'Deixe vazio para usar a data de hoje')}
            {field('Horário', (
              <input
                className="input-field"
                type="time"
                value={form.nextBillingTime}
                onChange={(e) => setForm({ ...form, nextBillingTime: e.target.value })}
              />
            ), 'Deixe vazio para usar 00:00')}
          </div>

          {field('URL / Site', (
            <input
              className="input-field"
              type="url"
              placeholder="https://..."
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
            />
          ))}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, active: !form.active })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${form.active ? 'bg-primary' : 'bg-muted'}`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${form.active ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-sm font-medium text-foreground">Assinatura ativa</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
            <button type="button" onClick={onClose} className="btn-ghost">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary min-w-[120px] justify-center">
              {saving ? (
                <><Loader2 size={14} className="animate-spin" /> Salvando...</>
              ) : editSub ? 'Salvar Alterações' : 'Criar Assinatura'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editSub, setEditSub] = useState<Subscription | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchSubscriptions = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('subscriptions').select('*').order('next_billing_date', { ascending: true });
    if (error) {
      toast.error('Erro ao carregar assinaturas.');
    } else {
      setSubscriptions((data ?? []).map((r) => rowToSubscription(r as Record<string, unknown>)));
    }
    setLoading(false);
  };

  useEffect(() => { fetchSubscriptions(); }, []);

  const handleSave = async (data: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const row = {
      name: data.name,
      description: data.description,
      amount: data.amount,
      currency: data.currency,
      billing_cycle: data.billingCycle,
      next_billing_date: data.nextBillingDate,
      url: data.url,
      category: data.category,
      active: data.active,
    };

    if (data.id) {
      const { error } = await supabase.from('subscriptions').update(row).eq('id', data.id);
      if (error) { toast.error('Erro ao atualizar assinatura.'); return; }
      toast.success('Assinatura atualizada!');
    } else {
      const { error } = await supabase.from('subscriptions').insert(row);
      if (error) { toast.error('Erro ao criar assinatura.'); return; }
      toast.success('Assinatura criada!');
    }
    setModalOpen(false);
    setEditSub(null);
    fetchSubscriptions();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from('subscriptions').delete().eq('id', deleteId);
    if (error) { toast.error('Erro ao excluir assinatura.'); return; }
    toast.success('Assinatura excluída.');
    setDeleteId(null);
    setSubscriptions((prev) => prev.filter((s) => s.id !== deleteId));
  };

  const activeSubs = subscriptions.filter((s) => s.active);
  const inactiveSubs = subscriptions.filter((s) => !s.active);
  const monthlyTotal = activeSubs.reduce((acc, s) => {
    if (s.currency !== 'BRL') return acc;
    if (s.billingCycle === 'mensal') return acc + s.amount;
    if (s.billingCycle === 'anual') return acc + s.amount / 12;
    if (s.billingCycle === 'semanal') return acc + s.amount * 4.33;
    return acc;
  }, 0);

  const upcomingCount = activeSubs.filter((s) => {
    const d = daysUntil(s.nextBillingDate);
    return d >= 0 && d <= 7;
  }).length;

  return (
    <AppLayout title="Assinaturas" subtitle="Gastos mensais e controle de renovações">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Assinaturas</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Gerencie seus gastos recorrentes e receba alertas de vencimento.</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchSubscriptions} className="btn-ghost h-9 px-3" title="Atualizar">
              <RefreshCw size={14} />
            </button>
            <button onClick={() => { setEditSub(null); setModalOpen(true); }} className="btn-primary">
              <Plus size={16} />
              Nova Assinatura
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card-base p-5 bg-primary/5 border-primary/20">
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Gasto mensal estimado</p>
            <p className="text-3xl font-extrabold text-foreground tabular-nums">{formatCurrency(monthlyTotal)}</p>
            <p className="text-xs text-muted-foreground mt-1">{activeSubs.length} assinatura{activeSubs.length !== 1 ? 's' : ''} ativa{activeSubs.length !== 1 ? 's' : ''}</p>
          </div>
          <div className={`card-base p-5 ${upcomingCount > 0 ? 'bg-amber-950/40 border-amber-800/50' : 'bg-muted border-border'}`}>
            <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${upcomingCount > 0 ? 'text-amber-400' : 'text-muted-foreground'}`}>Vencem em 7 dias</p>
            <p className={`text-3xl font-extrabold tabular-nums ${upcomingCount > 0 ? 'text-amber-300' : 'text-muted-foreground'}`}>{upcomingCount}</p>
            <p className={`text-xs mt-1 ${upcomingCount > 0 ? 'text-amber-400/80' : 'text-muted-foreground'}`}>{upcomingCount > 0 ? 'Atenção necessária' : 'Tudo em dia'}</p>
          </div>
          <div className="card-base p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total de assinaturas</p>
            <p className="text-3xl font-extrabold text-foreground tabular-nums">{subscriptions.length}</p>
            <p className="text-xs text-muted-foreground mt-1">{inactiveSubs.length} inativa{inactiveSubs.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="card-base p-12 flex flex-col items-center justify-center">
            <Loader2 size={32} className="animate-spin text-primary mb-4" />
            <p className="text-sm text-muted-foreground">Carregando assinaturas...</p>
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="card-base p-12 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <CreditCard size={24} className="text-primary" />
            </div>
            <p className="text-base font-semibold text-foreground">Nenhuma assinatura cadastrada</p>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">Adicione suas assinaturas para controlar gastos e receber alertas de vencimento.</p>
            <button onClick={() => { setEditSub(null); setModalOpen(true); }} className="btn-primary mt-4">
              <Plus size={16} /> Adicionar primeira assinatura
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {subscriptions.map((sub) => {
              const days = daysUntil(sub.nextBillingDate);
              const isExpiringSoon = sub.active && days >= 0 && days <= 7;
              const isOverdue = days < 0;

              return (
                <div
                  key={sub.id}
                  className={`card-base p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-all duration-200
                    ${isExpiringSoon ? 'border-amber-700/50 bg-amber-950/20' : ''}
                    ${isOverdue && sub.active ? 'border-red-700/50 bg-red-950/20' : ''}
                    ${!sub.active ? 'opacity-60' : ''}
                  `}
                >
                  {/* Icon + Name */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${sub.active ? 'bg-primary/10' : 'bg-muted'}`}>
                      <CreditCard size={18} className={sub.active ? 'text-primary' : 'text-muted-foreground'} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">{sub.name}</p>
                        {!sub.active && (
                          <span className="text-xs px-1.5 py-0.5 bg-muted text-muted-foreground rounded-full font-medium shrink-0">inativa</span>
                        )}
                        {isExpiringSoon && (
                          <span className="text-xs px-1.5 py-0.5 bg-amber-900/50 text-amber-400 rounded-full font-medium shrink-0 flex items-center gap-1">
                            <AlertTriangle size={10} />
                            {days === 0 ? 'hoje' : days === 1 ? 'amanhã' : `${days}d`}
                          </span>
                        )}
                        {isOverdue && sub.active && (
                          <span className="text-xs px-1.5 py-0.5 bg-red-900/50 text-red-400 rounded-full font-medium shrink-0">vencida</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground capitalize">{sub.category}</span>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-xs text-muted-foreground">{CYCLE_LABELS[sub.billingCycle]}</span>
                        {sub.url && (
                          <>
                            <span className="text-muted-foreground">·</span>
                            <a href={sub.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                              <ExternalLink size={10} /> Site
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Amount + Date */}
                  <div className="flex items-center gap-6 sm:gap-8 shrink-0">
                    <div className="text-right">
                      <p className="text-base font-bold text-foreground tabular-nums">{formatCurrency(sub.amount, sub.currency)}</p>
                      <p className="text-xs text-muted-foreground">{CYCLE_LABELS[sub.billingCycle].toLowerCase()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-foreground">Próxima cobrança</p>
                      <p className={`text-sm font-semibold tabular-nums ${isExpiringSoon ? 'text-amber-400' : isOverdue ? 'text-red-400' : 'text-foreground'}`}>
                        {formatDate(sub.nextBillingDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {sub.active ? (
                        <CheckCircle2 size={16} className="text-emerald-500" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => { setEditSub(sub); setModalOpen(true); }}
                      className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Editar"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteId(sub.id)}
                      className="p-2 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-900/30 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subscription Modal */}
      <SubscriptionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditSub(null); }}
        editSub={editSub}
        onSave={handleSave}
      />

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
          <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-card rounded-2xl border border-border shadow-modal w-full max-w-sm p-6 scale-enter">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-900/40 flex items-center justify-center">
                <AlertTriangle size={20} className="text-red-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground">Excluir assinatura?</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Esta ação não pode ser desfeita.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 justify-end">
              <button onClick={() => setDeleteId(null)} className="btn-ghost">Cancelar</button>
              <button onClick={handleDelete} className="btn-primary bg-red-600 hover:bg-red-700">
                <Trash2 size={14} /> Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
