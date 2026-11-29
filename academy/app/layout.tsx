import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import UnifiedHeader from './components/UnifiedHeader';
import './globals.css';
export const metadata: Metadata = {
title: 'EduZan 2.0 — Единая образовательная платформа по праву',
description:
'Образование в Казахстане и за рубежом, Legal English, Legal Kazakh, юридические ресурсы, словари и Academic Writing.',
};
export default async function RootLayout({
children,
}: {
children: React.ReactNode;
}) {
const session = await getServerSession(authOptions);
const user = session?.user as { id?: string; role?: string } | undefined;
const isAuthenticated = Boolean(user?.id);
const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
return (
<html lang="ru">
<body className="min-h-screen flex flex-col bg-[#FFFAF2] text-stone-900 antialiased">
<UnifiedHeader isAuthenticated={isAuthenticated} isAdmin={isAdmin} />
<main id="main" className="flex-1">
{children}
</main>
<footer className="mt-12 border-t border-stone-200 bg-white py-8 text-xs text-stone-600">
<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4">
<div>
<strong className="text-stone-900">EduZan 2.0</strong> — единый навигатор и
образовательная среда по юридическому образованию (RU / KK / EN).
</div>
<div className="flex flex-wrap gap-4">
<a href="/kazakhstan" className="hover:underline">
Казахстан
</a>
<a href="/international" className="hover:underline">
Зарубежье
</a>
<a href="/legal-english" className="hover:underline">
Legal English
</a>
<a href="/legal-kazakh" className="hover:underline">
Legal Kazakh
</a>
<a href="/resources" className="hover:underline">
Ресурсы
</a>
<a href="/writing" className="hover:underline">
Academic Writing
</a>
</div>
</div>
</footer>
</body>
</html>
);
}
