import {getAllStories} from "@/services/storiesService";
import SavedStoriesList from "@/components/SavedStoriesList";
export const dynamic = "force-dynamic";
export default async function SavedPage(){return <SavedStoriesList stories={await getAllStories()}/>}
