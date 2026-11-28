import Link from "next/link";
import {Story} from "@/lib/types";
import StoryCover from "./StoryCover";
import LiveEngagementStats from "./LiveEngagementStats";
export default function StoryCard({story,progress=0,href}:{story:Story;progress?:number;href?:string}){
  return <Link href={href??`/story/${story.id}`} className="card"><div className="cv"><StoryCover story={story}/><b>{story.title}</b>{progress>0&&<div className="pg" style={{width:`${progress}%`}}/>}</div><div className="ct">{story.subcategory}</div><LiveEngagementStats story={story}/></Link>;
}
