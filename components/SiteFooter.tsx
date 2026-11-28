import Link from "next/link";
const STUDIO="https://brandoriastudios.pages.dev";
export default function SiteFooter(){
  return <footer className="ft"><div className="fw">HOGENZ</div><p>Stories worth staying up for.</p>
    <div className="fl2"><Link href="/about">About</Link><Link href="/saved">Saved</Link><Link href="/continue-reading">Continue Reading</Link><Link href="/notifications">Notifications</Link></div>
    <small>© {new Date().getFullYear()} HOGENZ · Built and managed by <a href={STUDIO} target="_blank" rel="noopener noreferrer">BRANDORIA STUDIOS</a></small></footer>;
}
