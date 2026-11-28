export const hash=(s:string)=>{let n=0;for(const c of s)n=(n*31+c.charCodeAt(0))>>>0;return n};
export const formatCount=(n:number)=>n>=1000?(n/1000).toFixed(1).replace(".0","")+"K":String(n);
