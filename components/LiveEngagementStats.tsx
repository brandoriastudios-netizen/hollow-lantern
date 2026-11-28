import {Story} from "@/lib/types";
import EngagementStats from "./EngagementStats";
export default function LiveEngagementStats({story,large}:{story:Story;large?:boolean}){return <EngagementStats views={story.views} likes={story.likes} comments={story.comments} large={large} managed={story.hasManagedEngagement}/>}
