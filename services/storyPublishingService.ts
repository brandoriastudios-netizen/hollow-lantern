import {Story} from "@/lib/types";
// Browser-side calls for writing, editing and deleting stories. All of them need the admin session.
export type StoryInput={title:string;category:string;subcategory:string;coverUrl:string;bodyText:string;status:"draft"|"published"|"soon";featured:boolean;latestChapter:string;nextChapterDate:string;releaseDate:string;teaser:string;synopsis:string};
async function send(url:string,method:string,body?:unknown){const r=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});return r.ok?null:(await r.text())||"Something went wrong."}
export const createStory=(d:StoryInput)=>send("/api/stories","POST",d);
export const updateStory=(id:string,d:StoryInput)=>send(`/api/stories/${id}`,"PUT",d);
export const deleteStory=(id:string)=>send(`/api/stories/${id}`,"DELETE");
export async function listAllStories():Promise<Story[]>{const r=await fetch("/api/stories?all=1");return r.ok?r.json():[]}
export async function uploadCover(file:File):Promise<{url?:string;error?:string}>{const f=new FormData();f.append("file",file);const r=await fetch("/api/upload",{method:"POST",body:f});return r.ok?r.json():{error:await r.text()}}
