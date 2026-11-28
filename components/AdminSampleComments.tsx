"use client";
import {useState} from "react";
import {Story} from "@/lib/types";
import {clearSampleComments,generateSampleComments} from "@/services/engagementSimulationService";
export default function AdminSampleComments({selected}:{selected:Story[]}){
  const [n,setN]=useState("5");
  return <><h2 className="ah">Sample comments</h2><div className="fr"><label className="fl">Number to generate (1 to 50)<input type="number" min="1" max="50" value={n} onChange={e=>setN(e.target.value)}/></label></div>
    <button className="btn full ab" onClick={()=>generateSampleComments(selected,Math.min(50,Math.max(1,Math.round(+n)||1)))}>Generate sample comments</button>
    <button className="btn full ab" onClick={()=>clearSampleComments(selected)}>Clear sample comments</button></>;
}
