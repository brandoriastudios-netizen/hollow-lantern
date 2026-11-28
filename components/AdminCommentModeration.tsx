"use client";
import {useCallback,useEffect,useState} from "react";
import {Story} from "@/lib/types";
import {ModeratedStoryComment} from "@/lib/types";
import {deleteModeratedComment,getModeratedComments,setCommentVisibility} from "@/services/commentsService";
export default function AdminCommentModeration({selected}:{selected:Story[]}){
  const [rows,setRows]=useState<ModeratedStoryComment[]>([]),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const storyIds=selected.map(s=>s.id).join(",");
  const refresh=useCallback(async()=>{if(!storyIds){setRows([]);return}try{setRows(await getModeratedComments(storyIds.split(",")));setError("")}catch(e){setError(e instanceof Error?e.message:"Unable to load comments.")}},[storyIds]);
  useEffect(()=>{void refresh()},[refresh]);
  const update=async(action:()=>Promise<unknown>)=>{setBusy(true);setError("");try{await action();await refresh()}catch(e){setError(e instanceof Error?e.message:"Unable to update the comment.")}finally{setBusy(false)}};
  return <><h2 className="ah">Moderate reader comments</h2>
    {error&&<p className="er" role="alert">{error}</p>}
    {rows.length===0&&!error&&<p className="ms">No reader comments for this selection.</p>}
    {rows.map(comment=>{const story=selected.find(item=>item.id===comment.storyId);return <div className="ci" key={comment.id}><div className="cb"><b>{comment.author}</b><small>{story?.title??"Story"} · {comment.status}</small><p>{comment.text}</p>
      <button disabled={busy} onClick={()=>void update(()=>setCommentVisibility(comment.id,comment.status==="hidden"?"published":"hidden"))}>{comment.status==="hidden"?"Restore":"Hide"}</button>
      <button disabled={busy} onClick={()=>void update(()=>deleteModeratedComment(comment.id))}>Delete</button></div></div>})}</>;
}
