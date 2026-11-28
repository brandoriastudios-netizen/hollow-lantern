import Link from "next/link";
export default function SubcategoryTags({baseHref,subcategories,active}:{baseHref:string;subcategories:string[];active?:string}){
  return <div className="tags" style={{marginTop:16}}><Link href={baseHref} className={`tag${!active?" on":""}`}>Highlights</Link>{subcategories.map(s=><Link key={s} href={`${baseHref}?sub=${encodeURIComponent(s)}`} className={`tag${s===active?" on":""}`}>{s}</Link>)}</div>;
}
