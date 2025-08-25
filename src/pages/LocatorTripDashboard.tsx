import React from "react";
import { useLocatorLinks } from "@/hooks/useLocatorLinks";
import { useTripDetector } from "@/hooks/useTripDetector";
import { LiveTripMap } from "@/components/LiveTripMap";
import { TripAllocateStrip } from "@/components/TripAllocateStrip";
import { buildLocatorUrl } from "@/utils/wialonLink";
import { CreateLocatorLinkForm } from "@/components/CreateLocatorLinkForm";


const Card: React.FC<{ title: string; children: React.ReactNode }>=({ title, children })=> (
<div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3">
<div className="text-sm text-slate-300 font-semibold">{title}</div>
{children}
</div>
);


export default function LocatorTripDashboard(){
// TODO: replace with real selection
const unitId = 12345;
const tripId = undefined as string|undefined;


const { links, latest } = useLocatorLinks({ unitId, showExpired: false });
const { activeTrip } = useTripDetector({ unitId });


const url = latest ? buildLocatorUrl(latest.token, latest.host) : undefined;


return (
<div className="p-4 md:p-6 space-y-6">
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
<Card title="Live Trip Map">
<LiveTripMap trip={activeTrip||undefined} path={undefined} />
</Card>
<Card title="Allocate Strip (Time & Km + SLA)">
{activeTrip ? (
<TripAllocateStrip trip={activeTrip} />
) : (
<div className="text-slate-400 text-sm">No active trip detected for this unit.</div>
)}
</Card>
</div>


<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
<Card title="Shareable Locator Link">
{url ? (
<div className="flex items-center justify-between gap-4">
<a className="text-cyan-400 underline break-all" href={url} target="_blank" rel="noreferrer">{url}</a>
<button
className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800"
onClick={async ()=>{ await navigator.clipboard.writeText(url); }}
>Copy</button>
</div>
) : (
<div className="text-slate-400 text-sm">No link available. Create or assign a Locator link to this unit.</div>
)}
</Card>


<Card title="Create Locator Link">
<CreateLocatorLinkForm
defaultHost="https://hosting.wialon.eu"
unitId={unitId}
tripId={tripId}
onCreated={()=>{/* optional: toast + refresh handled by listener */}}
/>
</Card>
</div>
</div>
);
}