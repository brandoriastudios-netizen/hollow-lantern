"use client";
import Link from "next/link";
import {useState} from "react";
import MenuPanel from "./MenuPanel";
import NotificationBell from "./NotificationBell";
import CategoryDropdown from "./CategoryDropdown";
import {MenuIcon,SearchIcon} from "./Icons";
export default function SiteHeader(){
  const [menu,setMenu]=useState(false);
  return <header><Link href="/" className="logo">HOGENZ</Link>
    <div style={{display:"flex",alignItems:"center"}}><CategoryDropdown/><Link href="/search" className="ib" aria-label="Search"><SearchIcon/></Link><NotificationBell/><button className="ib" onClick={()=>setMenu(true)} aria-label="Open menu"><MenuIcon/></button></div>
    <MenuPanel open={menu} onClose={()=>setMenu(false)}/></header>;
}
