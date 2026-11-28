// One shared formula for "how far through the text is the reader", and its exact inverse.
export const progressFromScroll=(el:HTMLElement)=>{const b=el.getBoundingClientRect();return Math.max(0,Math.min(1,(innerHeight*.3-b.top)/Math.max(1,b.height-innerHeight*.6)))*100};
export const scrollTopFromProgress=(el:HTMLElement,pct:number)=>Math.max(0,el.getBoundingClientRect().top+scrollY-innerHeight*.3+pct/100*Math.max(1,el.offsetHeight-innerHeight*.6));
