"use client";
import { useState } from "react";
export default function CompleteButton({lessonId}:{lessonId:string}){
 const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function complete(){setBusy(true);setMessage("");try{const r=await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lessonId})});const d=await r.json();if(!r.ok)throw new Error(d.error??"Не удалось сохранить прогресс");setMessage("Урок отмечен как завершённый.");}catch(e){setMessage(e instanceof Error?e.message:"Ошибка");}finally{setBusy(false);}}
 return <div><button className="btn" disabled={busy} onClick={complete}>{busy?"Сохраняем…":"Отметить урок завершённым"}</button>{message&&<p className="sub" role="status">{message}</p>}</div>;
}
