import {unsubscribeToken} from "./emailToken";
// Sends through Resend. Needs RESEND_API_KEY, EMAIL_FROM and SITE_URL. Without them nothing is sent.
export async function sendToSubscribers(list:{sid:string;email:string}[],subject:string,html:(unsubscribeUrl:string)=>string){
  const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM,site=(process.env.SITE_URL??"").replace(/\/$/,"");
  if(!key||!from||!list.length)return;
  for(let i=0;i<list.length;i+=100){
    const batch=list.slice(i,i+100).map(({sid,email})=>({from,to:[email],subject,html:html(`${site}/api/unsubscribe?sid=${encodeURIComponent(sid)}&token=${unsubscribeToken(sid)}`)}));
    await fetch("https://api.resend.com/emails/batch",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify(batch)});
  }
}
