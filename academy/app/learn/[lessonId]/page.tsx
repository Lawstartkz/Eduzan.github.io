import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CompleteButton from "./complete-button";

export default async function LessonPage({params}:{params:Promise<{lessonId:string}>}){
 const {lessonId}=await params;const session=await getServerSession(authOptions);
 if(!session?.user?.id)redirect("/login");
 const lesson=await prisma.lesson.findUnique({where:{id:lessonId},include:{module:{include:{course:{include:{translations:{where:{language:"ru"}}}}}}}});
 if(!lesson || lesson.module.course.status!=="PUBLISHED")notFound();
 const enrollment=await prisma.enrollment.findUnique({where:{userId_courseId:{userId:session.user.id,courseId:lesson.module.courseId}}});
 if(!enrollment||enrollment.status!=="ACTIVE")redirect(`/courses/${lesson.module.course.slug}`);
 const done=await prisma.lessonProgress.findUnique({where:{userId_lessonId:{userId:session.user.id,lessonId}}});
 return <main className="shell dashboard"><Link href={`/courses/${lesson.module.course.slug}`}>← {lesson.module.course.translations[0]?.title??"Курс"}</Link><p className="eyebrow" style={{marginTop:32}}>{lesson.module.title}</p><h1 style={{font:"600 40px Literata"}}>{lesson.title}</h1><p className="meta">{lesson.durationMin} минут</p><article className="course" style={{maxWidth:800,minHeight:0}}><p style={{whiteSpace:"pre-wrap",lineHeight:1.8,color:"var(--ink)"}}>{lesson.content}</p></article><div style={{marginTop:20}}>{done?<p className="notice">Этот урок уже отмечен как завершённый.</p>:<CompleteButton lessonId={lesson.id}/>}</div></main>;
}
