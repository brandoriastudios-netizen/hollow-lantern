import {revalidatePath} from "next/cache";
import {isAdminRequest} from "@/lib/server/adminSession";
import {getPublicStories,listStories,saveStory} from "@/lib/server/storyStore";
import {parseStoryInput} from "@/lib/server/parseStoryInput";
import {Story} from "@/lib/types";
import {notifySubscribers} from "@/lib/server/notifySubscribers";
export async function GET(req:Request){
  if(new URL(req.url).searchParams.get("all")==="1"){if(!await isAdminRequest())return new Response("Unauthorized",{status:401});return Response.json(await listStories(true,true))}
  return Response.json(await getPublicStories());
}
export async function POST(req:Request){
  if(!await isAdminRequest())return new Response("Unauthorized",{status:401});
  const r=parseStoryInput(await req.json().catch(()=>null));if("error" in r)return new Response(r.error,{status:400});
  const id=crypto.randomUUID().slice(0,8);
  const story:Story={id,order:Date.now(),views:0,likes:0,comments:0,...r.data};
  try{await saveStory(story)}catch{return new Response("Storage is not configured. See the README.",{status:500})}
  revalidatePath("/","layout");if(story.status==="published")await notifySubscribers(story,"story");return Response.json({id});
}
