import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function Dashboard(){
 const session=await getServerSession(authOptions);
 if(!session?.user?.id) redirect("/login");
 const enrollments=await prisma.enrollment.findMany({where:{userId:session.user.id},include:{course:{include:{translations:{where:{language:"ru"}}}}},orderBy:{createdAt:"desc"}});
 const completed=await prisma.lessonProgress.count({where:{userId:session.user.id}});
 const attempts=await prisma.testAttempt.findMany({where:{userId:session.user.id},include:{test:{include:{course:{include:{translations:{where:{language:"ru"}}}}}}},orderBy:{submittedAt:"desc"},take:20});
 return <main className="shell dashboard"><Link href="/">← EduZan Academy</Link><h1 style={{font:"600 40px Literata"}}>Здравствуйте, {session.user.name??"студент"}!</h1><p className="sub">Ваш личный образовательный кабинет.</p><div className="stats"><div className="stat"><strong>{enrollments.length}</strong><span className="sub">Мои курсы</span></div><div className="stat"><strong>{completed}</strong><span className="sub">Завершённые уроки</span></div><div className="stat"><strong>{session.user.role}</strong><span className="sub">Роль аккаунта</span></div></div><h2 style={{fontFamily:"Literata"}}>Моё обучение</h2>{enrollments.length? <div className="grid">{enrollments.map(e=><article className="course" key={e.id}><span className="pill">{e.status}</span><h3>{e.course.translations[0]?.title??e.course.slug}</h3><Link className="btn secondary" href={`/courses/${e.course.slug}`}>Открыть курс</Link></article>)}</div>:<div className="empty">Вы пока не записаны на курсы. <Link href="/courses">Посмотреть каталог →</Link></div>}<h2 style={{fontFamily:"Literata",marginTop:38}}>История тестирования</h2>{attempts.length?<div className="course">{attempts.map(a=><div key={a.id} style={{padding:"12px 0",borderBottom:"1px solid var(--line)"}}><strong>{a.test.course.translations[0]?.title??a.test.course.slug}</strong><div className="meta">{a.test.title} · {new Date(a.submittedAt).toLocaleString("ru-RU")} · {a.score}% · {a.passed?"Успешно пройден":"Не пройден"} {!a.passed&&<Link href={`/tests/${a.testId}`} style={{color:"var(--blue)",fontWeight:700}}>Повторить тест →</Link>}</div></div>)}</div>:<p className="empty">Вы ещё не проходили тесты.</p>}</main>;
}
