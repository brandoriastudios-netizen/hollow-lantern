import webpush from "web-push";
// Browser push. Needs NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT.
export async function sendPush(subscription:unknown,payload:{title:string;body:string;url:string}){
  const pub=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,priv=process.env.VAPID_PRIVATE_KEY;
  if(!pub||!priv||!subscription)return;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT??"mailto:admin@example.com",pub,priv);
  try{await webpush.sendNotification(subscription as webpush.PushSubscription,JSON.stringify(payload))}catch{}
}
