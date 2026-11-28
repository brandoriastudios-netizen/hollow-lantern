"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {BannerSlide} from "@/lib/bannerSlides";
import StoryCover from "./StoryCover";
import FollowButton from "./FollowButton";
export default function BannerCarousel({slides}:{slides:BannerSlide[]}){
  const ref=useRef<HTMLDivElement>(null),[index,setIndex]=useState(0);
  useEffect(()=>{
    if(slides.length<2||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const t=setInterval(()=>{const el=ref.current;if(el)el.scrollTo({left:((Math.round(el.scrollLeft/el.clientWidth)+1)%slides.length)*el.clientWidth,behavior:"smooth"})},6000);
    return()=>clearInterval(t);
  },[slides.length]);
  if(!slides.length)return null;
  return <div className="bn">
    <div className="bt" ref={ref} onScroll={e=>setIndex(Math.round(e.currentTarget.scrollLeft/e.currentTarget.clientWidth))}>
      {slides.map((s,n)=><div className="bs" key={n}><StoryCover story={s.story}/><div className="bx"/>
        <div className="bi2"><span className="bg">{s.kind}</span><h2>{s.title}</h2><p>{s.detail}</p>
          {s.kind==="Coming soon"?<FollowButton storyId={s.story.id} label="Remind me"/>:<Link className="btn on" href={`/story/${s.story.id}`}>{s.buttonLabel}</Link>}
        </div></div>)}
    </div>
    <div className="bd">{slides.map((_,n)=><i key={n} className={n===index?"on":""}/>)}</div>
  </div>;
}
