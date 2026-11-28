import {getAllStories} from "@/services/storiesService";
import StoryGrid from "@/components/StoryGrid";
import EmptyState from "@/components/EmptyState";
export const dynamic = "force-dynamic";
export default async function AllStoriesPage(){const stories=await getAllStories();return <><div className="cathd" style={{marginTop:20}}><h1>All Stories</h1></div>{stories.length===0?<EmptyState title="No stories yet" text="New stories will appear here once published."/>:<StoryGrid stories={stories}/>}</>}
