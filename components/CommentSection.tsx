"use client";
import {useCallback,useEffect,useState} from "react";
import Link from "next/link";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {addComment,deleteOwnComment,getComments,setCommentLike} from "@/services/commentsService";
import {PublicStoryComment} from "@/lib/types";
import {HeartIcon} from "./Icons";
export default function CommentSection({storyId}:{storyId:string}){
  const reader=useCurrentReader();const [list,setList]=useState<PublicStoryComment[]>([]),[text,setText]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const refresh=useCallback(async()=>{try{setList(await getComments(storyId));setError("")}catch{setError("Unable to load comments right now.")}},[storyId]);useEffect(()=>{void refresh()},[refresh]);
  const post=async()=>{if(!reader||!text.trim()||busy)return;setBusy(true);setError("");try{await addComment(storyId,text.trim());setText("");await refresh()}catch(e){setError(e instanceof Error?e.message:"Unable to post your comment.")}finally{setBusy(false)}};
  const like=async(comment:PublicStoryComment)=>{if(!reader||busy)return;setBusy(true);setError("");try{await setCommentLike(storyId,comment.id,!comment.likedByMe);await refresh()}catch(e){setError(e instanceof Error?e.message:"Unable to update the comment like.")}finally{setBusy(false)}};
  const remove=async(comment:PublicStoryComment)=>{if(!reader||busy)return;setBusy(true);setError("");try{await deleteOwnComment(storyId,comment.id);await refresh()}catch(e){setError(e instanceof Error?e.message:"Unable to delete your comment.")}finally{setBusy(false)}};
  return <section className="cm"><h2>Comments <span>{list.length}</span></h2>
    {reader?<><textarea value={text} maxLength={600} onChange={e=>setText(e.target.value)} placeholder="Share your thoughts..." aria-label="Write a comment"/><button className="btn on" disabled={busy} onClick={post}>Post comment</button></>:<><p className="ms">Log in to join the conversation.</p><Link href="/login" className="btn">Log in</Link></>}
    {error&&<p className="er" role="alert">{error}</p>}
    {list.length===0&&<p className="ms" style={{marginTop:20}}>No comments yet. Be the first to share a thought.</p>}
    {list.map(c=><div className="ci" key={c.id}><div className="av">{c.avatarUrl?<img src={c.avatarUrl} alt="" />:c.author[0]?.toUpperCase()}</div><div className="cb"><b>{c.author}</b>{c.isManaged&&<span className="managed-label"><i className="engagement-dot red" aria-hidden="true"/>.</span>}<p>{c.text}</p>
      {!c.isManaged&&<button className={c.likedByMe?"on":""} aria-label="Like comment" disabled={!reader||busy} onClick={()=>void like(c)}><HeartIcon/>{c.likes}</button>}
      {c.canDelete&&<button disabled={busy} onClick={()=>void remove(c)}>Delete</button>}</div></div>)}
  </section>;
}
