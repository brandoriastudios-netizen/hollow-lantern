import {saveSubscriber} from "@/lib/server/followStore";
const SID=/^[a-zA-Z0-9-]{8,64}$/;
export async function POST(req:Request){
  const b=await req.json().catch(()=>({})),sid=String(b.sid??"");
  if(!SID.test(sid))return new Response("Bad request",{status:400});
  const patch:{email?:string;push?:unknown}={};
  if(b.email!==undefined){const e=String(b.email).trim().toLowerCase();if((e&&!/^\S+@\S+\.\S+$/.test(e))||e.length>200)return new Response("Enter a valid email address.",{status:400});patch.email=e||undefined}
  if(b.push&&typeof b.push.endpoint==="string")patch.push=b.push;
  try{await saveSubscriber(sid,patch)}catch{return new Response("Notifications are not set up yet.",{status:500})}
  return Response.json({ok:true});
}
