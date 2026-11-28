"use client";
import {useEffect,useState} from "react";
import {getCurrentReader} from "@/services/authService";
import {Reader} from "@/lib/types";
export function useCurrentReader(){
  const [r,setR]=useState<Reader|null>(null);
  useEffect(()=>{
    let active=true;
    const load=()=>{getCurrentReader().then(reader=>{if(active)setR(reader)}).catch((error:unknown)=>{if(active){console.error("Unable to load reader session.",error);setR(null)}})};
    load();addEventListener("hl-auth",load);
    return()=>{active=false;removeEventListener("hl-auth",load)};
  },[]);
  return r;
}
