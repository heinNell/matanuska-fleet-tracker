import React, { useEffect, useState } from "react";


export default function DriverMobileHub(){
const [tripId, setTripId] = useState("");
const [note, setNote] = useState("");
const [file, setFile] = useState<File|null>(null);
const [busy, setBusy] = useState(false);
const [ok, setOk] = useState<string|undefined>();
const [err, setErr] = useState<string|undefined>();


async function handleUpload(){
if(!file) return;
setBusy(true); setOk(undefined); setErr(undefined);
try {
const storage = getStorage();
const key = `driver-uploads/${tripId||"no-trip"}/${Date.now()}-${file.name}`;
const r = ref(storage, key);
await uploadBytes(r, file);
const url = await getDownloadURL(r);


const db = getFirestore();
await addDoc(collection(db, "driverDocuments"), {
tripId: tripId||null,
url,
name: file.name,
size: file.size,
type: file.type,
createdAt: serverTimestamp(),
});
setOk("Uploaded and saved");
setFile(null);
} catch(e:any){ setErr(e?.message||"Upload failed"); } finally { setBusy(false); }
}


async function submitFeedback(){
setBusy(true); setOk(undefined); setErr(undefined);
try {
const db = getFirestore();
await addDoc(collection(db, "driverFeedback"), {
tripId: tripId||null,
note: note.trim(),
createdAt: serverTimestamp(),
});
setOk("Feedback sent"); setNote("");
} catch(e:any){ setErr(e?.message||"Failed to send feedback"); } finally { setBusy(false); }
}


return (
<div className="p-3 max-w-xl mx-auto space-y-6">
<div className="text-lg font-semibold text-slate-200">Driver Hub</div>


<div className="space-y-2">
<label className="block text-xs text-slate-400 mb-1">Trip ID (optional)</label>
<input value={tripId} onChange={e=>setTripId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700" placeholder="Enter current trip id"/>
</div>


<div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3">
<div className="text-sm text-slate-300 font-semibold">Scan / Upload Document</div>
<input type="file" accept="image/*,application/pdf" capture="environment" onChange={e=>setFile(e.target.files?.[0]||null)} className="block w-full text-xs"/>
<button disabled={!file||busy} onClick={handleUpload} className="w-full px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 disabled:opacity-50">{busy?"Uploading…":"Upload"}</button>
</div>


<div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3">
<div className="text-sm text-slate-300 font-semibold">Feedback</div>
<textarea value={note} onChange={e=>setNote(e.target.value)} className="w-full min-h-[100px] px-3 py-2 rounded-lg bg-slate-900 border border-slate-700" placeholder="Enter note or issue"/>
<button disabled={!note.trim()||busy} onClick={submitFeedback} className="w-full px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 disabled:opacity-50">{busy?"Sending…":"Send"}</button>
</div>


{(ok||err) && <div className={ok?"text-emerald-400":"text-rose-400"}>{ok||err}</div>}
</div>
);
}