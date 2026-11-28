import {readJson,writeJson} from "@/lib/storage";
import {Story,StoryComment} from "@/lib/types";
// Simulated engagement and sample comments. Kept separate from real reader activity.
export type Figures={views:number;likes:number;comments:number};
export type SimState={overrides:Record<string,Figures>;autoOn:boolean;autoPercent:number;showToReaders:boolean};
const SIM="hl-sim",SAMPLES="hl-sample-comments";
export const getSimState=():SimState=>({overrides:{},autoOn:false,autoPercent:1,showToReaders:true,...readJson<Partial<SimState>>(SIM,{})});
function save(s:SimState){writeJson(SIM,s);window.dispatchEvent(new Event("hl-sim"))}
const baseOf=(s:SimState,st:Story):Figures=>s.overrides[st.id]??{views:st.views,likes:st.likes,comments:st.comments};
export const figuresFor=(st:Story,s=getSimState()):Figures=>s.showToReaders?baseOf(s,st):{views:0,likes:0,comments:0};
export function totalsFor(stories:Story[]){const s=getSimState();return stories.reduce((t,st)=>{const f=baseOf(s,st);return{views:t.views+f.views,likes:t.likes+f.likes,comments:t.comments+f.comments}},{views:0,likes:0,comments:0})}
export function setFigures(stories:Story[],f:Partial<Figures>){const s=getSimState(),c=Object.fromEntries(Object.entries(f).filter(([,x])=>x!==undefined));stories.forEach(st=>{s.overrides[st.id]={...baseOf(s,st),...c}});save(s)}
export function increaseByPercent(stories:Story[],pct:number){const s=getSimState(),k=1+pct/100;stories.forEach(st=>{const f=baseOf(s,st);s.overrides[st.id]={views:Math.ceil(f.views*k),likes:Math.ceil(f.likes*k),comments:Math.ceil(f.comments*k)}});save(s)}
export function resetFigures(stories:Story[]){const s=getSimState();stories.forEach(st=>delete s.overrides[st.id]);save(s)}
export function setAutoIncrease(on:boolean,percent:number){save({...getSimState(),autoOn:on,autoPercent:percent})}
export function setShowToReaders(show:boolean){save({...getSimState(),showToReaders:show})}
const TEXTS=["I could not stop reading this. The ending gave me chills.","Beautifully written, I want more like this.","Read it in one sitting on the train. Wow.","The atmosphere in the second half is incredible.","Saving this to read again tonight.","Did not see that coming at all!","This one stayed with me for days.","Perfect length and a perfect pace."],NAMES=["Maya","Daniel","Chloe","Omar","Priya","Lena","Marcus","Aiko"];
const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
export const getSampleComments=(storyId:string)=>readJson<Record<string,StoryComment[]>>(SAMPLES,{})[storyId]??[];
export function generateSampleComments(stories:Story[],count:number){const all=readJson<Record<string,StoryComment[]>>(SAMPLES,{});stories.forEach(st=>{const made=Array.from({length:count},(_,i)=>({id:`s${Date.now().toString(36)}${i}${Math.floor(Math.random()*1e5)}`,storyId:st.id,author:pick(NAMES),email:"sample",text:pick(TEXTS),likedBy:[]}));all[st.id]=[...made,...(all[st.id]??[])]});writeJson(SAMPLES,all);setFigures(stories.map(st=>({...st,comments:baseOf(getSimState(),st).comments+count})),{});window.dispatchEvent(new Event("hl-sim"))}
export function clearSampleComments(stories:Story[]){const all=readJson<Record<string,StoryComment[]>>(SAMPLES,{});stories.forEach(st=>delete all[st.id]);writeJson(SAMPLES,all);window.dispatchEvent(new Event("hl-sim"))}
