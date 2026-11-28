"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {Story} from "@/lib/types";
import {getSavedIds,toggleSaved} from "@/services/savedStoriesService";
import StoryCard from "./StoryCard";
import EmptyState from "./EmptyState";
export default function SavedStoriesList({stories}:{stories:Story[]}){
  const r=useCurrentReader();const [ids,setIds]=useState<string[]>([]);
  useEffect(()=>{if(r)setIds(getSavedIds(r.email))},[r]);
  const remove=(id:string)=>{if(!r)return;toggleSaved(r.email,id);setIds(getSavedIds(r.email))};
  return <><div className="cathd" style={{marginTop:20}}><h1>Saved Stories</h1><p>Your personal shelf.</p></div>
    {!r?<EmptyState title="Log in first" text="Your account keeps this list for you."/>:ids.length===0?<EmptyState title="Nothing here yet" text="Tap Save story on any story to keep it here."/>:<div className="grid" style={{marginTop:24}}>{stories.filter(s=>ids.includes(s.id)).map(s=><div key={s.id}><StoryCard story={s} progress={0}/><button className="rm" onClick={()=>remove(s.id)}>Remove from saved</button></div>)}</div>}</>;
}
