import {Story} from "./types";
import {slugify} from "./categories";
export type Collection={title:string;href:string;stories:Story[]};
export function buildHomeCollections(all:Story[]):Collection[]{
  const sub=(title:string,cat:string,names:string[]):Collection=>({title,href:`/category/${slugify(cat)}`,stories:all.filter(s=>names.includes(s.subcategory))});
  const cat=(title:string,c:string):Collection=>({title,href:`/category/${slugify(c)}`,stories:all.filter(s=>s.category===c)});
  return [
    {title:"Popular Stories",href:"/all-stories",stories:[...all].sort((a,b)=>b.views-a.views).slice(0,12)},
    sub("Romance","Fiction",["Romance"]),sub("Mystery & Suspense","Fiction",["Mystery","Thriller"]),sub("Fantasy","Fiction",["Fantasy"]),sub("Horror","Fiction",["Horror"]),sub("Adventure","Fiction",["Adventure"]),
    cat("True Stories","True Stories"),cat("Historical Stories","History"),cat("Biographies","Biographies"),cat("Crime & Investigations","Crime & Investigations"),cat("Inspirational Stories","Inspirational Stories"),
    {title:"More to Discover",href:"/all-stories",stories:[...all].reverse().slice(0,12)}
  ].filter(c=>c.stories.length);
}
