import {notFound} from "next/navigation";
import {CATEGORIES,findCategoryBySlug} from "@/lib/categories";
import {getStoriesByCategory} from "@/services/storiesService";
import SubcategoryTags from "@/components/SubcategoryTags";
import StoryRow from "@/components/StoryRow";
import StoryGrid from "@/components/StoryGrid";
import EmptyState from "@/components/EmptyState";
export const dynamic = "force-dynamic";
export default async function CategoryPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{sub?:string;view?:string}>}){
  const {slug}=await params,{sub,view}=await searchParams,name=findCategoryBySlug(slug);if(!name)notFound();
  const {description,subcategories}=CATEGORIES[name],stories=await getStoriesByCategory(name,sub);
  return <><div className="cathd" style={{marginTop:20}}><h1>{name}</h1><p>{description}</p></div>
    <SubcategoryTags baseHref={`/category/${slug}`} subcategories={subcategories} active={sub}/>
    {stories.length===0?<EmptyState title="No stories yet" text="Check back soon."/>:sub||view==="all"?<StoryGrid stories={stories}/>:subcategories.map(s=>{const l=stories.filter(x=>x.subcategory===s);return l.length?<StoryRow key={s} title={s} stories={l} viewAllHref={`/category/${slug}?sub=${encodeURIComponent(s)}`}/>:null})}</>;
}
