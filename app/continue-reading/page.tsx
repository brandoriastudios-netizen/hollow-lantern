import {getAllStories} from "@/services/storiesService";
import ContinueReadingList from "@/components/ContinueReadingList";
export const dynamic = "force-dynamic";
export default async function ContinueReadingPage(){return <ContinueReadingList stories={await getAllStories()}/>}
