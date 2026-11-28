"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useAdminSession} from "@/hooks/useAdminSession";
import {getAllStories} from "@/services/storiesService";
import {Story} from "@/lib/types";
import AdminCommentModeration from "./AdminCommentModeration";
import AdminManagedEngagement from "./AdminManagedEngagement";
import AdminStoryEngagement from "./AdminStoryEngagement";
import AdminSampleEngagementManager from "./AdminSampleEngagementManager";
export default function AdminDashboard(){
  const isAdmin=useAdminSession();const [stories,setStories]=useState<Story[]>([]),[scope,setScope]=useState("all"),[,tick]=useState(0);
  useEffect(()=>{getAllStories().then(setStories)},[]);
  useEffect(()=>{const f=()=>tick(n=>n+1);addEventListener("hl-sim",f);return()=>removeEventListener("hl-sim",f)},[]);
  if(isAdmin===null)return null;
  if(!isAdmin)return <div className="au"><h1>Admin</h1><p className="ms">Log in with your admin account.</p><Link href="/login" className="btn on full">Log in</Link></div>;
  const selected=scope==="all"?stories:stories.filter(s=>s.id===scope);
  return <div className="au" style={{maxWidth:720}}><h1>Admin</h1><p className="ms">Manage story engagement and hand-written comments. Visitors can identify managed activity by its red status dot.</p>
    <Link href="/admin/quick-post" className="btn on full">Quick post: paste and publish</Link>
    <Link href="/admin/stories" className="btn full" style={{marginTop:8}}>Manage stories (write and publish)</Link>
    <AdminManagedEngagement stories={stories}/>
    <AdminStoryEngagement stories={stories}/>
    <AdminSampleEngagementManager stories={stories}/>
    <label className="fl">Apply to<select value={scope} onChange={e=>setScope(e.target.value)}><option value="all">All stories</option>{stories.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
    <AdminCommentModeration selected={selected}/>
    <Link href="/" className="lnk">Back to the site</Link><button className="lnk" onClick={async()=>{await fetch("/api/admin/session",{method:"DELETE"});window.dispatchEvent(new Event("hl-admin"))}}>Log out of admin</button></div>;
}
