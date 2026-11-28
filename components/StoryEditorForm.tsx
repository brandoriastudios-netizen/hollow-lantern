"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {CATEGORIES,categoryNames} from "@/lib/categories";
import {useAdminSession} from "@/hooks/useAdminSession";
import {createStory,listAllStories,updateStory} from "@/services/storyPublishingService";
import CoverUploader from "./CoverUploader";
export default function StoryEditorForm({storyId}:{storyId?:string}){
  const admin=useAdminSession(),router=useRouter();
  const [title,setTitle]=useState(""),[cat,setCat]=useState(categoryNames[0]),[sub,setSub]=useState(CATEGORIES[categoryNames[0]].subcategories[0]),[cover,setCover]=useState(""),[text,setText]=useState(""),[err,setErr]=useState(""),[busy,setBusy]=useState(false),[featured,setFeatured]=useState(false),[chapter,setChapter]=useState(""),[nextDate,setNextDate]=useState(""),[release,setRelease]=useState(""),[teaser,setTeaser]=useState(""),[synopsis,setSynopsis]=useState("");
  useEffect(()=>{if(!storyId)return;listAllStories().then(l=>{const s=l.find(x=>x.id===storyId);if(s){setTitle(s.title);setCat(s.category);setSub(s.subcategory);setCover(s.coverUrl??"");setText(s.bodyText??"");setFeatured(!!s.featured);setChapter(s.latestChapter??"");setNextDate(s.nextChapterDate??"");setRelease(s.releaseDate??"");setTeaser(s.teaser??"");setSynopsis(s.synopsis??"")}})},[storyId]);
  if(admin===null)return null;
  if(!admin)return <div className="au"><p className="ms">Log in with your admin account.</p><Link href="/login" className="btn on full">Log in</Link></div>;
  const save=async(status:"draft"|"published"|"soon")=>{setBusy(true);setErr("");const d={title,category:cat,subcategory:sub,coverUrl:cover,bodyText:text,status,featured,latestChapter:chapter,nextChapterDate:nextDate,releaseDate:release,teaser,synopsis},e=storyId?await updateStory(storyId,d):await createStory(d);setBusy(false);if(e)return setErr(e);router.push("/admin/stories")};
  return <div className="au" style={{maxWidth:720}}><h1>{storyId?"Edit story":"New story"}</h1>
    <label className="fl">Title<input value={title} onChange={e=>setTitle(e.target.value)}/></label>
    <div className="fr"><label className="fl">Category<select value={cat} onChange={e=>{setCat(e.target.value);setSub(CATEGORIES[e.target.value].subcategories[0])}}>{categoryNames.map(n=><option key={n}>{n}</option>)}</select></label>
    <label className="fl">Subcategory<select value={sub} onChange={e=>setSub(e.target.value)}>{CATEGORIES[cat].subcategories.map(n=><option key={n}>{n}</option>)}</select></label></div>
    <CoverUploader value={cover} onChange={setCover}/>
    <label className="fl">Brief intro: what is this story about?<textarea style={{minHeight:90}} value={synopsis} onChange={e=>setSynopsis(e.target.value)}/></label>
    <label className="fl"><input type="checkbox" checked={featured} onChange={e=>setFeatured(e.target.checked)} style={{display:"inline-block",width:"auto",height:"auto",margin:"0 8px 0 0"}}/>Feature in the intro banner</label>
    <div className="fr"><label className="fl">Latest chapter (e.g. Chapter 7)<input value={chapter} onChange={e=>setChapter(e.target.value)}/></label><label className="fl">Next chapter date<input type="date" value={nextDate} onChange={e=>setNextDate(e.target.value)}/></label></div>
    <div className="fr"><label className="fl">Coming soon: release date<input type="date" value={release} onChange={e=>setRelease(e.target.value)}/></label><label className="fl">Teaser line<input value={teaser} onChange={e=>setTeaser(e.target.value)}/></label></div>
    <label className="fl">Story text (leave a blank line between paragraphs)<textarea value={text} onChange={e=>setText(e.target.value)}/></label>
    <p className="er">{err}</p>
    <button className="btn on full" disabled={busy} onClick={()=>save("published")}>Publish</button>
    <button className="btn full ab" disabled={busy} onClick={()=>save("draft")}>Save as draft</button>
    <button className="btn full ab" disabled={busy} onClick={()=>save("soon")}>Announce as coming soon</button>
    <Link href="/admin/stories" className="lnk">Cancel</Link></div>;
}
