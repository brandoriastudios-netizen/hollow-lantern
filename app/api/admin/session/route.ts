import {credentialsValid,endAdminSession,isAdminRequest,startAdminSession} from "@/lib/server/adminSession";
import {checkReaderAuthRateLimit,readerAuthRateLimitResponse} from "@/lib/server/authRateLimit";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(){return Response.json({admin:await isAdminRequest()})}
export async function POST(req:Request){
  const body:unknown=await req.json().catch(()=>null);
  const data=isRecord(body)?body:{};
  const email=typeof data.email==="string"?data.email.trim().toLowerCase():"";
  const password=typeof data.password==="string"?data.password:"";
  const rateLimit=await checkReaderAuthRateLimit(req,"admin-login",email);
  const rateLimitResponse=readerAuthRateLimitResponse(rateLimit);
  if(rateLimitResponse)return rateLimitResponse;
  if(!credentialsValid(email,password))return new Response("Invalid",{status:401});
  await startAdminSession();
  return Response.json({admin:true});
}
export async function DELETE(){await endAdminSession();return Response.json({admin:false})}
