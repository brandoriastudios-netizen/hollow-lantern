import {createHmac} from "crypto";
export const unsubscribeToken=(sid:string)=>createHmac("sha256",process.env.ADMIN_SESSION_SECRET??"").update(sid).digest("hex").slice(0,32);
