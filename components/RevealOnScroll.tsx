"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
// Rows and comments below the fold fade up as they scroll into view.
export default function RevealOnScroll(){
  const path=usePathname();
  useEffect(()=>{
    if(!("IntersectionObserver" in window))return;
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.06});
    document.querySelectorAll(".col:not(.rv),.cm:not(.rv)").forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.9)return;el.classList.add("rv");io.observe(el)});
    return()=>io.disconnect();
  },[path]);
  return null;
}
