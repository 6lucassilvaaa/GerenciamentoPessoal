-- =============================================================================
-- FIX: Libera permissões para o role "anon" no Supabase
-- Execute este script no SQL Editor do Supabase Dashboard
-- (https://supabase.com/dashboard → seu projeto → SQL Editor)
-- =============================================================================

-- Garante que o RLS está desabilitado
ALTER TABLE public.tasks_banco_de_dados DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks_engenharia_de_software DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks_linguagem_de_programacao DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks_front_end DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks_redes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks_projeto_de_extensao DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks_projeto_integrador DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions DISABLE ROW LEVEL SECURITY;

-- Libera todas as operações para o role anon (usado pelo supabase-js client)
GRANT ALL ON public.tasks_banco_de_dados TO anon;
GRANT ALL ON public.tasks_engenharia_de_software TO anon;
GRANT ALL ON public.tasks_linguagem_de_programacao TO anon;
GRANT ALL ON public.tasks_front_end TO anon;
GRANT ALL ON public.tasks_redes TO anon;
GRANT ALL ON public.tasks_projeto_de_extensao TO anon;
GRANT ALL ON public.tasks_projeto_integrador TO anon;
GRANT ALL ON public.subscriptions TO anon;

-- Libera também para o role authenticated
GRANT ALL ON public.tasks_banco_de_dados TO authenticated;
GRANT ALL ON public.tasks_engenharia_de_software TO authenticated;
GRANT ALL ON public.tasks_linguagem_de_programacao TO authenticated;
GRANT ALL ON public.tasks_front_end TO authenticated;
GRANT ALL ON public.tasks_redes TO authenticated;
GRANT ALL ON public.tasks_projeto_de_extensao TO authenticated;
GRANT ALL ON public.tasks_projeto_integrador TO authenticated;
GRANT ALL ON public.subscriptions TO authenticated;

-- Verifica se ficou OK
SELECT tablename, has_table_privilege('anon', 'public.' || tablename, 'SELECT') as can_select,
       has_table_privilege('anon', 'public.' || tablename, 'INSERT') as can_insert,
       has_table_privilege('anon', 'public.' || tablename, 'UPDATE') as can_update,
       has_table_privilege('anon', 'public.' || tablename, 'DELETE') as can_delete
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename LIKE 'tasks_%' OR tablename = 'subscriptions';
