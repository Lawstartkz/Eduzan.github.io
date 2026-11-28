import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPassedTestEmail } from "@/lib/mailer";
import { z } from "zod";

const submissionSchema = z.object({ answers: z.array(z.object({ questionId: z.string().min(1), optionId: z.string().min(1) })).min(1) });

export async function POST(request: Request, { params }: { params: Promise<{ testId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 });
  const { testId } = await params;
  const parsed = submissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Отправьте ответы на вопросы теста." }, { status: 400 });
  const test = await prisma.courseTest.findFirst({ where: { id: testId, isPublished: true, course: { status: "PUBLISHED" } }, include: { course: { include: { translations: { where: { language: "ru" } } } }, questions: { include: { options: true }, orderBy: { position: "asc" } } } });
  if (!test || !test.questions.length) return NextResponse.json({ error: "Тест не найден или пока недоступен." }, { status: 404 });
  const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: session.user.id, courseId: test.courseId } } });
  if (!enrollment || enrollment.status !== "ACTIVE") return NextResponse.json({ error: "Сначала запишитесь на курс." }, { status: 403 });
  const submitted = parsed.data.answers;
  if (submitted.length !== test.questions.length || new Set(submitted.map(a => a.questionId)).size !== test.questions.length) return NextResponse.json({ error: "Количество ответов не совпадает с количеством вопросов." }, { status: 400 });
  const answerMap = new Map(submitted.map(a => [a.questionId, a.optionId]));
  for (const q of test.questions) {
    const optionId = answerMap.get(q.id);
    if (!optionId || !q.options.some(o => o.id === optionId)) return NextResponse.json({ error: "Обнаружен некорректный вариант ответа." }, { status: 400 });
  }
  const correct = test.questions.filter(q => q.options.some(o => o.id === answerMap.get(q.id) && o.isCorrect)).length;
  const score = Math.round((correct / test.questions.length) * 100);
  const passed = score >= test.passingScore;
  const attempt = await prisma.testAttempt.create({ data: { userId: session.user.id, testId: test.id, score, passed, status: passed ? "PASSED" : "FAILED", responses: { create: test.questions.map(q => ({ questionId: q.id, selectedId: answerMap.get(q.id)!, isCorrect: q.options.some(o => o.id === answerMap.get(q.id) && o.isCorrect) })) } } });
  let emailSent = false;
  if (passed && session.user.email) {
    try {
      const result = await sendPassedTestEmail({ to: session.user.email, name: session.user.name, course: test.course.translations[0]?.title ?? test.course.slug, test: test.title, score });
      emailSent = result.sent;
    } catch (error) { console.error("Не удалось отправить уведомление о тесте:", error); }
  }
  return NextResponse.json({ ok: true, attemptId: attempt.id, score, passed, passingScore: test.passingScore, emailSent, message: passed ? "Тест успешно пройден." : "Проходной балл пока не набран. Вы можете повторить тест." }, { status: 201 });
}
