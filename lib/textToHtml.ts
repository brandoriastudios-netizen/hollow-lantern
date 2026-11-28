const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c] as string));
// Blank line = new paragraph. Everything is escaped, so pasted text can never inject code.
export const textToHtml=(t:string)=>t.trim().split(/\n{2,}/).filter(Boolean).map(p=>/^##\s/.test(p)?`<h2>${esc(p.replace(/^##\s+/,""))}</h2>`:`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");
