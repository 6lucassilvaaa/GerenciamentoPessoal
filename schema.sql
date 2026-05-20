-- =============================================================================
-- AcadManager — Schema Supabase (FUNCIONAL)
-- Execute este arquivo inteiro no SQL Editor do Supabase
-- RLS desabilitado (projeto pessoal/local)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EXTENSÕES
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------------
-- TABELA DE TAREFAS — uma por matéria
-- Cada registro representa uma tarefa. Os anexos são arrays de JSONB.
-- ---------------------------------------------------------------------------

-- Banco de Dados
CREATE TABLE IF NOT EXISTS public.tasks_banco_de_dados (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'banco-de-dados',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Engenharia de Software
CREATE TABLE IF NOT EXISTS public.tasks_engenharia_de_software (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'engenharia-de-software',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Linguagem de Programação
CREATE TABLE IF NOT EXISTS public.tasks_linguagem_de_programacao (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'linguagem-de-programacao',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Front-End
CREATE TABLE IF NOT EXISTS public.tasks_front_end (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'front-end',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Redes
CREATE TABLE IF NOT EXISTS public.tasks_redes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'redes',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Projeto de Extensão
CREATE TABLE IF NOT EXISTS public.tasks_projeto_de_extensao (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'projeto-de-extensao',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Projeto Integrador
CREATE TABLE IF NOT EXISTS public.tasks_projeto_integrador (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id      TEXT NOT NULL DEFAULT 'projeto-integrador',
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  priority        TEXT NOT NULL CHECK (priority IN ('alta', 'média', 'baixa')),
  status          TEXT NOT NULL CHECK (status IN ('pendente', 'em_andamento', 'concluída', 'atrasada')),
  due_date        DATE NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  attachment_files  JSONB NOT NULL DEFAULT '[]',
  attachment_links  JSONB NOT NULL DEFAULT '[]',
  attachment_images JSONB NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- TABELA DE ASSINATURAS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  amount      NUMERIC(10, 2) NOT NULL DEFAULT 0,
  currency    TEXT NOT NULL DEFAULT 'BRL',
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('mensal', 'anual', 'semanal', 'único')) DEFAULT 'mensal',
  next_billing_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  url         TEXT NOT NULL DEFAULT '',
  category    TEXT NOT NULL DEFAULT 'outros',
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- TRIGGERS: atualiza updated_at automaticamente
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'tasks_banco_de_dados',
    'tasks_engenharia_de_software',
    'tasks_linguagem_de_programacao',
    'tasks_front_end',
    'tasks_redes',
    'tasks_projeto_de_extensao',
    'tasks_projeto_integrador',
    'subscriptions'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_updated_at ON public.%I;
       CREATE TRIGGER trg_updated_at
       BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- RLS — desabilitado (projeto pessoal)
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'tasks_banco_de_dados',
    'tasks_engenharia_de_software',
    'tasks_linguagem_de_programacao',
    'tasks_front_end',
    'tasks_redes',
    'tasks_projeto_de_extensao',
    'tasks_projeto_integrador',
    'subscriptions'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- PERMISSÕES — libera acesso total para anon e authenticated via REST API
-- Sem isso o PostgREST retorna 401 mesmo com RLS desabilitado
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'tasks_banco_de_dados',
    'tasks_engenharia_de_software',
    'tasks_linguagem_de_programacao',
    'tasks_front_end',
    'tasks_redes',
    'tasks_projeto_de_extensao',
    'tasks_projeto_integrador',
    'subscriptions'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    EXECUTE format('GRANT ALL ON public.%I TO anon;', tbl);
    EXECUTE format('GRANT ALL ON public.%I TO authenticated;', tbl);
  END LOOP;
END;
$$;
