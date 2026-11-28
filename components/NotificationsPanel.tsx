"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {readJson,writeJson} from "@/lib/storage";
import {browserPermission,enableBrowserNotifications,getEmail,getFollowed,saveEmail,setFollowing} from "@/services/notificationsService";
type Note={id:string;storyId:string;kind:string;title:string;detail:string;href:string|null};
export default function NotificationsPanel(){
  const [notes,setNotes]=useState<Note[]>([]),[followed,setFollowed]=useState<string[]>([]),[seen,setSeen]=useState<Record<string,boolean>>({}),[perm,setPerm]=useState("default"),[email,setEmail]=useState(""),[msg,setMsg]=useState(""),[names,setNames]=useState<Record<string,string>>({});
  useEffect(()=>{
    setFollowed(getFollowed());setPerm(browserPermission());setEmail(getEmail());
    const s=readJson<Record<string,boolean>>("hl-seen",{});setSeen(s);
    fetch("/api/notifications").then(r=>r.json()).then((n:Note[])=>{setNotes(n);setTimeout(()=>{writeJson("hl-seen",{...s,...Object.fromEntries(n.map(x=>[x.id,true]))});dispatchEvent(new Event("hl-seen"))},1500)}).catch(()=>{});
    fetch("/api/stories").then(r=>r.json()).then((l:{id:string;title:string}[])=>setNames(Object.fromEntries(l.map(x=>[x.id,x.title])))).catch(()=>{});
  },[]);
  const name=(id:string)=>names[id]??notes.find(n=>n.storyId===id)?.title??id;
  const mine=notes.filter(n=>followed.includes(n.storyId));
  const enable=async()=>{const r=await enableBrowserNotifications();setPerm(browserPermission());setMsg(r==="not-configured"?"Browser alerts are not switched on for this site yet.":r==="unsupported"?"This browser does not support notifications.":"")};
  const stop=async(id:string)=>{await setFollowing(id,false);setFollowed(getFollowed())};
  const save=async()=>setMsg((await saveEmail(email))??"Saved. We will also email you.");
  return <div className="au" style={{maxWidth:720}}><h1>Notifications</h1>
    <p className="ms">Follow a story with its bell button and you will hear about it as soon as a new chapter or release drops.</p>
    <h2 className="ah">Browser notifications</h2>
    <p className="ms">{perm==="granted"?"On. You get a browser alert when a story you follow drops.":perm==="denied"?"Blocked in your browser settings.":perm==="unsupported"?"Not supported in this browser.":"Off."}</p>
    {perm==="default"&&<button className="btn on full ab" onClick={enable}>Turn on browser notifications</button>}
    <h2 className="ah">Email (optional)</h2>
    <label className="fl">Also email me<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/></label>
    <p className="ms">{msg}</p><button className="btn full ab" onClick={save}>Save email</button>
    <h2 className="ah">Stories you follow</h2>
    {followed.length?<div className="nl">{followed.map(id=><div className="nit" key={id}><b>{name(id)}</b><button className="rm" onClick={()=>stop(id)}>Stop notifications</button></div>)}</div>:<p className="ms">Nothing yet. Tap Notify me on any story.</p>}
    <h2 className="ah">Latest</h2>
    {mine.length?<div className="nl">{mine.map(n=>{const inner=<><span className="bg">{n.kind}</span><b>{n.title}</b><small>{n.detail}</small></>,cls=`nit${seen[n.id]?"":" un"}`;return n.href?<Link key={n.id} href={n.href} className={cls}>{inner}</Link>:<div key={n.id} className={cls}>{inner}</div>})}</div>:<p className="ms">No new activity from the stories you follow.</p>}
  </div>;
}
