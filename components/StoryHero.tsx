import {ReactNode} from "react";
import {Story} from "@/lib/types";
import StoryCover from "./StoryCover";
export default function StoryHero({story,children}:{story:Story;children:ReactNode}){
  return <div className="rh"><div className="rc"><StoryCover story={story}/><div className="ri">{children}</div></div></div>;
}
