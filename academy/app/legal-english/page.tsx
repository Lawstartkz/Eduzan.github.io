import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const MODULES = [
  'Foundations',
  'Contracts and Legal Drafting',
  'Legal Correspondence',
  'Negotiations',
  'Oral Advocacy',
  'International Law',
  'Corporate and Commercial Law',
];

export default async function LegalEnglishPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || '').trim();
  const category = (params.category || '').trim();

  const [courses, terms] = await Promise.all([
    prisma.course.findMany({
      where: { isPublished: true, section: 'LEGAL_ENGLISH' },
      include: { modules: { include: { lessons: true } } },
      orderBy: { createdAt: 'asc' },
    }).catch(() => []),
    prisma.legalTerm.findMany({
      where: {
        domain: 'LEGAL_ENGLISH',
        ...(category ? { category } : {}),
        ...(q
          ? {
              OR: [
                { termEn: { contains: q, mode: 'insensitive' } },
                { termRu: { contains: q, mode: 'insensitive' } },
                { termKk: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { source: true },
      orderBy: { termEn: 'asc' },
      take: 100,
    }).catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Legal English: курс и словарь</h1>
      <p className="mt-2 text-stone-700">Тематические направления и проверяемые термины с указанием юрисдикции.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((mod) => (
          <Link key={mod} href={`/legal-english?category=${encodeURIComponent(mod)}`} className="rounded-lg border border-stone-200 bg-white p-4 hover:border-emerald-700">
            <div className="text-sm font-semibold">{mod}</div>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {courses.map((c) => (
          <div key={c.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-lg font-bold">{c.titleRu}</h2>
            <p className="mt-1 text-sm text-stone-600">{c.descriptionRu}</p>
            <Link href={`/courses/${c.slug}`} className="mt-3 inline-block rounded bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white">Открыть курс →</Link>
          </div>
        ))}
        {terms.map((t) => (
          <article key={t.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="text-lg font-bold">{t.termEn}</h3>
            <p className="text-sm text-emerald-800">RU: {t.termRu} · KK: {t.termKk}</p>
            <p className="mt-2 text-sm text-stone-700">{t.definitionEn}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
