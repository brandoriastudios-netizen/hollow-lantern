import {cookies} from "next/headers";
import {createHmac,timingSafeEqual} from "crypto";
// Admin login lives on the server. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET in Vercel.
const NAME="hl_admin",DAYS=7;
const sign=(v:string)=>createHmac("sha256",process.env.ADMIN_SESSION_SECRET??"").update(v).digest("hex");
export function credentialsValid(email:string,password:string){const e=process.env.ADMIN_EMAIL,p=process.env.ADMIN_PASSWORD;return !!e&&!!p&&!!process.env.ADMIN_SESSION_SECRET&&email.trim().toLowerCase()===e.trim().toLowerCase()&&password===p}
export async function startAdminSession(){const exp=String(Date.now()+DAYS*864e5);(await cookies()).set(NAME,`${exp}.${sign(exp)}`,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:DAYS*86400})}
export async function endAdminSession(){(await cookies()).delete(NAME)}
export async function isAdminRequest(){
  const v=(await cookies()).get(NAME)?.value;if(!v||!process.env.ADMIN_SESSION_SECRET)return false;
  const [exp,sig]=v.split(".");if(!exp||!sig||Number(exp)<Date.now())return false;
  const a=Buffer.from(sig),b=Buffer.from(sign(exp));return a.length===b.length&&timingSafeEqual(a,b);
}
