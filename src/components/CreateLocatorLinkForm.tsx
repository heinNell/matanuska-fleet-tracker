import React, { useMemo, useState } from "react";
import { createLocatorLink } from "@/services/locatorLinks";
import type { LocatorLink } from "@/types/locator";
import { sanitizeHost } from "@/utils/wialonLink";


function isValidToken(token: string){
if(!token) return false;
// Heuristic: long hex/alnum with mixed case, length >= 32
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
createdByUid: "", // filled in service
createdAt: 0, // filled in service
id: "", // ignored
lastUsedAt: undefined,
} as any);
setOk(`Created link ${id}`);
setToken(""); setLabel(""); setExpiresAtUi("");
onCreated?.(id);
} catch (e:any) {
setErr(e?.message || "Failed to create link");
} finally { setBusy(false); }