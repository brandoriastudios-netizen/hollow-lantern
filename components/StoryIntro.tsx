"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {Story} from "@/lib/types";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {getProgress,Progress} from "@/services/readingProgressService";
export default function StoryIntro({story}:{story:Story}){
  const reader=useCurrentReader(),[g,setG]=useState<Progress|undefined>();
  useEffect(()=>{setG(reader?getProgress(reader.email)[story.id]:undefined)},[reader,story.id]);
  const total=story.chapterCount??1,base=`/story/${story.id}/chapter`;
  const going=!!g&&g.pct>=2&&g.pct<100,next=!!g&&g.pct>=100&&g.chapter+1<total,done=!!g&&g.pct>=100&&!next;
  const href=going?`${base}/${g!.chapter+1}?resume=1`:next?`${base}/${g!.chapter+2}`:`${base}/1`;
  const label=going?`Continue Chapter ${g!.chapter+1} · ${g!.pct}%`:next?`Continue with Chapter ${g!.chapter+2}`:done?"Read again":"Start reading";
  const synopsis=story.synopsis||`Step into “${story.title}”, a ${story.subcategory.toLowerCase()} story from our ${story.category} collection. Read the opening chapter and see where it takes you.`;
  return <section className="si"><h2>About this story</h2>
    <div className="chips"><span className="tag on">{story.category}</span><span className="tag">{story.subcategory}</span></div><p>{synopsis}</p>
    <div className="ra"><Link className="btn on" href={href}>{label}</Link>{(going||next)&&<Link className="btn" href={`${base}/1`}>Start over</Link>}</div>
    {!reader&&<p style={{font:"500 .85rem var(--hd)",color:"var(--mut)",margin:"14px 0 0"}}>Log in and your place is saved automatically.</p>}</section>;
}
