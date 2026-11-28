import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EnrollButton from "./enroll-button";

export default async function CoursePage({ params }: { params: Promise<{slug:string}> }) {
  const {slug}=await params;
  const course=await prisma.course.findFirst({where:{slug,status:"PUBLISHED"},include:{translations:{where:{language:"ru"}},modules:{orderBy:{position:"asc"},include:{lessons:{orderBy:{position:"asc"}}}},tests:{where:{isPublished:true},orderBy:{createdAt:"asc"}}}});
  if(!course) notFound();
  const session=await getServerSession(authOptions);
  return <main className="shell dashboard"><Link href="/courses">← Все курсы</Link><section style={{padding:"28px 0"}}><span className="pill">{course.level}</span><h1 style={{font:"600 42px Literata",maxWidth:760}}>{course.translations[0]?.title ?? course.slug}</h1><p className="lead">{course.translations[0]?.summary}</p><p className="meta">{course.duration ?? "В своём темпе"}</p>{session?.user ? <EnrollButton courseId={course.id}/> : <Link className="btn" href="/login">Войдите, чтобы записаться</Link>}</section><h2 style={{fontFamily:"Literata"}}>Программа курса</h2>{course.modules.map(m=><section className="course" key={m.id}><h3>{m.title}</h3>{m.lessons.map(l=><p key={l.id}>Урок {l.position}: <Link href={`/learn/${l.id}`}>{l.title}</Link> · {l.durationMin} мин.</p>)}</section>)}{course.tests.length>0&&<section className="section"><h2 style={{fontFamily:"Literata"}}>Тестирование</h2>{course.tests.map(t=><p key={t.id}><Link className="btn secondary" href={`/tests/${t.id}`}>{t.title} · проходной балл {t.passingScore}%</Link></p>)}</section>}<p className="notice" style={{marginTop:20}}>Демонстрационные уроки в стартовом комплекте необходимо заменить проверенными авторскими материалами перед открытым запуском.</p></main>;
}
