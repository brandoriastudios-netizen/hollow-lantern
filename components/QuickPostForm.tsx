"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {useRouter} from "next/navigation";
import {CATEGORIES,categoryNames} from "@/lib/categories";
import {parsePaste} from "@/lib/parsePaste";
import {Story} from "@/lib/types";
import {useAdminSession} from "@/hooks/useAdminSession";
import {createStory,listAllStories,StoryInput,updateStory} from "@/services/storyPublishingService";
import CoverUploader from "./CoverUploader";
const PLACEHOLDER=`Title: The Last Train to Verrin
Chapter: Chapter 3 – The Fog
Next chapter: Dec 12, 2026
Category: Fiction / Mystery
Intro: A detective boards a train that is on no timetable.

The fog had come early that year...`;
// One box: paste the whole chapter, pick Live or Coming soon, publish. A book keeps one cover for every chapter.
export default function QuickPostForm(){
  const admin=useAdminSession(),router=useRouter();
  const [raw,setRaw]=useState(""),[mode,setMode]=useState<"live"|"soon">("live"),[cat,setCat]=useState(categoryNames[0]),[sub,setSub]=useState(CATEGORIES[categoryNames[0]].subcategories[0]),[date,setDate]=useState(""),[cover,setCover]=useState(""),[err,setErr]=useState(""),[busy,setBusy]=useState(false),[books,setBooks]=useState<Story[]>([]);
  useEffect(()=>{if(admin)listAllStories().then(setBooks)},[admin]);
  const p=useMemo(()=>parsePaste(raw),[raw]),ex=p.title?books.find(b=>b.title.toLowerCase()===p.title.toLowerCase()):undefined;
  useEffect(()=>{if(p.category){setCat(p.category);setSub(p.subcategory??CATEGORIES[p.category].subcategories[0])}else if(ex){setCat(ex.category);setSub(ex.subcategory)}},[p.category,p.subcategory,ex?.id]);
  useEffect(()=>{const d=mode==="soon"?(p.release||p.next):p.next;if(d)setDate(d)},[p.next,p.release,mode]);
  if(admin===null)return null;
  if(!admin)return <div className="au"><p className="ms">Log in with your admin account.</p><Link href="/login" className="btn on full">Log in</Link></div>;
  const publish=async()=>{
    setErr("");const live=mode==="live";
    if(!p.title)return setErr('Add the title on the first line, or write "Title: ...".');
    if(live&&!p.body)return setErr("Add the story text under the details.");
    if(!live&&!date)return setErr("Add the release date.");
    if(!live&&ex&&ex.status!=="soon")return setErr("This book is already live. Switch to Live to add a chapter.");
    if(ex&&p.chapter&&(ex.bodyText??"").includes(`## ${p.chapter}`))return setErr("That chapter is already posted.");
    const chunk=[p.chapter?`## ${p.chapter}`:"",p.body].filter(Boolean).join("\n\n"),status:"published"|"soon"=live?"published":"soon";
    const d:StoryInput={title:ex?.title??p.title,category:cat,subcategory:sub,coverUrl:cover||ex?.coverUrl||"",bodyText:[ex?.bodyText,chunk].filter(Boolean).join("\n\n"),status,featured:!!ex?.featured,latestChapter:live?(p.chapter||ex?.latestChapter||""):(ex?.latestChapter??""),nextChapterDate:live?date:(ex?.nextChapterDate??""),releaseDate:live?(ex?.releaseDate??""):date,teaser:live?(ex?.teaser??""):(p.intro.slice(0,100)||ex?.teaser||""),synopsis:p.intro||ex?.synopsis||""};
    setBusy(true);const e=ex?await updateStory(ex.id,d):await createStory(d);setBusy(false);
    if(e)return setErr(e);router.push("/admin/stories");
  };
  return <div className="au" style={{maxWidth:720}}><h1>Quick post</h1><p className="ms">Paste everything in the box. HOGENZ finds the title, chapter, dates and story text for you.</p>
    <div className="fr"><button className={`btn full ab${mode==="live"?" on":""}`} onClick={()=>setMode("live")}>Live story</button><button className={`btn full ab${mode==="soon"?" on":""}`} onClick={()=>setMode("soon")}>Coming soon</button></div>
    <label className="fl">Paste here<textarea style={{minHeight:260}} value={raw} onChange={e=>setRaw(e.target.value)} placeholder={PLACEHOLDER}/></label>
    {raw.trim()&&<div className="ci"><div className="cb"><b>{p.title||"Title not found"}</b><small>{ex?"New chapter for this book. Its cover is reused.":"New book"}</small><p>Chapter: {p.chapter||"none"}<br/>Date: {date||"none"}<br/>Words: {p.words}{p.intro&&<><br/>Intro: {p.intro.slice(0,120)}</>}</p></div></div>}
    <div className="fr"><label className="fl">Category<select value={cat} onChange={e=>{setCat(e.target.value);setSub(CATEGORIES[e.target.value].subcategories[0])}}>{categoryNames.map(n=><option key={n}>{n}</option>)}</select></label>
    <label className="fl">Subcategory<select value={sub} onChange={e=>setSub(e.target.value)}>{CATEGORIES[cat].subcategories.map(n=><option key={n}>{n}</option>)}</select></label></div>
    <label className="fl">{mode==="live"?"Next chapter date (optional)":"Release date"}<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    {!ex&&<CoverUploader value={cover} onChange={setCover}/>}
    <p className="er">{err}</p><button className="btn on full" disabled={busy} onClick={publish}>{mode==="live"?"Publish now":"Announce as coming soon"}</button>
    <Link href="/admin/stories" className="lnk">Cancel</Link></div>;
}
