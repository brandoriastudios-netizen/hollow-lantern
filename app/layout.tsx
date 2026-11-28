import "./globals.css";
import type {Metadata,Viewport} from "next";
import SiteHeader from "@/components/SiteHeader";
import AutoIncreaseRunner from "@/components/AutoIncreaseRunner";
import RevealOnScroll from "@/components/RevealOnScroll";
import SiteFooter from "@/components/SiteFooter";
export const metadata:Metadata={title:"HOGENZ",description:"A library of stories."};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
const themeScript=`try{var t=localStorage.getItem("hl-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" suppressHydrationWarning><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Literata:ital,wght@0,500;0,700;1,500&display=swap"/><script dangerouslySetInnerHTML={{__html:themeScript}}/></head><body><SiteHeader/><AutoIncreaseRunner/><RevealOnScroll/><main>{children}</main><SiteFooter/></body></html>;
}
