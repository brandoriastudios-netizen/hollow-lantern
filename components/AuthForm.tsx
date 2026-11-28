"use client";
import Link from "next/link";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {loginReader,registerReader} from "@/services/authService";
const Field=({label,type,value,set}:{label:string;type:string;value:string;set:(v:string)=>void})=><label className="fl">{label}<input type={type} value={value} onChange={e=>set(e.target.value)}/></label>;
export default function AuthForm({mode}:{mode:"login"|"register"}){
  const reg=mode==="register",router=useRouter();
  const [name,setName]=useState(""),[email,setEmail]=useState(""),[pw,setPw]=useState(""),[pw2,setPw2]=useState(""),[err,setErr]=useState("");
  const submit=async()=>{
    setErr("");
    if(!/^\S+@\S+\.\S+$/.test(email))return setErr("Enter a valid email address.");
    if(reg){if(!name.trim())return setErr("Enter your name.");if(pw.length<12)return setErr("Use at least 12 characters.");if(pw!==pw2)return setErr("The passwords do not match.")}
    try{
      if(!reg){const a=await fetch("/api/admin/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password:pw})});if(a.ok){window.dispatchEvent(new Event("hl-admin"));return router.push("/admin")}}
      if(reg){const e=await registerReader(name.trim(),email,pw);if(e)return setErr(e);return setErr("If an account can be created with this email, it is ready to sign in. If you already have one, log in.");}
      const e=await loginReader(email,pw);if(e)return setErr(e);router.push("/account");
    }catch{
      setErr("Unable to reach the authentication service. Please try again.");
    }
  };
  return <div className="au"><h1>{reg?"Create account":"Log in"}</h1>
    {reg&&<Field label="Name" type="text" value={name} set={setName}/>}<Field label="Email address" type="email" value={email} set={setEmail}/><Field label="Password" type="password" value={pw} set={setPw}/>{reg&&<p className="ms">Use at least 12 characters (maximum 72 bytes).</p>}{reg&&<Field label="Confirm password" type="password" value={pw2} set={setPw2}/>}
    <p className="er">{err}</p><button className="btn on full" onClick={submit}>{reg?"Create account":"Log in"}</button>
    {reg?<Link href="/login" className="lnk">I already have an account</Link>:<><button className="lnk" onClick={()=>setErr("Password reset needs the backend.")}>Forgot password?</button><Link href="/register" className="lnk">Create account</Link></>}</div>;
}
