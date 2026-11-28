import {readJson,writeJson} from "@/lib/storage";
// BACKEND SEAM: store per reader in your database.
const k=(email:string)=>`hl-saved-${email}`;
export const getSavedIds=(email:string)=>readJson<string[]>(k(email),[]);
export function toggleSaved(email:string,id:string){const l=getSavedIds(email);const n=l.includes(id)?l.filter(x=>x!==id):[...l,id];writeJson(k(email),n);return n.includes(id)}
