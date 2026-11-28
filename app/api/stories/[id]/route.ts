import {revalidatePath} from "next/cache";
import {isAdminRequest} from "@/lib/server/adminSession";
import {listStories,removeStory,saveStory} from "@/lib/server/storyStore";
import {parseStoryInput} from "@/lib/server/parseStoryInput";
import {splitChapters} from "@/lib/chapters";
import {notifySubscribers} from "@/lib/server/notifySubscribers";
type Ctx={params:Promise<{id:string}>};
export async function PUT(req:Request,{params}:Ctx){
  if(!await isAdminRequest())return new Response("Unauthorized",{status:401});
  const {id}=await params,old=(await listStories(true,true)).find(s=>s.id===id);if(!old)return new Response("Not found",{status:404});
  const r=parseStoryInput(await req.json().catch(()=>null));if("error" in r)return new Response(r.error,{status:400});
  const next={...old,...r.data};await saveStory(next);revalidatePath("/","layout");
  if(next.status==="published"){
    const before=splitChapters(old.bodyText??"").length,after=splitChapters(next.bodyText??""),last=after[after.length-1];
    if(old.status!=="published")await notifySubscribers(next,"story");
    else if(after.length>before&&last)await notifySubscribers(next,"chapter",{n:after.length,title:last.title});
  }
  return Response.json({id});
}
export async function DELETE(_:Request,{params}:Ctx){
  if(!await isAdminRequest())return new Response("Unauthorized",{status:401});
  await removeStory((await params).id);revalidatePath("/","layout");return Response.json({ok:true});
}
