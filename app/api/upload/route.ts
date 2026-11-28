import {put} from "@vercel/blob";
import {isAdminRequest} from "@/lib/server/adminSession";
export async function POST(req:Request){
  if(!await isAdminRequest())return new Response("Unauthorized",{status:401});
  const f=(await req.formData()).get("file");
  if(!(f instanceof File)||!f.type.startsWith("image/"))return new Response("Choose an image file.",{status:400});
  if(f.size>4_000_000)return new Response("Image must be under 4 MB.",{status:400});
  try{const b=await put(`covers/${Date.now()}-${f.name.replace(/[^\w.-]/g,"")}`,f,{access:"public"});return Response.json({url:b.url})}
  catch{return new Response("Image storage is not configured. See the README.",{status:500})}
}
