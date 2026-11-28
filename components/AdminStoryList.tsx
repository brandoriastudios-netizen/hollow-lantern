"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useAdminSession} from "@/hooks/useAdminSession";
import {deleteStory,listAllStories} from "@/services/storyPublishingService";
import {Story} from "@/lib/types";
export default function AdminStoryList(){
  const admin=useAdminSession(),[list,setList]=useState<Story[]|null>(null);
  const load=()=>listAllStories().then(setList);useEffect(()=>{if(admin)load()},[admin]);
  if(admin===null)return null;
  if(!admin)return <div className="au"><p className="ms">Log in with your admin account.</p><Link href="/login" className="btn on full">Log in</Link></div>;
  return <div className="au" style={{maxWidth:720}}><h1>Your stories</h1><Link href="/admin/stories/new" className="btn on full">Write a new story</Link>
    {list?.length===0&&<p className="ms" style={{marginTop:20}}>No stories yet. The site shows sample stories until you publish your first one.</p>}
    {list?.map(s=><div className="ci" key={s.id}><div className="cb"><b>{s.title}</b><small>{s.status==="draft"?"Draft":s.status==="soon"?"Coming soon":"Published"} · {s.category} / {s.subcategory}</small>
      <p><Link href={`/admin/stories/${s.id}`} style={{color:"var(--ac)",fontWeight:700}}>Edit</Link>{s.status!=="draft"&&s.status!=="soon"&&<> · <Link href={`/story/${s.id}`}>View</Link></>}</p>
      <button onClick={async()=>{if(confirm(`Delete “${s.title}”?`)){await deleteStory(s.id);load()}}}>Delete</button></div></div>)}
    <Link href="/admin" className="lnk">Back to dashboard</Link></div>;
}
