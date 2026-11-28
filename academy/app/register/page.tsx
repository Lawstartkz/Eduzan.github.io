 "use client";
import Link from "next/link";
import { useState } from "react";
export default function Register(){
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [done,setDone]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setError("");const r=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,password})});const d=await r.json();if(!r.ok){setError(d.error??"Ошибка регистрации");return;}setDone(true);}
 return <main className="shell"><form className="formwrap" onSubmit={submit}><Link href="/">← EduZan Academy</Link><h1>Создать аккаунт</h1>{done?<><p>Аккаунт создан. Теперь можно войти.</p><Link className="btn" href="/login">Перейти ко входу</Link></>:<><div className="field"><label>Имя</label><input required minLength={2} value={name} onChange={e=>setName(e.target.value)}/></div><div className="field"><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label>Пароль (не менее 10 символов)</label><input type="password" minLength={10} required value={password} onChange={e=>setPassword(e.target.value)}/></div>{error&&<p className="notice" role="alert">{error}</p>}<button className="btn" style={{width:"100%"}}>Зарегистрироваться</button><p className="sub">Уже есть аккаунт? <Link href="/login">Войти</Link></p></>}</form></main>;
}
