"use client";
import {useState} from "react";
import {Story} from "@/lib/types";
import {increaseByPercent,resetFigures,setFigures} from "@/services/engagementSimulationService";
const num=(x:string)=>x===""?undefined:Math.max(0,Math.round(+x));
export default function AdminEngagementControls({selected}:{selected:Story[]}){
  const [v,setV]=useState(""),[l,setL]=useState(""),[m,setM]=useState(""),[p,setP]=useState("10");
  const F=(label:string,val:string,set:(x:string)=>void)=><label className="fl">{label}<input type="number" min="0" value={val} onChange={e=>set(e.target.value)} placeholder="Keep"/></label>;
  return <><h2 className="ah">Local simulation figures</h2><p className="ms">Private browser-only test values. These are not verified reader likes and are not published.</p><div className="fr">{F("Views",v,setV)}{F("Likes",l,setL)}{F("Comments",m,setM)}</div>
    <button className="btn full ab" onClick={()=>setFigures(selected,{views:num(v),likes:num(l),comments:num(m)})}>Set figures</button>
    <h2 className="ah">Increase by percentage</h2><div className="fr">{F("Percent",p,setP)}</div>
    <button className="btn full ab" onClick={()=>+p>0&&increaseByPercent(selected,+p)}>Increase now</button>
    <button className="btn full ab" onClick={()=>resetFigures(selected)}>Reset figures</button></>;
}
