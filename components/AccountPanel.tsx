"use client";
import Link from "next/link";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {getSavedIds} from "@/services/savedStoriesService";
import {getProgress} from "@/services/readingProgressService";
import {logoutReader} from "@/services/authService";
export default function AccountPanel(){
  const r=useCurrentReader(),router=useRouter(),[err,setErr]=useState("");
  if(!r)return <div className="au"><p className="ms">Log in to see your account.</p><Link href="/login" className="btn on full">Log in</Link></div>;
  return <div className="au"><h1>Hi, {r.name.split(" ")[0]}</h1><p className="ms">{r.email}</p>
    <div className="pf"><div><b>{getSavedIds(r.email).length}</b><span>Saved</span></div><div><b>{Object.values(getProgress(r.email)).filter(v=>v.pct<100).length}</b><span>In progress</span></div></div>
    <Link href="/saved" className="btn full">Saved Stories</Link><Link href="/continue-reading" className="btn full" style={{marginTop:8}}>Continue Reading</Link>
    <p className="er">{err}</p><button className="lnk" onClick={async()=>{try{await logoutReader();router.push("/")}catch{setErr("Unable to log out. Please try again.")}}}>Log out</button></div>;
}
