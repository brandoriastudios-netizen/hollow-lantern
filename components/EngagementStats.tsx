import {CommentIcon,EyeIcon,HeartIcon} from "./Icons";
import {formatCount} from "@/lib/format";
export default function EngagementStats({views,likes,comments,large,managed=false}:{views:number;likes:number;comments:number;large?:boolean;managed?:boolean}){
  const statusLabel=managed?"Managed engagement":"Normal reader activity";
  return <div className={`en${large?" big":""}`}><span><EyeIcon/>{formatCount(views)}</span><span className="lk"><HeartIcon/>{formatCount(likes)}</span><span><CommentIcon/>{formatCount(comments)}</span><span className="engagement-status" aria-label={statusLabel} title={statusLabel}><i className={`engagement-dot ${managed?"green":"green"}`} aria-hidden="true"/>{/*managed?"Managed":""*/}</span></div>;
}