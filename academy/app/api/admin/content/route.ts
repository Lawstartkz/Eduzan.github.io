import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;

  if (!user?.id || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN')) {
    return NextResponse.json({ error: 'Доступ запрещён (требуется роль ADMIN)' }, { status: 403 });
  }

  const formData = await req.formData();
  const entity = String(formData.get('entity') || '');

  try {
    if (entity === 'COURSE') {
      const slug = String(formData.get('slug') || '').trim();
      const section = String(formData.get('section') || 'LEGAL_ENGLISH').trim();
      const titleRu = String(formData.get('titleRu') || '').trim();
      const titleKk = String(formData.get('titleKk') || '').trim();
      const titleEn = String(formData.get('titleEn') || '').trim();
      const descriptionRu = String(formData.get('descriptionRu') || '').trim();

      const course = await prisma.course.create({
        data: {
          slug,
          section,
          titleRu,
          titleKk: titleKk || titleRu,
          titleEn: titleEn || titleRu,
          descriptionRu,
          descriptionKk: descriptionRu,
          descriptionEn: descriptionRu,
          isPublished: true,
        },
      });

      await prisma.auditLog.create({
        data: { actorId: user.id, action: 'CREATE_COURSE', entity: 'Course', entityId: course.id },
      });
    } else if (entity === 'SOURCE') {
      const code = String(formData.get('code') || '').trim().toUpperCase();
      const titleRu = String(formData.get('titleRu') || '').trim();
      const titleKk = String(formData.get('titleKk') || '').trim();
      const titleEn = String(formData.get('titleEn') || '').trim();
      const url = String(formData.get('url') || '').trim();
      const publisher = String(formData.get('publisher') || '').trim();

      if (!isValidHttpUrl(url)) {
        return NextResponse.json({ error: 'Некорректный URL источника' }, { status: 400 });
      }

      const source = await prisma.officialSource.create({
        data: {
          code,
          titleRu,
          titleKk: titleKk || titleRu,
          titleEn: titleEn || titleRu,
          url,
          publisher,
          isOfficial: true,
        },
      });

      await prisma.auditLog.create({
        data: { actorId: user.id, action: 'CREATE_SOURCE', entity: 'OfficialSource', entityId: source.id },
      });
    } else if (entity === 'TERM') {
      const domain = String(formData.get('domain') || 'LEGAL_ENGLISH') as
        | 'LEGAL_ENGLISH'
        | 'LEGAL_KAZAKH'
        | 'GENERAL_DICTIONARY';
      const verificationStatus = String(formData.get('verificationStatus') || 'PENDING_REVIEW') as
        | 'VERIFIED'
        | 'PENDING_REVIEW'
        | 'DISPUTED';
      const category = String(formData.get('category') || '').trim();
      const termEn = String(formData.get('termEn') || '').trim();
      const termRu = String(formData.get('termRu') || '').trim();
      const termKk = String(formData.get('termKk') || '').trim();
      const definitionRu = String(formData.get('definitionRu') || '').trim();
      const definitionKk = String(formData.get('definitionKk') || '').trim();
      const definitionEn = String(formData.get('definitionEn') || '').trim();
      const sourceId = String(formData.get('sourceId') || '').trim() || null;
      const sourceArticle = String(formData.get('sourceArticle') || '').trim() || null;

      const slug = `${termEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;

      const term = await prisma.legalTerm.create({
        data: {
          slug,
          domain,
          category,
          termEn,
          termRu,
          termKk,
          definitionRu,
          definitionKk: definitionKk || definitionRu,
          definitionEn: definitionEn || definitionRu,
          verificationStatus,
          sourceId,
          sourceArticle,
          verifiedBy: verificationStatus === 'VERIFIED' ? user.id : null,
          verifiedAt: verificationStatus === 'VERIFIED' ? new Date() : null,
        },
      });

      await prisma.auditLog.create({
        data: { actorId: user.id, action: 'CREATE_TERM', entity: 'LegalTerm', entityId: term.id },
      });
    } else if (entity === 'RESOURCE') {
      const category = String(formData.get('category') || 'KZ_LEGISLATION') as never;
      const titleRu = String(formData.get('titleRu') || '').trim();
      const titleKk = String(formData.get('titleKk') || '').trim();
      const titleEn = String(formData.get('titleEn') || '').trim();
      const url = String(formData.get('url') || '').trim();
      const descriptionRu = String(formData.get('descriptionRu') || '').trim();

      if (!isValidHttpUrl(url)) {
        return NextResponse.json({ error: 'Некорректный URL ресурса' }, { status: 400 });
      }

      const resource = await prisma.legalResource.create({
        data: {
          category,
          titleRu,
          titleKk: titleKk || titleRu,
          titleEn: titleEn || titleRu,
          descriptionRu,
          descriptionKk: descriptionRu,
          descriptionEn: descriptionRu,
          url,
          isOfficial: true,
          isPublished: true,
        },
      });

      await prisma.auditLog.create({
        data: { actorId: user.id, action: 'CREATE_RESOURCE', entity: 'LegalResource', entityId: resource.id },
      });
    }

    return NextResponse.redirect(new URL('/admin', req.url), { status: 303 });
  } catch (err) {
    console.error('[Admin Content API Error]:', err);
    return NextResponse.json({ error: 'Ошибка сохранения данных в БД' }, { status: 500 });
  }
        }
