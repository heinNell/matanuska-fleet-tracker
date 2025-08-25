export interface PreallocatedLoad {
    import type { PreallocatedLoad } from '@/types/loads';
    
    
    export const PreallocatedLoadsBoard: React.FC = ()=>{
    const [rows, setRows] = useState<PreallocatedLoad[]>([]);
    const [form, setForm] = useState<Partial<PreallocatedLoad>>({ status:'waiting' } as any);
    const db = getFirestore();
    
    
    useEffect(()=>{
    const q = query(collection(db,'preallocatedLoads'), orderBy('plannedAt','asc'));
    const unsub = onSnapshot(q, snap=>{
    const r:PreallocatedLoad[] = [];
    snap.forEach(d=> r.push({ id:d.id, ...(d.data() as any) }));
    setRows(r);
    });
    return ()=>unsub();
    }, []);
    
    
    async function create(){
    await addDoc(collection(db,'preallocatedLoads'), { ...form, plannedAt: form.plannedAt||Date.now() });
    setForm({ status:'waiting' } as any);
    }
    async function assign(l:PreallocatedLoad, unitId:number){
    await updateDoc(doc(db,'preallocatedLoads', l.id), { unitId, status:'assigned' });
    }
    
    
    return (
    <div className="space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
    <input placeholder="Client ID" className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800" value={form.clientId||''} onChange={e=>setForm({...form, clientId:e.target.value})} />
    <input placeholder="Ref" className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800" value={form.ref||''} onChange={e=>setForm({...form, ref:e.target.value})} />
    <input placeholder="Origin" className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800" value={form.origin||''} onChange={e=>setForm({...form, origin:e.target.value})} />
    <input placeholder="Destination" className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800" value={form.dest||''} onChange={e=>setForm({...form, dest:e.target.value})} />
    <input type="datetime-local" className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800" onChange={e=>setForm({...form, plannedAt: Date.parse(e.target.value)})} />
    <input placeholder="Progress stopper (optional)" className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 md:col-span-2" value={form.stopper||''} onChange={e=>setForm({...form, stopper:e.target.value})} />
    <button onClick={create} className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800">Create</button>
    </div>
    
    
    <div className="space-y-2">
    {rows.map(l=> (
    <div key={l.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
    <div className="text-sm text-slate-200">{l.ref} • {l.clientId} • {new Date(l.plannedAt).toLocaleString()}</div>
    <div className="text-xs text-slate-400">{l.origin} → {l.dest} • Status: {l.status} {l.stopper? `• Stopper: ${l.stopper}`:''}</div>
    <div className="mt-2 flex gap-2">
    <button onClick={()=>assign(l, 0)} className="px-2 py-1 rounded border border-slate-700">Assign later</button>
    <button onClick={()=>assign(l, 12345)} className="px-2 py-1 rounded border border-slate-700">Assign Unit #12345</button>
    </div>
    </div>
    ))}
    </div>
    </div>
    );
    };