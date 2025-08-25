import React, { useEffect, useState } from 'react';
import { collection, getFirestore, onSnapshot, orderBy, query, where } from 'firebase/firestore';


interface FeedbackDoc { id:string; tripId?:string|null; note:string; createdAt?:any; }


export const DispatcherFeedbackPanel: React.FC<{ tripId?: string; clientId?: string }>=({ tripId })=>{
const [rows, setRows] = useState<FeedbackDoc[]>([]);
useEffect(()=>{
const db = getFirestore();
const col = collection(db, 'driverFeedback');
const filters:any[] = [];
if(tripId) filters.push(where('tripId','==',tripId));
const q = query(col, ...filters, orderBy('createdAt','desc'));
const unsub = onSnapshot(q, snap=>{
const r:FeedbackDoc[] = [];
snap.forEach(d=>{ const x:any = d.data(); r.push({ id:d.id, tripId:x.tripId||null, note:x.note||'', createdAt:x.createdAt }); });
setRows(r);
});
return ()=>unsub();
}, [tripId]);


return (
<div className="space-y-2">
{rows.map((f)=> (
<div key={f.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
<div className="text-xs text-slate-400">{f.tripId||'no-trip'} • {f.createdAt?.toDate? f.createdAt.toDate().toLocaleString(): ''}</div>
<div className="text-sm text-slate-200 whitespace-pre-wrap">{f.note}</div>
</div>
))}
{rows.length===0 && <div className="text-xs text-slate-400">No feedback yet.</div>}
</div>
);
};