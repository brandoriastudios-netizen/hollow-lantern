"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {CATEGORIES,categoryNames,slugify} from "@/lib/categories";
// The "Categories" button in the header: pick a collection without opening the menu.
export default function CategoryDropdown(){
  const [open,setOpen]=useState(false),box=useRef<HTMLDivElement>(null);
  useEffect(()=>{const f=(e:MouseEvent)=>{if(box.current&&!box.current.contains(e.target as Node))setOpen(false)};addEventListener("click",f);return()=>removeEventListener("click",f)},[]);
  const close=()=>setOpen(false);
  return <div ref={box}>
    <button className={`cbtn${open?" open":""}`} onClick={()=>setOpen(!open)} aria-haspopup="true" aria-expanded={open}>Categories<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
    <div className={`cd${open?" open":""}`}>
      <Link className="cdi" href="/all-stories" onClick={close}>All stories<small>Browse everything</small></Link>
      {categoryNames.map(n=><Link key={n} className="cdi" href={`/category/${slugify(n)}`} onClick={close}>{n}<small>{CATEGORIES[n].subcategories.length} subcategories</small></Link>)}
    </div></div>;
}
