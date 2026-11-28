import {Story} from "@/lib/types";
import {hash} from "@/lib/format";
export default function StoryCover({story}:{story:Story}){
  if(story.coverUrl)return <img src={story.coverUrl} alt="" loading="lazy" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>;
  const k=hash(story.title+story.id),a=hash(story.title)%360,b=(a+60+k%80)%360,g=`g${story.id}`;
  return <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={`hsl(${a},70%,38%)`}/><stop offset="1" stopColor={`hsl(${b},65%,16%)`}/></linearGradient></defs><rect width="200" height="300" fill={`url(#${g})`}/><circle cx={40+k%120} cy={60+k%60} r={30+k%40} fill="#fff" opacity=".14"/><rect width="200" height="300" fill="#000" opacity=".15"/></svg>;
}
