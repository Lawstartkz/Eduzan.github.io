import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ courseId: z.string().min(1) });

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Некорректный курс." }, { status: 400 });
  const course = await prisma.course.findFirst({ where: { id: parsed.data.courseId, status: "PUBLISHED" } });
  if (!course) return NextResponse.json({ error: "Курс не найден." }, { status: 404 });
  const enrollment = await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    update: { status: "ACTIVE" },
    create: { userId: session.user.id, courseId: course.id }
  });
  return NextResponse.json({ ok: true, enrollmentId: enrollment.id }, { status: 201 });
}
