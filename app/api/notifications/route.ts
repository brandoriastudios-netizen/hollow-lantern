import {getBannerSlides} from "@/services/bannerService";
export async function GET(){
  const slides=await getBannerSlides();
  return Response.json(slides.map(s=>({id:`${s.kind}|${s.title}|${s.detail}`,storyId:s.story.id,kind:s.kind,title:s.title,detail:s.detail,href:s.kind==="Coming soon"?null:`/story/${s.story.id}`})));
}
