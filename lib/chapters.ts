import {Chapter,Story} from "./types";
import {textToHtml} from "./textToHtml";
import {sampleChapters} from "./sampleChapters";
// A chapter starts at a line beginning with "## ". Quick post adds these headings for you.
export function splitChapters(bodyText:string):Chapter[]{
  const parts=bodyText.split(/^##\s+/m),out:Chapter[]=[];
  if(parts[0].trim())out.push({title:"Chapter 1",html:textToHtml(parts[0])});
  for(const x of parts.slice(1)){const nl=x.indexOf("\n");out.push({title:(nl<0?x:x.slice(0,nl)).trim(),html:textToHtml(nl<0?"":x.slice(nl+1))})}
  return out;
}
export const getChapters=(s:Story):Chapter[]=>s.bodyText?.trim()?splitChapters(s.bodyText):sampleChapters;
