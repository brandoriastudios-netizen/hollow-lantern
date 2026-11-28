"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {getProgress,Progress} from "@/services/readingProgressService";
export default function ChapterList({storyId,titles}:{storyId:string;titles:string[]}){
  const reader=useCurrentReader(),[g,setG]=useState<Progress|undefined>();
  useEffect(()=>{setG(reader?getProgress(reader.email)[storyId]:undefined)},[reader,storyId]);
  return <section className="chl"><h2 style={{margin:"28px 0 6px",fontSize:"1.5rem",fontWeight:800,letterSpacing:"-.02em"}}>Chapters <span style={{color:"var(--mut)",fontWeight:500}}>{titles.length}</span></h2>
    {titles.map((t,i)=>{const status=g?(i<g.chapter||(i===g.chapter&&g.pct>=100)?"Read":i===g.chapter?`${g.pct}%`:""):"";
      return <Link key={i} className="chr" href={`/story/${storyId}/chapter/${i+1}`}><span>{t}</span><small>{status}</small></Link>})}</section>;
}
