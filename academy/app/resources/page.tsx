import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function ResourcesPage() {
  const resources = await prisma.legalResource.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  }).catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Юридические ресурсы и словари EduZan</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {resources.map((r) => (
          <article key={r.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-lg font-bold text-blue-700 underline">{r.titleRu} ↗</a>
            <p className="mt-2 text-sm text-stone-700">{r.descriptionRu}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
