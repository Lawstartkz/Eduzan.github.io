import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function LegalKazakhPage() {
  const terms = await prisma.legalTerm.findMany({
    where: { domain: 'LEGAL_KAZAKH' },
    include: { source: true },
    orderBy: { termKk: 'asc' },
    take: 100,
  }).catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Legal Kazakh: Қазақ заң терминологиясы</h1>
      <p className="mt-2 text-stone-700">Официальные юридические термины РК со ссылками на ИПС «Әділет» и Termincom.kz.</p>
      <div className="mt-6 space-y-4">
        {terms.map((t) => (
          <article key={t.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="text-base font-bold">{t.termKk} — {t.termRu} ({t.termEn})</div>
            <p className="mt-2 text-sm text-stone-700">{t.definitionKk}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
