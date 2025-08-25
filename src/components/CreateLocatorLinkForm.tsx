import React, { useMemo, useState } from "react";
import { createLocatorLink } from "@/services/locatorLinks";
import { generateLocatorToken } from "@/services/wialonLocator";
import type { LocatorLink } from "@/types/locator";
import { sanitizeHost } from "@/utils/wialonLink";

function isValidToken(token: string){
  if(!token) return false;
  return /^[A-Za-z0-9]+$/.test(token.trim()) && token.trim().length >= 32;
}
function isValidHost(host: string){
  try { new URL(sanitizeHost(host)); return true; } catch { return false; }
}
function parseExpiryToMs(input?: string): number | undefined {
  if(!input) return undefined;
  const ts = Date.parse(input);
  return isNaN(ts) ? undefined : ts;
}

export const CreateLocatorLinkForm: React.FC<{
  defaultHost?: string;
  unitId?: number;
  tripId?: string;
  onCreated?: (id: string) => void;
}> = ({ defaultHost = "https://hosting.wialon.eu", unitId, tripId, onCreated }) => {
  const [token, setToken] = useState("");
  const [host, setHost] = useState(defaultHost);
  const [label, setLabel] = useState("");
  const [expiresAtUi, setExpiresAtUi] = useState(""); // datetime-local string
  const [visibility, setVisibility] = useState<LocatorLink["visibility"]>("private");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string|undefined>();
  const [ok, setOk] = useState<string|undefined>();

  const tokenOk = isValidToken(token);
  const hostOk = isValidHost(host);
  const expiresMs = useMemo(()=> parseExpiryToMs(expiresAtUi), [expiresAtUi]);

  async function onSubmit(e: React.FormEvent){
    e.preventDefault();
    setErr(undefined); setOk(undefined);
    if(!tokenOk) { setErr("Invalid token format"); return; }
    if(!hostOk) { setErr("Invalid host URL"); return; }
    setBusy(true);
    try {
      const id = await createLocatorLink({
        token: token.trim(),
        host: sanitizeHost(host),
        label: label.trim() || undefined,
        unitId,
        tripId,
        visibility,
        expiresAt: expiresMs,
        createdByUid: "",
        createdAt: 0,
        id: "",
        lastUsedAt: undefined,
      } as any);
      setOk(`Created link ${id}`);
      setToken(""); setLabel(""); setExpiresAtUi("");
      onCreated?.(id);
    } catch (e:any) {
      setErr(e?.message || "Failed to create link");
    } finally { setBusy(false); }
  }

  // "Generate + Save" handler
  async function onGenerateAndSave() {
    try {
      setBusy(true); setErr(undefined); setOk(undefined);
      const resp = await generateLocatorToken({ unitId, accessIntervalMin: 720, host });
      const id = await createLocatorLink({
        token: resp.token,
        host: resp.host || host,
        label: label.trim() || undefined,
        unitId,
        tripId,
        visibility,
        expiresAt: resp.expiresAt,
        createdByUid: '',
        createdAt: 0,
        id: '',
      } as any);
      setOk(`Generated & saved link ${id}`);
      setToken(resp.token);
      setHost(resp.host);
      if(resp.expiresAt) setExpiresAtUi(new Date(resp.expiresAt).toISOString().slice(0,16));
      onCreated?.(id);
    } catch(e:any){
      setErr(e?.message||'Generate & Save failed');
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Token</label>
          <input value={token} onChange={e=>setToken(e.target.value)} className={`w-full px-3 py-2 rounded-lg bg-slate-900 border ${tokenOk?"border-slate-700":"border-rose-500"}`} placeholder="Paste Wialon Locator token"/>
          {!tokenOk && token.length>0 && <div className="text-rose-400 text-xs mt-1">Token must be alphanumeric, ≥ 32 chars.</div>}
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Host</label>
          <input value={host} onChange={e=>setHost(e.target.value)} className={`w-full px-3 py-2 rounded-lg bg-slate-900 border ${hostOk?"border-slate-700":"border-rose-500"}`} placeholder="https://hosting.wialon.eu"/>
          {!hostOk && host.length>0 && <div className="text-rose-400 text-xs mt-1">Provide a valid URL.</div>}
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Label (optional)</label>
          <input value={label} onChange={e=>setLabel(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700" placeholder="Client ABC – Temp link"/>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Expires at (optional)</label>
          <input type="datetime-local" value={expiresAtUi} onChange={e=>setExpiresAtUi(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700"/>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Bind to Unit ID (optional)</label>
          <input inputMode="numeric" value={unitId??""} onChange={()=>{}} disabled className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700"/>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Bind to Trip ID (optional)</label>
          <input value={tripId??""} onChange={()=>{}} disabled className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700"/>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Visibility</label>
          <select value={visibility} onChange={e=>setVisibility(e.target.value as any)} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700">
            <option value="private">Private</option>
            <option value="temporary">Temporary</option>
            <option value="public">Public</option>
          </select>
        </div>
      </div>
      {err && <div className="text-rose-400 text-xs">{err}</div>}
      {ok && <div className="text-emerald-400 text-xs">{ok}</div>}
      <div className="flex items-center gap-2">
        <button disabled={!tokenOk||!hostOk||busy} className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50">{busy?"Creating…":"Create Link"}</button>
        <button type="button"
          className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800"
          onClick={onGenerateAndSave}
        >Generate + Save</button>
      </div>
    </form>
  );
};
