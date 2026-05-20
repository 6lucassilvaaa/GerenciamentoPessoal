export type Priority = 'alta' | 'média' | 'baixa';
export type TaskStatus = 'pendente' | 'em_andamento' | 'concluída' | 'atrasada';
export type BillingCycle = 'mensal' | 'anual' | 'semanal' | 'único';

export interface AttachmentLink {
  id: string;
  url: string;
  label: string;
}

export interface AttachmentFile {
  id: string;
  name: string;
  size: number; // bytes
  type: string;
  url: string;
}

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string; // ISO date string YYYY-MM-DD
  createdAt: string; // ISO datetime string
  attachmentFiles: AttachmentFile[];
  attachmentLinks: AttachmentLink[];
  attachmentImages: AttachmentFile[];
  tags: string[];
}

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  colorClass: string;
  bgColorClass: string;
  borderColorClass: string;
  iconName: string;
  description: string;
}

export interface Subscription {
  id: string;
  name: string;
  description: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string; // ISO datetime string
  url: string;
  category: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export const SUBJECTS: Subject[] = [
  {
    id: 'banco-de-dados',
    name: 'Banco de Dados',
    shortName: 'BD',
    colorClass: 'text-violet-700',
    bgColorClass: 'bg-violet-100',
    borderColorClass: 'border-violet-300',
    iconName: 'database',
    description: 'Modelagem, SQL, normalização e administração de bancos de dados relacionais e NoSQL.',
  },
  {
    id: 'engenharia-de-software',
    name: 'Engenharia de Software',
    shortName: 'ES',
    colorClass: 'text-blue-700',
    bgColorClass: 'bg-blue-100',
    borderColorClass: 'border-blue-300',
    iconName: 'layers',
    description: 'Metodologias ágeis, padrões de projeto, testes e documentação de sistemas.',
  },
  {
    id: 'linguagem-de-programacao',
    name: 'Linguagem de Programação',
    shortName: 'LP',
    colorClass: 'text-emerald-700',
    bgColorClass: 'bg-emerald-100',
    borderColorClass: 'border-emerald-300',
    iconName: 'code-2',
    description: 'Paradigmas de programação, compiladores, tipagem e estruturas de controle.',
  },
  {
    id: 'front-end',
    name: 'Front-End',
    shortName: 'FE',
    colorClass: 'text-amber-700',
    bgColorClass: 'bg-amber-100',
    borderColorClass: 'border-amber-300',
    iconName: 'monitor',
    description: 'HTML, CSS, JavaScript, frameworks modernos e acessibilidade web.',
  },
  {
    id: 'redes',
    name: 'Redes',
    shortName: 'RD',
    colorClass: 'text-red-700',
    bgColorClass: 'bg-red-100',
    borderColorClass: 'border-red-300',
    iconName: 'network',
    description: 'Protocolos TCP/IP, roteamento, segurança de redes e arquitetura cliente-servidor.',
  },
  {
    id: 'projeto-de-extensao',
    name: 'Projeto de Extensão',
    shortName: 'PE',
    colorClass: 'text-cyan-700',
    bgColorClass: 'bg-cyan-100',
    borderColorClass: 'border-cyan-300',
    iconName: 'users',
    description: 'Atividades de extensão universitária com impacto na comunidade externa.',
  },
  {
    id: 'projeto-integrador',
    name: 'Projeto Integrador',
    shortName: 'PI',
    colorClass: 'text-purple-700',
    bgColorClass: 'bg-purple-100',
    borderColorClass: 'border-purple-300',
    iconName: 'git-merge',
    description: 'Projeto multidisciplinar integrando conhecimentos de todas as disciplinas do semestre.',
  },
];
