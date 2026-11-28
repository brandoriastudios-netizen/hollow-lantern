import {Story} from "@/lib/types";
import {followersOf} from "./followStore";
import {sendToSubscribers} from "./sendEmail";
import {sendPush} from "./sendPush";
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c] as string));
// Alerts only the people who follow this story: browser notification first, email as a second way. Never blocks publishing.
export async function notifySubscribers(story:Story,kind:"story"|"chapter",chapter?:{n:number;title:string}){
  try{
    const followers=await followersOf(story.id);if(!followers.length)return;
    const site=(process.env.SITE_URL??"").replace(/\/$/,""),isCh=kind==="chapter"&&!!chapter;
    const path=isCh?`/story/${story.id}/chapter/${chapter!.n}`:`/story/${story.id}`;
    const headline=isCh?`New chapter: ${chapter!.title}`:`Now live: ${story.title}`;
    await Promise.all(followers.map(f=>sendPush(f.sub.push,{title:isCh?story.title:"HOGENZ",body:headline,url:path})));
    const withEmail=followers.filter(f=>f.sub.email).map(f=>({sid:f.sid,email:f.sub.email!}));
    await sendToSubscribers(withEmail,isCh?`${headline} · ${story.title}`:headline,unsub=>`<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #eee"><div style="background:#e8445a;color:#fff;padding:16px 20px;font-weight:800;letter-spacing:.06em">HOGENZ</div><div style="padding:20px"><h2 style="margin:0 0 10px">${esc(headline)}</h2>${isCh?`<p><b>${esc(story.title)}</b></p>`:""}${story.synopsis?`<p>${esc(story.synopsis)}</p>`:""}<p><a href="${site}${path}" style="background:#e8445a;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700;display:inline-block">Read now</a></p><p style="color:#888;font-size:12px">You asked to be notified about this story. <a href="${unsub}">Stop emails</a></p></div></div>`);
  }catch{}
}
