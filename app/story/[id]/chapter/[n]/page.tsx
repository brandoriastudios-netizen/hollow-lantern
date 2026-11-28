import Link from "next/link";
import {notFound} from "next/navigation";
import {getStory} from "@/services/storiesService";
import {getChapters} from "@/lib/chapters";
import StoryText from "@/components/StoryText";
export const dynamic = "force-dynamic";
export default async function ChapterPage({params}:{params:Promise<{id:string;n:string}>}){
  const {id,n}=await params,story=await getStory(id);if(!story)notFound();
  const chapters=getChapters(story),i=Number(n)-1,chapter=chapters[i];if(!chapter)notFound();
  return <article>
    <Link href={`/story/${id}`} className="bk">‹ {story.title}</Link>
    <div className="chh"><span className="bg">{i+1} of {chapters.length}</span><h1>{chapter.title}</h1></div>
    <StoryText storyId={id} chapter={i} html={chapter.html}/>
    <div className="cn">{i>0?<Link className="btn" href={`/story/${id}/chapter/${i}`}>‹ Previous</Link>:<span/>}{i<chapters.length-1?<Link className="btn on" href={`/story/${id}/chapter/${i+2}`}>Next chapter ›</Link>:<Link className="btn on" href={`/story/${id}`}>Back to the story</Link>}</div>
  </article>;
}
