import {Story} from "@/lib/types";
import StoryCard from "./StoryCard";
export default function StoryGrid({stories}:{stories:Story[]}){return <div className="grid" style={{marginTop:24}}>{stories.map(s=><StoryCard key={s.id} story={s}/>)}</div>}
