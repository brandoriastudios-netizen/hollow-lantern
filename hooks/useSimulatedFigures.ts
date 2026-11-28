"use client";
import {useEffect,useState} from "react";
import {Story} from "@/lib/types";
import {Figures,figuresFor} from "@/services/engagementSimulationService";
export function useSimulatedFigures(story:Story){
  const [f,setF]=useState<Figures>({views:story.views,likes:story.likes,comments:story.comments});
  useEffect(()=>{const u=()=>setF(figuresFor(story));u();addEventListener("hl-sim",u);return()=>removeEventListener("hl-sim",u)},[story]);
  return f;
}
