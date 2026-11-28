"use client";
import Link from "next/link";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import ThemeToggle from "./ThemeToggle";
import {CloseIcon} from "./Icons";
// The menu holds the main features only. Categories live in the header dropdown.
export default function MenuPanel({open,onClose}:{open:boolean;onClose:()=>void}){
  const reader=useCurrentReader();
  const L=(href:string,label:string)=><Link href={href} className="ni" onClick={onClose}>{label}</Link>;
  return <>
    <div className={`sc${open?" open":""}`} onClick={onClose}/>
    <aside className={`pn${open?" open":""}`} aria-label="Menu">
      <div className="ovh" style={{justifyContent:"space-between"}}><span className="logo" style={{color:"#fff",letterSpacing:".06em"}}>HOGENZ</span><button className="ib" onClick={onClose} aria-label="Close menu"><CloseIcon/></button></div>
      <nav>
        {L("/","Home")}{L("/all-stories","All Stories")}{L("/saved","Saved Stories")}{L("/continue-reading","Continue Reading")}{L("/notifications","Notifications")}
        <div className="sep"/>
        {reader?L("/account","My Account"):L("/login","Login or Reader Account")}{L("/about","About HOGENZ")}<ThemeToggle/>
        <p className="nf">Built and managed by BRANDORIA STUDIOS</p>
      </nav>
    </aside>
  </>;
}
