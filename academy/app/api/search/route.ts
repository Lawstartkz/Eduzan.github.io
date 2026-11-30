import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) return NextResponse.json({ courses: [], terms: [], resources: [] });
  const [courses, terms, resources] = await Promise.all([
    prisma.course.findMany({ where: { isPublished: true, titleRu: { contains: q, mode: 'insensitive' } }, take: 10 }),
    prisma.legalTerm.findMany({ where: { termRu: { contains: q, mode: 'insensitive' } }, take: 10 }),
    prisma.legalResource.findMany({ where: { isPublished: true, titleRu: { contains: q, mode: 'insensitive' } }, take: 10 }),
  ]);
  return NextResponse.json({ courses, terms, resources });
}
