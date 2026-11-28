"use client";
import {useEffect,useState} from "react";
// null = still checking. The server decides; the browser cannot fake this.
export function useAdminSession(){
  const [admin,setAdmin]=useState<boolean|null>(null);
  useEffect(()=>{const check=()=>fetch("/api/admin/session").then(r=>r.json()).then(j=>setAdmin(!!j.admin)).catch(()=>setAdmin(false));check();addEventListener("hl-admin",check);return()=>removeEventListener("hl-admin",check)},[]);
  return admin;
}
