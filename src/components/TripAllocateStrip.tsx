import React from "react";
import type { ActiveTrip } from "@/types/locator";

function fmtHMS(sec?: number){ if(sec==null) return "—"; const h=Math.floor(sec/3600); const m=Math.floor((sec%3600)/60); return `${h}h ${m}m`; }
function pct(part?: number, total?: number){ if(part==null||total==null||total<=0) return 0; return Math.max(0, Math.min(100, Math.round((part/total)*100))); }

export const TripAllocateStrip: React.FC<{ trip: ActiveTrip }>=({ trip })=>{
  const kmTotal = (trip.plannedKm && trip.distanceRemainingKm!=null)
    ? (trip.distanceTravelledKm||0) + trip.distanceRemainingKm
    : (trip.plannedKm || ((trip.distanceTravelledKm||0) + (trip.distanceRemainingKm||0)) );

  const kmDone = Math.min(kmTotal||0, trip.distanceTravelledKm||0);
  const kmPct = pct(kmDone, kmTotal);

  const secTotal = trip.plannedSeconds || ((trip.secondsElapsed||0) + (trip.secondsRemaining||0));
  const secDone = Math.min(secTotal||0, trip.secondsElapsed||0);
  const timePct = pct(secDone, secTotal);

  const plannedArrival = trip.startedAt && trip.plannedSeconds ? (trip.startedAt + trip.plannedSeconds*1000) : undefined;
  const predictedArrival = trip.eta;
  const slaBreached = plannedArrival!=null && predictedArrival!=null && predictedArrival > plannedArrival;

  const statusColor = slaBreached
    ? "bg-rose-600"
    : trip.status === "moving" ? "bg-emerald-500" : trip.status === "stopped" ? "bg-amber-500" : trip.status === "completed" ? "bg-blue-500" : "bg-slate-500";
  const barOk = slaBreached ? "bg-rose-600" : "bg-cyan-500";
  const barOk2 = slaBreached ? "bg-rose-600" : "bg-indigo-500";

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-300">{trip.ref} · Unit #{trip.unitId}</div>
        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>Status:</span>
          <span className={`px-2 py-0.5 rounded-full text-white ${statusColor}`}>{slaBreached?"at risk":trip.status}</span>
        </div>
      </div>
      <div className="text-xs text-slate-400">Kilometers · {kmDone?.toFixed?.(1)||0} / {kmTotal?.toFixed?.(1)||0} km ({kmPct}%)</div>
      <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
        <div className={`h-full transition-all ${barOk}`} style={{ width: `${kmPct}%` }} />
      </div>
      <div className="text-xs text-slate-400 flex items-center justify-between">
        <span>Time · {fmtHMS(trip.secondsElapsed)} elapsed · ETA {trip.eta ? new Date(trip.eta).toLocaleTimeString() : "—"}</span>
        {plannedArrival && <span className="text-xs">Planned: {new Date(plannedArrival).toLocaleTimeString()}</span>}
      </div>
      <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
        <div className={`h-full transition-all ${barOk2}`} style={{ width: `${timePct}%` }} />
      </div>
      {slaBreached && <div className="text-rose-400 text-xs">SLA at risk: ETA exceeds planned arrival.</div>}
    </div>
  );
};
