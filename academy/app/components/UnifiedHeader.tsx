
'use client';
​import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
​type UiLang = 'ru' | 'kk' | 'en';
​const NAV_LABELS: Record<
UiLang,
{
tagline: string;
kz: string;
intl: string;
legalEn: string;
legalKz: string;
resources: string;
writing: string;
courses: string;
searchPlaceholder: string;
dashboard: string;
login: string;
menuBtn: string;
}
​= {
ru: {
tagline: 'Единая образовательная экосистема по праву',
kz: 'Образование в РК',
intl: 'Зарубежье и стипендии',
legalEn: 'Legal English',
legalKz: 'Legal Kazakh',
resources: 'Ресурсы и словари',
writing: 'Academic Writing',
courses: 'Курсы Academy',
searchPlaceholder: 'Поиск по курсам, терминам и ресурсам...',
dashboard: 'Личный кабинет',
login: 'Войти',
menuBtn: 'Меню разделов',
},
kk: {
tagline: 'Құқық бойынша бірыңғай білім беру экожүйесі',
kz: 'ҚР-дағы білім',
intl: 'Шетел және стипендиялар',
legalEn: 'Legal English',
legalKz: 'Legal Kazakh',
resources: 'Ресурстар мен сөздіктер',
writing: 'Academic Writing',
courses: 'Academy курстары',
searchPlaceholder: 'Курстар, терминдер және ресурстар бойынша іздеу...',
dashboard: 'Жеке кабинет',
login: 'Кіру',
menuBtn: 'Бөлімдер мәзірі',
},
en: {
tagline: 'Unified Legal Education Ecosystem',
kz: 'Education in KZ',
intl: 'International & Scholarships',
legalEn: 'Legal English',
legalKz: 'Legal Kazakh',
resources: 'Resources & Dictionaries',
writing: 'Academic Writing',
courses: 'Academy Courses',
searchPlaceholder: 'Search courses, legal terms, resources...',
dashboard: 'Dashboard',
login: 'Sign In',
menuBtn: 'Menu',
},
};
​export default function UnifiedHeader({
isAuthenticated = false,
isAdmin = false,
}: {
isAuthenticated?: boolean;
isAdmin?: boolean;
}) {
const pathname = usePathname();
const router = useRouter();
const [lang, setLang] = useState<UiLang>('ru');
const [mobileOpen, setMobileOpen] = useState(false);
const [searchQuery, setSearchQuery] = useState('');
​const t = NAV_LABELS[lang];
​const navItems = [
{ href: '/kazakhstan', label: t.kz },
{ href: '/international', label: t.intl },
{ href: '/legal-english', label: t.legalEn },
{ href: '/legal-kazakh', label: t.legalKz },
{ href: '/resources', label: t.resources },
{ href: '/writing', label: t.writing },
{ href: '/courses', label: t.courses },
];
​function handleSearchSubmit(e: React.FormEvent) {
e.preventDefault();
const q = searchQuery.trim();
if (!q) return;
setMobileOpen(false);
router.push(/resources?q=${encodeURIComponent(q)});
}
​function handleLanguageSwitch(nextLang: UiLang) {
setLang(nextLang);
if (typeof document !== 'undefined') {
document.documentElement.lang = nextLang;
document.cookie = eduzan_locale=${nextLang.toUpperCase()}; path=/; max-age=31536000; SameSite=Lax;
}
}
​return (
<header className="sticky top-0 z-50 border-b border-stone-200 bg-[#FFFAF2]/95 backdrop-blur">
<div className="mx-auto max-w-6xl px-4 py-3">
{/* Верхняя панель: логотип, поиск, языки, кабинет */}
<div className="flex flex-wrap items-center justify-between gap-3">
<div className="flex items-center gap-3">
<Link
href="/"
className="font-serif text-xl font-bold tracking-widest text-stone-900"
aria-label="EduZan — на главную"
>
Edu<span className="text-[#55705A]">Zan</span>
</Link>
<span className="hidden text-xs font-mono uppercase tracking-wider text-stone-500 md:inline">
{t.tagline}
</span>
</div>
​{/* Глобальный поиск (десктоп) */}
<form onSubmit={handleSearchSubmit} className="hidden flex-1 max-w-sm md:flex">
<input
type="search"
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
placeholder={t.searchPlaceholder}
aria-label={t.searchPlaceholder}
className="w-full rounded-l-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs text-stone-900 focus:border-[#55705A] focus:outline-none"
/>
<button
type="submit"
className="rounded-r-full border border-l-0 border-stone-300 bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
>
🔍
</button>
</form>
​{/* Переключатель 3 языков (RU / KK / EN) и вход в кабинет */}
<div className="flex items-center gap-2">
<div
role="group"
aria-label="Язык интерфейса / Тіл / Language"
className="inline-flex overflow-hidden rounded-full border border-[#55705A] bg-white text-xs font-bold"
>
{(['ru', 'kk', 'en'] as UiLang[]).map((code) => (
<button
key={code}
type="button"
onClick={() => handleLanguageSwitch(code)}
aria-pressed={lang === code}
className={min-h-[34px] px-2.5 uppercase transition ${ lang === code ? 'bg-[#55705A] text-white' : 'text-stone-800 hover:bg-stone-100' }}
>
{code === 'ru' ? 'РУС' : code === 'kk' ? 'ҚАЗ' : 'ENG'}
</button>
))}
</div>
​{isAdmin && (
<Link
href="/admin"
className="hidden rounded-md border border-amber-700 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 sm:inline-block"
>
Admin
</Link>
)}
​<Link
href={isAuthenticated ? '/dashboard' : '/login'}
className="inline-flex min-h-[36px] items-center rounded-md bg-[#55705A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#445b48]"
>
{isAuthenticated ? t.dashboard : t.login}
</Link>
​<button
type="button"
onClick={() => setMobileOpen(!mobileOpen)}
aria-expanded={mobileOpen}
className="inline-flex min-h-[36px] items-center rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 lg:hidden"
>
{mobileOpen ? '✕' : ☰ ${t.menuBtn}}
</button>
</div>
</div>
​{/* Горизонтальное меню разделов A–G (десктоп) */}
<nav aria-label="Разделы EduZan 2.0" className="mt-2.5 hidden flex-wrap gap-1.5 lg:flex">
{navItems.map((item) => {
const active = pathname === item.href || pathname?.startsWith(${item.href}/);
return (
<Link
key={item.href}
href={item.href}
className={rounded-full px-3 py-1 text-xs font-semibold transition ${ active ? 'bg-stone-900 text-white' : 'border border-stone-200 bg-white text-stone-800 hover:border-stone-400' }}
>
{item.label}
</Link>
);
})}
</nav>
​{/* Адаптивное мобильное меню для Android / iOS */}
{mobileOpen && (
<div className="mt-3 space-y-3 border-t border-stone-200 pt-3 lg:hidden">
<form onSubmit={handleSearchSubmit} className="flex">
<input
type="search"
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
placeholder={t.searchPlaceholder}
className="flex-1 rounded-l-md border border-stone-300 bg-white px-3 py-2 text-sm"
/>
<button
type="submit"
className="rounded-r-md bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
>
Найти
</button>
</form>
​<nav aria-label="Мобильное меню разделов" className="grid gap-1.5">
{navItems.map((item) => {
const active = pathname === item.href;
return (
<Link
key={item.href}
href={item.href}
onClick={() => setMobileOpen(false)}
className={rounded-lg px-3 py-2.5 text-sm font-semibold ${ active ? 'bg-[#55705A] text-white' : 'border border-stone-200 bg-white text-stone-900' }}
>
{item.label}
</Link>
);
})}
{isAdmin && (
<Link
href="/admin"
onClick={() => setMobileOpen(false)}
className="rounded-lg border border-amber-700 bg-amber-50 px-3 py-2.5 text-sm font-bold text-amber-950"
>
Административная панель
</Link>
)}
</nav>
</div>
)}
</div>
</header>
);
}
