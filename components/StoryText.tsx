"use client";
import {useEffect,useRef,useState} from "react";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {getProgress,setProgress} from "@/services/readingProgressService";
import {progressFromScroll,scrollTopFromProgress} from "@/lib/readingPosition";
// One chapter's text. It opens at the top, and only jumps to the saved place when opened from Continue Reading (?resume=1).
export default function StoryText({storyId,chapter,html}:{storyId:string;chapter:number;html:string}){
  const ref=useRef<HTMLDivElement>(null),reader=useCurrentReader();const [pct,setPct]=useState(0);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    if(reader&&new URLSearchParams(location.search).get("resume")==="1"){const s=getProgress(reader.email)[storyId];if(s&&s.chapter===chapter&&s.pct>=2&&s.pct<100)setTimeout(()=>scrollTo(0,scrollTopFromProgress(el,s.pct)),80)}
    let last=-1;
    const on=()=>{const p=progressFromScroll(el);setPct(p);if(!reader)return;let q=Math.round(p);if(q>=97)q=100;if(q>=2&&q!==last){last=q;setProgress(reader.email,storyId,chapter,q)}};
    addEventListener("scroll",on);return()=>removeEventListener("scroll",on);
  },[reader,storyId,chapter]);
  return <><div id="rp" style={{width:`${pct}%`}}/><div className="rd" ref={ref} dangerouslySetInnerHTML={{__html:html}}/></>;
}
