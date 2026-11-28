"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {readJson} from "@/lib/storage";
import {getFollowed} from "@/services/notificationsService";
import {BellIcon} from "./Icons";
// The header bell opens the Notifications page. The badge counts unseen news from stories the reader follows.
export default function NotificationBell(){
  const [count,setCount]=useState(0);
  useEffect(()=>{
    const calc=()=>fetch("/api/notifications").then(r=>r.json()).then((n:{id:string;storyId:string}[])=>{const f=getFollowed(),seen=readJson<Record<string,boolean>>("hl-seen",{});setCount(n.filter(x=>f.includes(x.storyId)&&!seen[x.id]).length)}).catch(()=>{});
    calc();addEventListener("hl-follow",calc);addEventListener("hl-seen",calc);
    return()=>{removeEventListener("hl-follow",calc);removeEventListener("hl-seen",calc)};
  },[]);
  return <Link href="/notifications" className="ib" aria-label="Notifications"><BellIcon/>{count>0&&<i className="bdg">{count}</i>}</Link>;
}
