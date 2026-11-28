import {Story} from "@/lib/types";
import {buildBannerSlides} from "@/lib/bannerSlides";
import {getAllStories} from "./storiesService";
// Server-side: builds the intro banner from your featured, chapter and coming-soon stories.
export async function getBannerSlides(){
  const stories=await getAllStories();let soon:Story[]=[];
  if(typeof window==="undefined"){const {listComingSoon}=await import("@/lib/server/storyStore");soon=await listComingSoon()}
  return buildBannerSlides(stories,soon);
}
