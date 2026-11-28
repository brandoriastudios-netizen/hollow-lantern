import Link from "next/link";
import {notFound} from "next/navigation";
import {getRecommendedStories,getStory} from "@/services/storiesService";
import {slugify} from "@/lib/categories";
import StoryHero from "@/components/StoryHero";
import StoryIntro from "@/components/StoryIntro";
import LiveEngagementStats from "@/components/LiveEngagementStats";
import StoryActions from "@/components/StoryActions";
import ChapterList from "@/components/ChapterList";
import {getChapters} from "@/lib/chapters";
import CommentSection from "@/components/CommentSection";
import StoryRow from "@/components/StoryRow";
export const dynamic = "force-dynamic";
export default async function StoryPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params,story=await getStory(id);if(!story)notFound();
  const more=await getRecommendedStories(story),base=`/category/${slugify(story.category)}`;
  return <article>
    <StoryHero story={story}>
      <div className="rtags"><Link className="tag" href={base}>{story.category}</Link><Link className="tag on" href={`${base}?sub=${encodeURIComponent(story.subcategory)}`}>{story.subcategory}</Link></div>
      <h1>{story.title}</h1><LiveEngagementStats large story={story}/><StoryActions storyId={story.id}/>
    </StoryHero>
    <StoryIntro story={story}/>
    <ChapterList storyId={story.id} titles={getChapters(story).map(c=>c.title)}/>
    <CommentSection storyId={story.id}/>
    <StoryRow title="More like this" stories={more}/>
  </article>;
}
