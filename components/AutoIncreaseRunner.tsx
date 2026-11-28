"use client";
import {useEffect} from "react";
import {Story} from "@/lib/types";
import {getAllStories} from "@/services/storiesService";
import {getSimState,increaseByPercent} from "@/services/engagementSimulationService";
export default function AutoIncreaseRunner(){
  useEffect(()=>{let list:Story[]=[];getAllStories().then(s=>{list=s});const t=setInterval(()=>{const s=getSimState();if(s.autoOn&&list.length)increaseByPercent(list,s.autoPercent)},5000);return()=>clearInterval(t)},[]);
  return null;
}
