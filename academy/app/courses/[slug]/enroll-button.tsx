"use client";
import { useState } from "react";
export default function EnrollButton({courseId}:{courseId:string}) {
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function enroll(){
    setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/enrollments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({courseId})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error??"Не удалось записаться");
      setMessage("Вы записаны на курс. Откройте личный кабинет.");
    }catch(e){setMessage(e instanceof Error?e.message:"Ошибка");}
    finally{setBusy(false);}
  }
  return <div><button className="btn" onClick={enroll} disabled={busy}>{busy?"Записываем…":"Записаться на курс"}</button>{message&&<p className="sub" role="status">{message}</p>}</div>;
}
