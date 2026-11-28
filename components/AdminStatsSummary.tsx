import {Story} from "@/lib/types";
import {formatCount} from "@/lib/format";
import {totalsFor} from "@/services/engagementSimulationService";
export default function AdminStatsSummary({stories}:{stories:Story[]}){
  const t=totalsFor(stories);
  return <div className="pf" aria-label="Local simulation totals"><div><b>{stories.length}</b><span>Stories</span></div><div><b>{formatCount(t.views)}</b><span>Simulated views</span></div><div><b>{formatCount(t.likes)}</b><span>Simulated likes</span></div><div><b>{formatCount(t.comments)}</b><span>Simulated comments</span></div></div>;
}
