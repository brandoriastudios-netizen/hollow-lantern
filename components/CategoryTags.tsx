import Link from "next/link";
import {categoryNames,slugify} from "@/lib/categories";
export default function CategoryTags({activeSlug}:{activeSlug?:string}){return <div className="tags">{categoryNames.map(n=><Link key={n} href={`/category/${slugify(n)}`} className={`tag${slugify(n)===activeSlug?" on":""}`}>{n}</Link>)}</div>}
