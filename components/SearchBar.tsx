import Link from "next/link";
import {SearchIcon} from "./Icons";
export default function SearchBar(){return <Link href="/search" className="sb"><SearchIcon/><span>Search stories...</span></Link>}
