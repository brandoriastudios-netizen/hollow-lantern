"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {useCurrentReader} from "@/hooks/useCurrentReader";
import {getStoryLikeState,setStoryLiked} from "@/services/likesService";
import {getSavedIds,toggleSaved} from "@/services/savedStoriesService";
import {BookmarkIcon,HeartIcon} from "./Icons";
import FollowButton from "./FollowButton";
import ShareStoryButton from "./ShareStoryButton";
export default function StoryActions({storyId}:{storyId:string}){
  const reader=useCurrentReader(),router=useRouter();const [liked,setLiked]=useState(false),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  useEffect(()=>{let active=true;getStoryLikeState(storyId).then(state=>{if(active)setLiked(state.likedByMe)}).catch(()=>{if(active)setError("Unable to load story like status.")});if(reader)setSaved(getSavedIds(reader.email).includes(storyId));return()=>{active=false}},[reader,storyId]);
  const needLogin=()=>{router.push("/login");};
  const toggleLike=async()=>{if(!reader){needLogin();return}if(busy)return;setBusy(true);setError("");try{const state=await setStoryLiked(storyId,!liked);setLiked(state.likedByMe);router.refresh()}catch(e){setError(e instanceof Error?e.message:"Unable to update story likes.")}finally{setBusy(false)}};
  return <div className="ra">
    <button className={`btn${liked?" on":""}`} disabled={busy} onClick={()=>void toggleLike()}><HeartIcon/>{liked?"Unlike":"Like"}</button>
    <button className={`btn${saved?" on":""}`} onClick={()=>reader?setSaved(toggleSaved(reader.email,storyId)):needLogin()}><BookmarkIcon/>Save story</button>
    <FollowButton storyId={storyId}/>
    <ShareStoryButton/>
    {error&&<span className="er" role="alert">{error}</span>}
  </div>;
}
