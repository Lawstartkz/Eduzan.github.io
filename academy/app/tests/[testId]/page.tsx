import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TestForm from "./test-form";

export default async function TestPage({params}:{params:Promise<{testId:string}>}) {
 const {testId}=await params; const session=await getServerSession(authOptions); if(!session?.user?.id) redirect("/login");
 const test=await prisma.courseTest.findFirst({where:{id:testId,isPublished:true,course:{status:"PUBLISHED"}},include:{course:{include:{translations:{where:{language:"ru"}}}},questions:{orderBy:{position:"asc"},include:{options:{orderBy:{position:"asc"},select:{id:true,label:true}}}}}});
 if(!test) notFound(); const enrollment=await prisma.enrollment.findUnique({where:{userId_courseId:{userId:session.user.id,courseId:test.courseId}}}); if(!enrollment||enrollment.status!=="ACTIVE") redirect(`/courses/${test.course.slug}`);
 return <main className="shell dashboard"><Link href={`/courses/${test.course.slug}`}>← К курсу</Link><p className="eyebrow" style={{marginTop:30}}>Проверка знаний</p><h1 style={{font:"600 40px Literata"}}>{test.title}</h1><p className="sub">Проходной балл: {test.passingScore}%. При неудаче тест можно пройти повторно.</p><TestForm testId={test.id} questions={test.questions}/></main>;
}
