import Link from 'next/link';
import { prisma } from '@/lib/prisma';
​export const dynamic = 'force-dynamic';
​const SECTIONS = [
{
code: 'Раздел A',
title: 'Образование в Казахстане',
desc: 'Университеты РК, каталог юридических программ, бакалавриат, второе высшее, магистратура (M078), международное право и чек-лист поступления.',
href: '/kazakhstan',
badge: 'Каталог вузов и гранты РК',
},
{
code: 'Раздел B',
title: 'Международное образование',
desc: 'Зарубежные университеты (Великобритания, Европа, США, Канада, Азия), программы LL.M., стипендии (Болашак, Chevening, Fulbright, DAAD, Erasmus) и академическая мобильность.',
href: '/international',
badge: 'LL.M. и стипендии',
},
{
code: 'Раздел C',
title: 'Legal English',
desc: 'Полноценный курс юридического английского (Foundations, Contracts, Correspondence, Negotiations, Oral Advocacy) и проверяемый словарь с юрисдикциями.',
href: '/legal-english',
badge: 'Курс + Словарь 500–1000+',
},
{
code: 'Раздел D',
title: 'Legal Kazakh',
desc: 'Қазақ заң терминологиясы: русско-казахско-английские соответствия, правовые примеры и прямые ссылки на НПА РК (ИПС «Әділет», Termincom.kz).',
href: '/legal-kazakh',
badge: 'Верифицировано по НПА РК',
},
{
code: 'Разделы E & F',
title: 'Юридические ресурсы и словари',
desc: 'Единый поиск и фильтрация по законодательству РК, международному праву, судебным базам, юридическим библиотекам и отраслевым словарям.',
href: '/resources',
badge: 'Единый каталог и поиск',
},
{
code: 'Раздел G',
title: 'Academic & Application Writing',
desc: 'Подготовка Motivation Letter, Statement of Purpose, Personal Statement, Scholarship Essays, Research Proposal и CV с сохранением черновиков и историей редакций.',
href: '/writing',
badge: 'Студия письма и версии',
},
];
​export default async function HomePage() {
const [coursesCount, termsCount, resourcesCount, recentCourses] = await Promise.all([
prisma.course.count({ where: { isPublished: true } }).catch(() => 0),
prisma.legalTerm.count().catch(() => 0),
prisma.legalResource.count({ where: { isPublished: true } }).catch(() => 0),
prisma.course
.findMany({
where: { isPublished: true },
include: { modules: true },
orderBy: { createdAt: 'desc' },
take: 4,
})
.catch(() => []),
]);
​return (
<div className="mx-auto max-w-6xl px-4 py-10">
{/* Главный блок (Hero) */}
<section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
<p className="font-mono text-xs uppercase tracking-widest text-[#55705A]">
EduZan 2.0 · Единая образовательная экосистема по праву (RU / KK / EN)
</p>
<h1 className="mt-3 max-w-3xl font-serif text-3xl font-bold leading-tight text-stone-900 sm:text-5xl">
Навигатор по юридическому образованию, языкам права и обучению
</h1>
<p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700">
Вся экосистема EduZan на одном домене с единым личным кабинетом: вузы Казахстана и мира,
проверенные юридические словари, курсы Legal English и Legal Kazakh, базы правовых
ресурсов и рабочая студия для подготовки мотивационных писем и эссе.
</p>
​<div className="mt-6 flex flex-wrap gap-3">
<Link
href="/courses"
className="rounded-lg bg-[#55705A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#445b48]"
>
Перейти к курсам Academy →
</Link>
<Link
href="/writing"
className="rounded-lg border border-stone-900 bg-white px-5 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100"
>
Открыть студию писем и эссе
</Link>
<Link
href="/dashboard"
className="rounded-lg border border-stone-300 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100"
>
Единый личный кабинет
</Link>
</div>
​{/* Сводные показатели базы данных */}
<div className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-200 pt-6 sm:grid-cols-4">
<div>
<div className="font-serif text-2xl font-bold text-stone-900">{coursesCount}</div>
<div className="text-xs text-stone-500">Интерактивных курсов</div>
</div>
<div>
<div className="font-serif text-2xl font-bold text-stone-900">{termsCount}</div>
<div className="text-xs text-stone-500">Терминов с источниками</div>
</div>
<div>
<div className="font-serif text-2xl font-bold text-stone-900">{resourcesCount}</div>
<div className="text-xs text-stone-500">Проверенных ресурсов</div>
</div>
<div>
<div className="font-serif text-2xl font-bold text-stone-900">RU / KK / EN</div>
<div className="text-xs text-stone-500">Единая локализация</div>
</div>
</div>
</section>
​{/* Сетка всех разделов A–G */}
<section className="mt-12">
<div className="mb-5">
<h2 className="font-serif text-2xl font-bold text-stone-900">
Разделы единой платформы EduZan
</h2>
<p className="mt-1 text-sm text-stone-600">
Выберите направление обучения, справочник или инструмент подготовки документов.
</p>
</div>
​<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
{SECTIONS.map((sec) => (
<Link
key={sec.href}
href={sec.href}
className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 transition hover:border-[#55705A] hover:shadow-sm"
>
<div>
<div className="flex items-center justify-between gap-2">
<span className="font-mono text-xs font-semibold uppercase text-[#55705A]">
{sec.code}
</span>
<span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-[11px] text-stone-700">
{sec.badge}
</span>
</div>
<h3 className="mt-2 font-serif text-lg font-bold text-stone-900 group-hover:text-[#55705A]">
{sec.title}
</h3>
<p className="mt-2 text-sm leading-relaxed text-stone-600">{sec.desc}</p>
</div>
<div className="mt-4 text-xs font-bold text-stone-900 group-hover:underline">
Открыть раздел →
</div>
</Link>
))}
</div>
</section>
​{/* Популярные курсы Academy */}
{recentCourses.length > 0 && (
<section className="mt-12">
<div className="mb-5 flex items-end justify-between">
<div>
<h2 className="font-serif text-2xl font-bold text-stone-900">
Курсы самостоятельного обучения (LMS)
</h2>
<p className="mt-1 text-sm text-stone-600">
Записывайтесь на курсы, проходите уроки и тесты с сохранением прогресса в личном
кабинете.
</p>
</div>
<Link href="/courses" className="text-sm font-semibold text-[#55705A] hover:underline">
Все курсы →
</Link>
</div>
​<div className="grid gap-4 md:grid-cols-2">
{recentCourses.map((course) => (
<div key={course.id} className="rounded-xl border border-stone-200 bg-white p-5">
<div className="flex items-center justify-between text-xs font-mono text-stone-500">
<span>{course.section}</span>
<span>Модулей: {course.modules.length}</span>
</div>
<h3 className="mt-1.5 text-lg font-bold text-stone-900">{course.titleRu}</h3>
<p className="mt-1 line-clamp-2 text-sm text-stone-600">{course.descriptionRu}</p>
<div className="mt-4">
<Link
href={/courses/${course.slug}}
className="inline-block rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
>
Перейти к программе курса →
</Link>
</div>
</div>
))}
</div>
</section>
)}
</div>
);
}
