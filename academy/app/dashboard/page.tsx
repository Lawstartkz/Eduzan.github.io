import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
​export const dynamic = 'force-dynamic';
​export default async function DashboardPage() {
const session = await getServerSession(authOptions);
const sessionUser = session?.user as { id?: string; email?: string; role?: string } | undefined;
​if (!sessionUser?.id) {
redirect('/login');
}
​const user = await prisma.user.findUnique({
where: { id: sessionUser.id },
include: {
enrollments: {
include: {
course: {
include: {
modules: {
include: { lessons: true },
},
},
},
},
orderBy: { enrolledAt: 'desc' },
},
lessonProgress: {
where: { completed: true },
},
quizAttempts: {
include: { quiz: true },
orderBy: { createdAt: 'desc' },
take: 15,
},
termBookmarks: {
include: { term: true },
orderBy: { createdAt: 'desc' },
},
resourceBookmarks: {
include: { resource: true },
orderBy: { createdAt: 'desc' },
},
writingDocuments: {
include: { revisions: true },
orderBy: { updatedAt: 'desc' },
},
},
});
​if (!user) {
redirect('/login');
}
​const completedLessonIds = new Set(user.lessonProgress.map((p) => p.lessonId));
const isAdmin = user.role === 'ADMIN' || user.role === 'SUPERADMIN';
​return (
<div className="mx-auto max-w-6xl px-4 py-8">
{/* Профиль пользователя */}
<section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6">
<div>
<p className="font-mono text-xs uppercase tracking-wider text-[#55705A]">
Единый личный кабинет EduZan 2.0
</p>
<h1 className="mt-1 font-serif text-2xl font-bold text-stone-900">
{user.fullName || user.email}
</h1>
<p className="mt-1 text-xs text-stone-500">
Email: {user.email} · Роль: <strong>{user.role}</strong> · Язык:{' '}
<strong>{user.preferredLocale}</strong>
</p>
</div>
​<div className="flex flex-wrap gap-2">
{isAdmin && (
<Link
href="/admin"
className="rounded-lg border border-amber-700 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100"
>
Панель администратора →
</Link>
)}
<Link
href="/courses"
className="rounded-lg bg-[#55705A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#445b48]"
>
Каталог курсов
</Link>
<Link
href="/writing"
className="rounded-lg border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
>
Студия писем и эссе
</Link>
</div>
</section>
​{/* Сводная статистика */}
<div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
<div className="rounded-xl border border-stone-200 bg-white p-4">
<div className="font-serif text-2xl font-bold text-stone-900">
{user.enrollments.length}
</div>
<div className="text-xs text-stone-500">Мои курсы</div>
</div>
<div className="rounded-xl border border-stone-200 bg-white p-4">
<div className="font-serif text-2xl font-bold text-stone-900">
{completedLessonIds.size}
</div>
<div className="text-xs text-stone-500">Пройдено уроков</div>
</div>
<div className="rounded-xl border border-stone-200 bg-white p-4">
<div className="font-serif text-2xl font-bold text-stone-900">
{user.quizAttempts.length}
</div>
<div className="text-xs text-stone-500">Попыток тестов</div>
</div>
<div className="rounded-xl border border-stone-200 bg-white p-4">
<div className="font-serif text-2xl font-bold text-stone-900">
{user.termBookmarks.length + user.resourceBookmarks.length}
</div>
<div className="text-xs text-stone-500">Избранное</div>
</div>
<div className="rounded-xl border border-stone-200 bg-white p-4">
<div className="font-serif text-2xl font-bold text-stone-900">
{user.writingDocuments.length}
</div>
<div className="text-xs text-stone-500">Мои эссе и письма</div>
</div>
</div>
​{/* 1. Мои курсы и прогресс */}
<section className="mt-8">
<h2 className="font-serif text-xl font-bold text-stone-900">
Мои курсы и прогресс обучения
</h2>
{user.enrollments.length === 0 ? (
<div className="mt-3 rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-600">
Вы ещё не записаны ни на один курс.{' '}
<Link href="/courses" className="font-semibold text-[#55705A] underline">
Выбрать курс →
</Link>
</div>
) : (
<div className="mt-3 grid gap-4 md:grid-cols-2">
{user.enrollments.map((enr) => {
const allLessons = enr.course.modules.flatMap((m) => m.lessons);
const doneCount = allLessons.filter((l) => completedLessonIds.has(l.id)).length;
const pct =
allLessons.length > 0 ? Math.round((doneCount / allLessons.length) * 100) : 0;
​return (
<div key={enr.id} className="rounded-xl border border-stone-200 bg-white p-5">
<div className="flex items-center justify-between text-xs font-mono text-stone-500">
<span>{enr.course.section}</span>
<span>
{doneCount} / {allLessons.length} уроков ({pct}%)
</span>
</div>
<h3 className="mt-1 text-lg font-bold text-stone-900">{enr.course.titleRu}</h3>
<div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-100">
<div
className="h-full bg-[#55705A]"
style={{ width: ${pct}% }}
/>
</div>
<div className="mt-4">
<Link
href={/courses/${enr.course.slug}}
className="text-xs font-bold text-[#55705A] hover:underline"
>
Продолжить обучение →
</Link>
</div>
</div>
);
})}
</div>
)}
</section>
​{/* 2. Результаты тестов и история попыток */}
<section className="mt-8">
<h2 className="font-serif text-xl font-bold text-stone-900">
Результаты тестов и история попыток
</h2>
{user.quizAttempts.length === 0 ? (
<p className="mt-2 text-sm text-stone-600">Попыток прохождения тестов пока нет.</p>
) : (
<div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
<table className="w-full text-left text-xs">
<thead className="border-b border-stone-200 bg-stone-50 font-mono uppercase text-stone-500">
<tr>
<th className="px-4 py-3">Тест</th>
<th className="px-4 py-3">Результат</th>
<th className="px-4 py-3">Статус</th>
<th className="px-4 py-3">Действие</th>
</tr>
</thead>
<tbody className="divide-y divide-stone-100">
{user.quizAttempts.map((att) => (
<tr key={att.id}>
<td className="px-4 py-3 font-semibold text-stone-900">{att.quiz.titleRu}</td>
<td className="px-4 py-3 font-mono">
{att.score}/{att.maxScore} ({att.percentage}%)
</td>
<td className="px-4 py-3">
<span
className={rounded px-2 py-0.5 font-mono font-bold ${ att.passed ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800' }}
>
{att.passed ? 'СДАНО' : 'НЕ СДАНО'}
</span>
</td>
<td className="px-4 py-3">
<Link
href={/tests/${att.quizId}}
className="font-semibold text-blue-700 underline"
>
Пройти повторно
</Link>
</td>
</tr>
))}
</tbody>
</table>
</div>
)}
</section>
​{/* 3. Мои эссе, мотивационные письма и черновики */}
<section className="mt-8">
<div className="flex items-center justify-between">
<h2 className="font-serif text-xl font-bold text-stone-900">
Мои эссе, мотивационные письма и черновики
</h2>
<Link href="/writing" className="text-xs font-bold text-[#55705A] hover:underline">
Открыть редактор →
</Link>
</div>
{user.writingDocuments.length === 0 ? (
<p className="mt-2 text-sm text-stone-600">
У вас пока нет сохранённых черновиков в студии Academic Writing.
</p>
) : (
<div className="mt-3 grid gap-3 md:grid-cols-2">
{user.writingDocuments.map((doc) => (
<div key={doc.id} className="rounded-xl border border-stone-200 bg-white p-4">
<div className="flex items-center justify-between font-mono text-xs text-stone-500">
<span>{doc.type}</span>
<span>
Версий: {doc.revisions.length} · {doc.wordCount} слов
</span>
</div>
<h3 className="mt-1 font-bold text-stone-900">{doc.title}</h3>
{doc.targetProgram && (
<p className="text-xs text-stone-500">Программа: {doc.targetProgram}</p>
)}
<div className="mt-3">
<Link href="/writing" className="text-xs font-semibold text-blue-700 underline">
Редактировать и смотреть историю версий →
</Link>
</div>
</div>
))}
</div>
)}
</section>
​{/* 4. Избранные термины и сохранённые ресурсы */}
<section className="mt-8 grid gap-6 md:grid-cols-2">
<div>
<h2 className="font-serif text-lg font-bold text-stone-900">
Избранные термины ({user.termBookmarks.length})
</h2>
<ul className="mt-3 space-y-2">
{user.termBookmarks.map((b) => (
<li
key={b.id}
className="rounded-lg border border-stone-200 bg-white p-3 text-xs"
>
<div className="font-bold text-stone-900">
{b.term.termEn} — {b.term.termRu}
</div>
<div className="text-stone-500">KK: {b.term.termKk}</div>
</li>
))}
</ul>
</div>
​<div>
<h2 className="font-serif text-lg font-bold text-stone-900">
Сохранённые ресурсы ({user.resourceBookmarks.length})
</h2>
<ul className="mt-3 space-y-2">
{user.resourceBookmarks.map((b) => (
<li
key={b.id}
className="rounded-lg border border-stone-200 bg-white p-3 text-xs"
>
<a
href={b.resource.url}
target="_blank"
rel="noopener noreferrer"
className="font-bold text-blue-700 underline"
>
{b.resource.titleRu} ↗
</a>
<div className="text-stone-500">{b.resource.category}</div>
</li>
))}
</ul>
</div>
</section>
</div>
);
}
