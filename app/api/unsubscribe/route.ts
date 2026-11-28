import {saveSubscriber} from "@/lib/server/followStore";
import {unsubscribeToken} from "@/lib/server/emailToken";
export async function GET(req:Request){
  const q=new URL(req.url).searchParams,sid=q.get("sid")??"",ok=!!sid&&q.get("token")===unsubscribeToken(sid);
  if(ok)await saveSubscriber(sid,{email:undefined}).catch(()=>{});
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:Arial;text-align:center;padding:60px 20px"><h2>${ok?"You will no longer get emails.":"This link is not valid."}</h2><p><a href="/" style="color:#e8445a">Back to HOGENZ</a></p>`,{headers:{"Content-Type":"text/html"}});
}
