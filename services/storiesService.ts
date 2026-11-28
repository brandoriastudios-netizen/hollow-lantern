import {Story} from "@/lib/types";
// Reads published stories. On the server it talks to the store directly; in the browser it calls /api/stories.
export async function getAllStories():Promise<Story[]>{
  if(typeof window==="undefined"){const {getPublicStories}=await import("@/lib/server/storyStore");return getPublicStories()}
  const r=await fetch("/api/stories");return r.ok?r.json():[];
}
export async function getStory(id:string){
  if(typeof window==="undefined"){const {getPublicStory}=await import("@/lib/server/storyStore");return getPublicStory(id)}
  return (await getAllStories()).find(s=>s.id===id);
}
export async function getStoriesByCategory(category:string,subcategory?:string){return (await getAllStories()).filter(s=>s.category===category&&(!subcategory||s.subcategory===subcategory))}
export async function getRecommendedStories(story:Story){const same=(s:Story)=>Number(s.subcategory===story.subcategory)*2+Number(s.category===story.category);return (await getAllStories()).filter(s=>s.id!==story.id).sort((a,b)=>same(b)-same(a)||b.views-a.views).slice(0,10)}
export function searchStories(list:Story[],q:string){const t=q.trim().toLowerCase();return t?list.filter(s=>`${s.title} ${s.category} ${s.subcategory}`.toLowerCase().includes(t)):[]}
