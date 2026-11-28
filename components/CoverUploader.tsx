"use client";
import {useState} from "react";
import {uploadCover} from "@/services/storyPublishingService";
export default function CoverUploader({value,onChange}:{value:string;onChange:(url:string)=>void}){
  const [busy,setBusy]=useState(false),[err,setErr]=useState("");
  const pick=async(f?:File)=>{if(!f)return;setBusy(true);setErr("");const r=await uploadCover(f);setBusy(false);r.url?onChange(r.url):setErr(r.error??"Upload failed.")};
  return <div className="fl">Cover image (use 9:16, for example 1080×1920)
    <div style={{display:"flex",gap:14,alignItems:"center",marginTop:8}}>
      <div className="cv" style={{width:90,flex:"none"}}>{value&&<img src={value} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>}</div>
      <div><input type="file" accept="image/*" onChange={e=>pick(e.target.files?.[0])} style={{height:"auto",background:"none",border:0,padding:0}}/>{busy&&<p className="ms">Uploading...</p>}{err&&<p className="er">{err}</p>}{value&&<button className="rm" onClick={()=>onChange("")}>Remove cover</button>}</div>
    </div></div>;
}
