import {CATEGORIES} from "@/lib/categories";
import {textToHtml} from "@/lib/textToHtml";
export function parseStoryInput(raw:any){
  const title=String(raw?.title??"").trim().slice(0,160),category=String(raw?.category??""),subcategory=String(raw?.subcategory??""),bodyText=String(raw?.bodyText??"").slice(0,200000),coverUrl=String(raw?.coverUrl??""),status=raw?.status==="published"?"published" as const:raw?.status==="soon"?"soon" as const:"draft" as const,date=(v:unknown)=>/^\d{4}-\d{2}-\d{2}$/.test(String(v))?String(v):undefined,releaseDate=date(raw?.releaseDate);
  if(!title)return{error:"Add a title."};
  if(!CATEGORIES[category]?.subcategories.includes(subcategory))return{error:"Choose a valid category and subcategory."};
  if(status==="published"&&!bodyText.trim())return{error:"Add the story text before publishing."};
  if(status==="soon"&&!releaseDate)return{error:"Choose a release date for Coming soon."};
  if(coverUrl&&!/^https:\/\//.test(coverUrl))return{error:"Invalid cover image."};
  return{data:{title,category,subcategory,bodyText,coverUrl:coverUrl||undefined,body:textToHtml(bodyText),status,synopsis:String(raw?.synopsis??"").trim().slice(0,600)||undefined,featured:!!raw?.featured,latestChapter:String(raw?.latestChapter??"").trim().slice(0,40)||undefined,nextChapterDate:date(raw?.nextChapterDate),releaseDate,teaser:String(raw?.teaser??"").trim().slice(0,120)||undefined}};
}
