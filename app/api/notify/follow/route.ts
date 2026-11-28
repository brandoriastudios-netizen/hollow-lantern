import {setFollow} from "@/lib/server/followStore";
const SID=/^[a-zA-Z0-9-]{8,64}$/,STORY=/^[\w-]{1,40}$/;
export async function POST(req:Request){
  const b=await req.json().catch(()=>({})),sid=String(b.sid??""),storyId=String(b.storyId??"");
  if(!SID.test(sid)||!STORY.test(storyId))return new Response("Bad request",{status:400});
  try{await setFollow(sid,storyId,!!b.follow)}catch{return new Response("Notifications are not set up yet.",{status:500})}
  return Response.json({ok:true});
}
