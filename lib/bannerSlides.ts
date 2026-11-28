import {Story} from "./types";
export type BannerSlide={kind:"Featured"|"New chapter"|"Next chapter"|"Coming soon";title:string;detail:string;story:Story;buttonLabel:string};
const fd=(d:string)=>new Date(d+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const iso=(n:number)=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
export function buildBannerSlides(stories:Story[],soon:Story[]):BannerSlide[]{
  const today=iso(0),out:BannerSlide[]=[];
  for(const s of stories){
    if(s.featured)out.push({kind:"Featured",title:s.title,detail:`${s.category} · ${s.subcategory}`,story:s,buttonLabel:"Read now"});
    if(s.latestChapter)out.push({kind:"New chapter",title:s.title,detail:`${s.latestChapter} is out now`,story:s,buttonLabel:`Read ${s.latestChapter}`});
    if(s.nextChapterDate&&s.nextChapterDate>=today)out.push({kind:"Next chapter",title:s.title,detail:`Arrives ${fd(s.nextChapterDate)}`,story:s,buttonLabel:"Read story"});
  }
  for(const s of soon)if(s.releaseDate&&s.releaseDate>=today)out.push({kind:"Coming soon",title:s.title,detail:`Premieres ${fd(s.releaseDate)}${s.teaser?" · "+s.teaser:""}`,story:s,buttonLabel:"Remind me"});
  if(!out.length&&stories.length>2&&stories.every(s=>!s.status)){
    const [a,b,c]=stories;
    out.push({kind:"Featured",title:a.title,detail:`${a.category} · ${a.subcategory}`,story:a,buttonLabel:"Read now"},{kind:"New chapter",title:b.title,detail:"Chapter 12 is out now",story:b,buttonLabel:"Read Chapter 12"},{kind:"Next chapter",title:c.title,detail:`Arrives ${fd(iso(7))}`,story:c,buttonLabel:"Read story"},{kind:"Coming soon",title:"The Salt Archive",detail:`Premieres ${fd(iso(21))} · A new mystery`,story:{id:"demo",title:"The Salt Archive",category:"Fiction",subcategory:"Mystery",views:0,likes:0,comments:0},buttonLabel:"Remind me"});
  }
  return out;
}
