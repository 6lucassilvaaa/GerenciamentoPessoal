import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Mapa: subjectId → nome da tabela no Supabase
export const subjectTableMap: Record<string, string> = {
  'banco-de-dados': 'tasks_banco_de_dados',
  'engenharia-de-software': 'tasks_engenharia_de_software',
  'linguagem-de-programacao': 'tasks_linguagem_de_programacao',
  'front-end': 'tasks_front_end',
  'redes': 'tasks_redes',
  'projeto-de-extensao': 'tasks_projeto_de_extensao',
  'projeto-integrador': 'tasks_projeto_integrador',
};

// Faz upload de um File para o bucket "attachments" e retorna a URL pública
export async function uploadAttachment(file: File, folder: string = 'misc'): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'bin';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage.from('attachments').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw new Error(`Upload falhou: ${error.message}`);

  const { data } = supabase.storage.from('attachments').getPublicUrl(path);
  return data.publicUrl;
}

// Remove um arquivo do bucket a partir da sua URL pública
export async function deleteAttachment(publicUrl: string): Promise<void> {
  const url = new URL(publicUrl);
  // path começa após "/storage/v1/object/public/attachments/"
  const prefix = '/storage/v1/object/public/attachments/';
  const filePath = url.pathname.startsWith(prefix)
    ? url.pathname.slice(prefix.length)
    : url.pathname.split('/attachments/')[1];

  if (!filePath) return;
  await supabase.storage.from('attachments').remove([filePath]);
}
