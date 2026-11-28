import {readJson,writeJson} from "@/lib/storage";
// BACKEND SEAM: store story id, chapter and percentage per reader.
export type Progress={chapter:number;pct:number};
const k=(email:string)=>`hl-progress-${email}`;
export function getProgress(email:string):Record<string,Progress>{
  const raw=readJson<Record<string,Progress|number>>(k(email),{});
  return Object.fromEntries(Object.entries(raw).map(([id,v])=>[id,typeof v==="number"?{chapter:0,pct:v}:v]));
}
export function setProgress(email:string,id:string,chapter:number,pct:number){const p=getProgress(email);p[id]={chapter,pct};writeJson(k(email),p)}
export function removeProgress(email:string,id:string){const p=getProgress(email);delete p[id];writeJson(k(email),p)}
export const overallPercent=(p:Progress|undefined,chapters:number)=>p?Math.min(100,Math.round((p.chapter+p.pct/100)/Math.max(1,chapters)*100)):0;
