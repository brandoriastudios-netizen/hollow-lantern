"use client";
import {useEffect,useState} from "react";
export default function ThemeToggle(){
  const [dark,setDark]=useState(false);
  useEffect(()=>setDark(document.documentElement.getAttribute("data-theme")==="dark"||(!document.documentElement.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme:dark)").matches)),[]);
  const flip=()=>{const t=dark?"light":"dark";document.documentElement.setAttribute("data-theme",t);try{localStorage.setItem("hl-theme",t)}catch{}setDark(!dark)};
  return <button className="ni" onClick={flip}>{dark?"Light mode":"Dark mode"}</button>;
}
