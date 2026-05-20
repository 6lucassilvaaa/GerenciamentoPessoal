import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '../styles/tailwind.css';
import { Toaster } from 'sonner';
import NotificationProvider from '@/components/NotificationProvider';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'AcadManager — Gestor de Atividades Acadêmicas',
  description: 'Organize tarefas, anexos e prazos das suas matérias em um só lugar. Gestão acadêmica pessoal simples e eficiente.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${plusJakartaSans.variable} dark`}>
      <body className={plusJakartaSans.className}>
        <NotificationProvider>
          {children}
        </NotificationProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-plus-jakarta-sans)',
              borderRadius: '12px',
              border: '1px solid var(--border)',
            },
          }}
        />
      </body>
    </html>
  );
}
