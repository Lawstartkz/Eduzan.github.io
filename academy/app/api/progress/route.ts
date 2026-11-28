import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ lessonId: z.string().min(1) });

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Некорректный урок." }, { status: 400 });

  const lesson = await prisma.lesson.findUnique({ where: { id: parsed.data.lessonId }, include: { module: { include: { course: true } } } });
  if (!lesson || lesson.module.course.status !== "PUBLISHED") return NextResponse.json({ error: "Урок не найден." }, { status: 404 });
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: lesson.module.courseId } }
  });
  if (!enrollment || enrollment.status !== "ACTIVE") return NextResponse.json({ error: "Сначала запишитесь на курс." }, { status: 403 });

  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } },
    update: {},
    create: { userId: session.user.id, lessonId: lesson.id }
  });
  return NextResponse.json({ ok: true, completedAt: progress.completedAt });
}
