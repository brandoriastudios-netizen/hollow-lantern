import Link from "next/link";
import {Story} from "@/lib/types";
import StoryCard from "./StoryCard";
export default function StoryRow({title,stories,viewAllHref}:{title:string;stories:Story[];viewAllHref?:string}){
  return <section className="col"><div className="ch"><h2>{title}</h2>{viewAllHref&&<Link href={viewAllHref} style={{fontSize:".85rem",color:"var(--ac)",fontWeight:700}}>View all</Link>}</div><div className="row">{stories.map(s=><StoryCard key={s.id} story={s}/>)}</div></section>;
}
