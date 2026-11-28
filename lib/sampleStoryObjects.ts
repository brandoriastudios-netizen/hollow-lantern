import {Story} from "./types";
import {sampleStoryList} from "./sampleStories";
// Shown only until you publish your first real story.
export const sampleStories:Story[]=sampleStoryList.map(([title,category,subcategory],i)=>{return{id:String(i),title,category,subcategory,views:0,likes:0,comments:0,chapterCount:3}});
