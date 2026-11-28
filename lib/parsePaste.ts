import {CATEGORIES} from "./categories";
// Reads one pasted block and finds the title, chapter, dates, category, intro and story text.
export type ParsedPaste={title:string;chapter:string;next:string;release:string;intro:string;category?:string;subcategory?:string;body:string;words:number};
const KEYS:Record<string,"title"|"chapter"|"next"|"release"|"intro"|"category">={title:"title",chapter:"chapter","next":"next","next chapter":"next",release:"release",premieres:"release",category:"category",genre:"category",intro:"intro",synopsis:"intro",about:"intro",summary:"intro"};
const CH=/^(chapter|ch\.?|part|episode)\s*\d+/i;
export function toIsoDate(s:string){
  s=s.trim();if(!s)return "";
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s),d=m?new Date(+m[1],+m[2]-1,+m[3]):new Date(s.replace(/(\d)(st|nd|rd|th)\b/g,"$1"));
  return isNaN(d.getTime())?"":`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function detectCategory(s:string){
  const t=s.toLowerCase();let category:string|undefined,subcategory:string|undefined;if(!t)return{};
  for(const c of Object.keys(CATEGORIES))if(t.includes(c.toLowerCase()))category=c;
  for(const c of Object.keys(CATEGORIES))for(const x of CATEGORIES[c].subcategories)if(t.includes(x.toLowerCase())&&(!subcategory||c===category)){subcategory=x;category=category??c}
  return{category,subcategory};
}
export function parsePaste(raw:string):ParsedPaste{
  const lines=raw.replace(/\r/g,"").split("\n"),o={title:"",chapter:"",next:"",release:"",intro:"",category:""} as Record<string,string>;
  let i=0,n=0;
  for(;i<lines.length;i++){
    const ln=lines[i].trim();if(!ln)continue;
    const m=/^([A-Za-z ]{3,16})\s*[:\-–—]\s*(.+)$/.exec(ln),k=m?KEYS[m[1].toLowerCase().trim()]:undefined;
    if(k){o[k]=m![2].trim();n++;continue}
    if(n===0&&!o.title&&ln.length<=120&&!CH.test(ln)){o.title=ln;n++;continue}
    if(!o.chapter&&CH.test(ln)&&ln.length<=100){o.chapter=ln;n++;continue}
    break;
  }
  const body=lines.slice(i).join("\n").trim();
  return{title:o.title,chapter:o.chapter,next:toIsoDate(o.next),release:toIsoDate(o.release),intro:o.intro,...detectCategory(o.category),body,words:body?body.split(/\s+/).length:0};
}
