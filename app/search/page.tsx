import {getAllStories} from "@/services/storiesService";
import SearchResults from "@/components/SearchResults";
export const dynamic = "force-dynamic";
export default async function SearchPage(){return <SearchResults stories={await getAllStories()}/>}
