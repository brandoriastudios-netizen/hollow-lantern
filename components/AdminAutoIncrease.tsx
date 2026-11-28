"use client";
import {useState} from "react";
import {getSimState,setAutoIncrease} from "@/services/engagementSimulationService";
export default function AdminAutoIncrease(){
  const s=getSimState(),[p,setP]=useState(String(s.autoPercent));
  return <><h2 className="ah">Automatic increases</h2><div className="fr"><label className="fl">Percent every 5 seconds, all stories<input type="number" min="0.1" step="0.1" value={p} onChange={e=>setP(e.target.value)}/></label></div>
    <button className={`btn full ab${s.autoOn?" on":""}`} onClick={()=>setAutoIncrease(!s.autoOn,Math.max(.1,+p||1))}>{s.autoOn?"Running. Pause":"Paused. Resume"}</button></>;
}
