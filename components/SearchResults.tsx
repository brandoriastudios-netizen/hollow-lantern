"use client";
import {useState} from "react";
import {Story} from "@/lib/types";
import {searchStories} from "@/services/storiesService";
import {SearchIcon} from "./Icons";
import StoryGrid from "./StoryGrid";
import EmptyState from "./EmptyState";
export default function SearchResults({stories}:{stories:Story[]}){
  const [q,setQ]=useState("");const r=searchStories(stories,q);
  return <><label className="sb"><SearchIcon/><input autoFocus type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search stories..."/></label>
    {!stories.length?<EmptyState title="No stories yet" text="New stories will appear here once published."/>:!q.trim()?<EmptyState title="Search the library" text="Try a title, a genre or a category such as Romance."/>:r.length?<StoryGrid stories={r}/>:<EmptyState title={`No stories match “${q}”`} text="Check the spelling, or browse a category from the menu."/>}</>;
}
