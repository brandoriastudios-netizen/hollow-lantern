import {getAllStories} from "@/services/storiesService";
import {buildHomeCollections} from "@/lib/homeCollections";
import SearchBar from "@/components/SearchBar";
import CategoryTags from "@/components/CategoryTags";
import StoryRow from "@/components/StoryRow";
import BannerCarousel from "@/components/BannerCarousel";
import {getBannerSlides} from "@/services/bannerService";
import EmptyState from "@/components/EmptyState";
export const dynamic = "force-dynamic";
export default async function HomePage(){
  const stories=await getAllStories(),rows=buildHomeCollections(stories),slides=await getBannerSlides();
  return <><SearchBar/><CategoryTags/><BannerCarousel slides={slides}/>{stories.length===0?<EmptyState title="No stories yet" text="New stories will appear here once published."/>:rows.map(c=><StoryRow key={c.title} title={c.title} stories={c.stories} viewAllHref={c.href}/>)}</>;
}
