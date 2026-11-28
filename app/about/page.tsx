import Link from "next/link";
import {categoryNames,slugify} from "@/lib/categories";
const STUDIO="https://brandoriastudios.pages.dev";
export const metadata={title:"About · HOGENZ"};
export default function AboutPage(){
  return <div className="ab2"><h1>A library built for readers.</h1>
    <p>HOGENZ is an independent home for original storytelling. Our collection spans fiction, biography, history, documentary, true stories and more, each presented chapter by chapter in a calm, distraction-free reading experience.</p>
    <h2>Ten collections, endless ways in</h2>
    <p>Every story belongs to one of ten collections and its subcategories, so you can move from a gripping thriller to a quiet memoir in a few taps.</p>
    <div className="chips">{categoryNames.map(c=><Link key={c} href={`/category/${slugify(c)}`} className="tag">{c}</Link>)}</div>
    <h2>Made for how you read</h2>
    <div className="g3"><div className="card2"><h3>Chapter by chapter</h3><p>Every chapter has its own page, with a clear path to the next.</p></div><div className="card2"><h3>Pick up where you left off</h3><p>Your place is saved automatically, so you can return to the exact spot.</p></div><div className="card2"><h3>Notified on your terms</h3><p>Follow only the stories you care about, and hear the moment a new chapter arrives.</p></div></div>
    <h2>The team behind HOGENZ</h2>
    <div className="card2"><h3>BRANDORIA STUDIOS</h3><p>HOGENZ is designed, built and managed by BRANDORIA STUDIOS, a web development, content production and digital marketing studio working with clients worldwide. The studio helps businesses and brands create high-quality websites, content and campaigns that put their products in front of the right audience.</p><p style={{marginTop:14}}><a className="btn on" href={STUDIO} target="_blank" rel="noopener noreferrer">Visit BRANDORIA STUDIOS</a></p></div>
    <h2>Partnerships and advertising</h2>
    <p>Enquiries about advertising, sponsorship and collaboration are handled by BRANDORIA STUDIOS, who manage the platform on our behalf.</p>
    <Link className="btn on" href="/all-stories">Start reading</Link></div>;
}
{/* mongodb+srv://brandoriastudios_db_user:<db_password>@cluster0.dedlmd0.mongodb.net/
1muWGIL9BICI9GJe */}