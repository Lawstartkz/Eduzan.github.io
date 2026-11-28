import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const language = ["ru", "kk", "en"].includes(searchParams.get("lang") ?? "") ? searchParams.get("lang")! : "ru";
  const courses = await prisma.course.findMany({
    where: { status: "PUBLISHED" },
    include: { translations: { where: { language } }, _count: { select: { modules: true } } },
    orderBy: { createdAt: "asc" }
  });
  return NextResponse.json(courses.map((course) => ({
    id: course.id, slug: course.slug, level: course.level, duration: course.duration,
    title: course.translations[0]?.title ?? course.slug,
    summary: course.translations[0]?.summary ?? "",
    modulesCount: course._count.modules
  })));
}
