import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const ALLOWED_TYPES = new Set([
  'MOTIVATION_LETTER',
  'STATEMENT_OF_PURPOSE',
  'PERSONAL_STATEMENT',
  'SCHOLARSHIP_ESSAY',
  'ACADEMIC_ESSAY',
  'RESEARCH_PROPOSAL',
  'UNIVERSITY_APPLICATION_ESSAY',
  'CV',
  'COVER_LETTER',
]);

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  const documents = await prisma.writingDocument.findMany({
    where: { userId },
    include: {
      revisions: {
        orderBy: { version: 'desc' },
        take: 15,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const documentId = typeof body.documentId === 'string' ? body.documentId.trim() : '';
    const type = String(body.type || 'MOTIVATION_LETTER').trim();
    const title = String(body.title || 'Без названия').trim().slice(0, 200);
    const targetProgram = String(body.targetProgram || '').trim().slice(0, 200) || null;
    const language = ['RU', 'KK', 'EN'].includes(body.language) ? body.language : 'EN';
    const content = String(body.content || '');
    const changeNote = String(body.changeNote || '').trim().slice(0, 250) || null;

    if (!ALLOWED_TYPES.has(type)) {
      return NextResponse.json({ error: 'Недопустимый тип документа' }, { status: 400 });
    }

    if (content.length > 50000) {
      return NextResponse.json({ error: 'Текст превышает лимит 50 000 символов' }, { status: 400 });
    }

    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

    if (documentId) {
      // Проверяем, что документ принадлежит текущему пользователю
      const existing = await prisma.writingDocument.findFirst({
        where: { id: documentId, userId },
        include: {
          revisions: {
            orderBy: { version: 'desc' },
            take: 1,
          },
        },
      });

      if (!existing) {
        return NextResponse.json({ error: 'Документ не найден' }, { status: 404 });
      }

      const nextVersion = (existing.revisions[0]?.version || 0) + 1;

      const updated = await prisma.writingDocument.update({
        where: { id: existing.id },
        data: {
          type: type as never,
          title,
          targetProgram,
          language,
          content,
          wordCount,
          revisions: {
            create: {
              version: nextVersion,
              content,
              changeNote,
            },
          },
        },
      });

      return NextResponse.json({ document: updated, version: nextVersion });
    }

    // Создаём новый документ с версией v1
    const created = await prisma.writingDocument.create({
      data: {
        userId,
        type: type as never,
        title,
        targetProgram,
        language,
        content,
        wordCount,
        revisions: {
          create: {
            version: 1,
            content,
            changeNote: changeNote || 'Первоначальный черновик',
          },
        },
      },
    });

    return NextResponse.json({ document: created, version: 1 }, { status: 201 });
  } catch (err) {
    console.error('[Writing API Error]:', err);
    return NextResponse.json({ error: 'Ошибка сохранения документа' }, { status: 500 });
  }
}
