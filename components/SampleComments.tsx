"use client";
import {useEffect,useState} from "react";
import {StoryComment} from "@/lib/types";
import {getSampleComments,getSimState} from "@/services/engagementSimulationService";
export default function SampleComments({storyId}:{storyId:string}){
  const [list,setList]=useState<StoryComment[]>([]);
  useEffect(()=>{const u=()=>setList(getSimState().showToReaders?getSampleComments(storyId):[]);u();addEventListener("hl-sim",u);return()=>removeEventListener("hl-sim",u)},[storyId]);
  return <>{list.map(c=><div className="ci" key={c.id}><div className="av">{c.author[0]}</div><div className="cb"><b>{c.author}</b><small>Sample</small><p>{c.text}</p></div></div>)}</>;
}
