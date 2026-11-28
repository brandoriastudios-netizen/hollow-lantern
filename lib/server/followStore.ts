import {Redis} from "@upstash/redis";
// BACKEND SEAM: who follows which story, and how to reach them (browser push and/or email).
export type Subscriber={email?:string;push?:unknown};
const url=process.env.UPSTASH_REDIS_REST_URL??process.env.KV_REST_API_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN??process.env.KV_REST_API_TOKEN;
const redis=url&&token?new Redis({url,token}):null,SUBS="hl:subscribers",followKey=(id:string)=>`hl:follow:${id}`;
export async function saveSubscriber(sid:string,patch:Subscriber){if(!redis)throw new Error("Storage is not configured");const cur=(await redis.hget<Subscriber>(SUBS,sid))??{};await redis.hset(SUBS,{[sid]:{...cur,...patch}})}
export async function setFollow(sid:string,storyId:string,on:boolean){if(!redis)throw new Error("Storage is not configured");if(on)await redis.sadd(followKey(storyId),sid);else await redis.srem(followKey(storyId),sid)}
export async function followersOf(storyId:string){
  if(!redis)return [];
  const sids=(await redis.smembers(followKey(storyId))) as string[];
  const out:{sid:string;sub:Subscriber}[]=[];
  for(const sid of sids){const sub=await redis.hget<Subscriber>(SUBS,sid);if(sub)out.push({sid,sub})}
  return out;
}
