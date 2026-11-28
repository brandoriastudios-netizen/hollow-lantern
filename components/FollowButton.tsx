"use client";
import {useEffect,useState} from "react";
import {BellIcon} from "./Icons";
import {browserPermission,enableBrowserNotifications,isFollowing,setFollowing} from "@/services/notificationsService";
// "Notify me": follow one story. The browser asks for permission the first time.
export default function FollowButton({storyId,label="Notify me",onLabel="Following"}:{storyId:string;label?:string;onLabel?:string}){
  const [on,setOn]=useState(false);
  useEffect(()=>{setOn(isFollowing(storyId))},[storyId]);
  const click=async()=>{const next=!on;setOn(next);await setFollowing(storyId,next);if(next&&browserPermission()==="default")enableBrowserNotifications()};
  return <button className={`btn${on?" on":""}`} onClick={click}><BellIcon/>{on?onLabel:label}</button>;
}
