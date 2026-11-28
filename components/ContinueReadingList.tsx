"use client";
import {useEffect,useState} from "react";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {Story} from "@/lib/types";
import {getProgress,overallPercent,Progress,removeProgress} from "@/services/readingProgressService";
import StoryCard from "./StoryCard";
import EmptyState from "./EmptyState";
export default function ContinueReadingList({stories}:{stories:Story[]}){
  const r=useCurrentReader();const [progress,setProgress]=useState<Record<string,Progress>>({});
  useEffect(()=>{if(r)setProgress(getProgress(r.email))},[r]);
  const pct=(s:Story)=>overallPercent(progress[s.id],s.chapterCount??1);
  const items=stories.filter(s=>pct(s)>0&&pct(s)<100).sort((a,b)=>pct(b)-pct(a));
  const open=(s:Story)=>{const g=progress[s.id];return g.pct<100?`/story/${s.id}/chapter/${g.chapter+1}?resume=1`:`/story/${s.id}/chapter/${g.chapter+2}`};
  const remove=(id:string)=>{if(!r)return;removeProgress(r.email,id);setProgress(getProgress(r.email))};
  return <><div className="cathd" style={{marginTop:20}}><h1>Continue Reading</h1><p>Pick up where you stopped.</p></div>
    {!r?<EmptyState title="Log in first" text="Your account keeps this list for you."/>:items.length===0?<EmptyState title="Nothing in progress" text="Start reading and your place is remembered here."/>:<div className="grid" style={{marginTop:24}}>{items.map(s=><div key={s.id}><StoryCard story={s} progress={pct(s)} href={open(s)}/><button className="rm" onClick={()=>remove(s.id)}>Remove from history</button></div>)}</div>}</>;
}
