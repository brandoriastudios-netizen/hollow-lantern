import {readJson,writeJson} from "@/lib/storage";
// BACKEND SEAM: following is saved here and mirrored to the server so alerts can reach the reader later.
const FOLLOW="hl-follow",SID="hl-sid",EMAIL="hl-notify-email";
export function getSubscriberId(){let id=readJson<string>(SID,"");if(!id){id=crypto.randomUUID();writeJson(SID,id)}return id}
export const getFollowed=()=>readJson<string[]>(FOLLOW,[]);
export const isFollowing=(storyId:string)=>getFollowed().includes(storyId);
export const getEmail=()=>readJson<string>(EMAIL,"");
const post=(url:string,body:unknown)=>fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).catch(()=>null);
export async function setFollowing(storyId:string,on:boolean){
  const rest=getFollowed().filter(x=>x!==storyId);writeJson(FOLLOW,on?[...rest,storyId]:rest);window.dispatchEvent(new Event("hl-follow"));
  await post("/api/notify/follow",{sid:getSubscriberId(),storyId,follow:on});
}
export async function saveEmail(email:string){const r=await post("/api/notify/subscriber",{sid:getSubscriberId(),email});if(r?.ok){writeJson(EMAIL,email.trim().toLowerCase());return null}return r?await r.text():"Could not save."}
export const browserPermission=()=>typeof Notification==="undefined"?"unsupported":Notification.permission;
const toKey=(b64:string)=>{const p="=".repeat((4-b64.length%4)%4),raw=atob((b64+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(raw,c=>c.charCodeAt(0))};
export async function enableBrowserNotifications():Promise<string>{
  if(typeof Notification==="undefined"||!("serviceWorker" in navigator)||!("PushManager" in window))return "unsupported";
  const perm=await Notification.requestPermission();if(perm!=="granted")return perm;
  const key=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;if(!key)return "not-configured";
  const reg=await navigator.serviceWorker.register("/sw.js"),sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:toKey(key) as BufferSource});
  await post("/api/notify/subscriber",{sid:getSubscriberId(),push:sub.toJSON()});
  return "granted";
}
