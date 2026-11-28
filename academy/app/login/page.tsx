 "use client";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";
export default function Login(){
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();setError("");const r=await signIn("credentials",{email,password,redirect:false});if(r?.error)setError("Неверный email или пароль.");else location.href="/dashboard";}
 return <main className="shell"><form className="formwrap" onSubmit={submit}><Link href="/">← EduZan Academy</Link><h1>Вход в аккаунт</h1><div className="field"><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label>Пароль</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></div>{error&&<p className="notice" role="alert">{error}</p>}<button className="btn" style={{width:"100%"}}>Войти</button><p className="sub">Нет аккаунта? <Link href="/register">Зарегистрироваться</Link></p></form></main>;
}
