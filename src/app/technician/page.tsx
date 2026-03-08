"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { useActiveRequests } from "@/lib/useRequests";
import { ElapsedTimer } from "@/components/ElapsedTimer";
import { formatTimestamp } from "@/lib/formatTime";

const DEFAULT_NAMES = [
  "Mike",
  "Sarah",
  "Carlos",
  "Jen",
  "Dave",
  "Chris",
  "Maria",
  "Tom",
];

const STATUS_LABELS: Record<string, string> = {
  requested: "Requested",
  in_transit: "In Transit",
  checked_out: "Delivered",
  returned: "Returned",
  cancelled: "Cancelled",
};

export default function MechanicPage() {
  const [vehicleLabel, setVehicleLabel] = useState("");
  const [mechanicName, setMechanicName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<"success" | "error" | null>(null);
  const { requests: allRequests, loading, refetch } = useActiveRequests();
  const requests = useMemo(
    () =>
      mechanicName
        ? allRequests.filter(
            (r) =>
              r.mechanic_name.toLowerCase() === mechanicName.toLowerCase()
          )
        : [],
    [allRequests, mechanicName]
  );
  const namesFromRequests = useMemo(
    () =>
      Array.from(
        new Set(allRequests.map((r) => r.mechanic_name.trim()).filter(Boolean))
      ).sort(),
    [allRequests]
  );
  const allNameOptions = useMemo(
    () =>
      Array.from(
        new Set([...DEFAULT_NAMES, ...namesFromRequests])
      ),
    [namesFromRequests]
  );
  const keysCheckedOutList = useMemo(
    () =>
      allRequests
        .filter((r) => r.status === "checked_out")
        .sort((a, b) => a.mechanic_name.localeCompare(b.mechanic_name)),
    [allRequests]
  );

  async function handleRequestKey(e: React.FormEvent) {
    e.preventDefault();
    if (!vehicleLabel.trim() || !mechanicName.trim()) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_label: vehicleLabel.trim(),
          mechanic_name: mechanicName.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setMessage("success");
      setVehicleLabel("");
      refetch();
    } catch {
      setMessage("error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturnKey(id: number) {
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "returned" }),
      });
      if (!res.ok) throw new Error("Failed");
      refetch();
    } catch {
      setMessage("error");
    }
  }

  async function handleCancelRequest(id: number) {
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (!res.ok) throw new Error("Failed");
      refetch();
    } catch {
      setMessage("error");
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 pb-[max(4rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-md">
        <nav className="mb-6 flex flex-wrap items-center gap-2 sm:gap-4 text-sm min-h-[44px]">
          <Link href="/" className="text-[#a3a3a3] hover:text-white shrink-0 transition">
            ← Home
          </Link>
          <span className="text-[#525252] shrink-0">|</span>
          <Link href="/board" className="text-[#a3a3a3] hover:text-white shrink-0 transition">
            Board
          </Link>
          <span className="text-[#525252] shrink-0">|</span>
          <Link href="/history" className="text-[#a3a3a3] hover:text-white shrink-0 transition">
            Key Log
          </Link>
        </nav>
        <header className="mb-8">
          <h1 className="text-2xl font-extrabold text-white">
            10SecondKey
          </h1>
          <p className="mt-1 text-sm text-[#a3a3a3]">Technician — Request a key</p>
        </header>

        <form onSubmit={handleRequestKey} className="mb-10 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#a3a3a3]">
              Vehicle (RO# or VIN last 6)
            </label>
            <input
              type="text"
              value={vehicleLabel}
              onChange={(e) => setVehicleLabel(e.target.value)}
              placeholder="e.g. 12345 or ABC123"
              className="w-full rounded-xl border-2 border-[#404040] bg-[#1a1a1a] px-4 py-3.5 text-lg text-white placeholder-[#525252] focus:border-[#E31E24] focus:ring-2 focus:ring-[#E31E24]/30 focus:outline-none transition"
              autoComplete="off"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-[#a3a3a3]">
              Your Name (Technician)
            </label>
            <div className="mb-2 flex flex-wrap gap-2">
              {allNameOptions.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setMechanicName(name)}
                  className={`rounded-xl px-4 py-3 text-base font-medium transition ${
                    mechanicName === name
                      ? "bg-[#E31E24] text-white ring-2 ring-[#E31E24] ring-offset-2 ring-offset-[#0a0a0a]"
                      : "bg-[#1a1a1a] text-[#a3a3a3] border border-[#404040] hover:border-[#525252]"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            {namesFromRequests.length > 0 && (
              <p className="mb-2 text-xs text-[#525252]">
                Technicians with active keys: {namesFromRequests.join(", ")}
              </p>
            )}
            <input
              type="text"
              value={mechanicName}
              onChange={(e) => setMechanicName(e.target.value)}
              placeholder="Or type your name"
              className="w-full rounded-xl border-2 border-[#404040] bg-[#1a1a1a] px-4 py-3.5 text-lg text-white placeholder-[#525252] focus:border-[#E31E24] focus:ring-2 focus:ring-[#E31E24]/30 focus:outline-none transition"
              autoComplete="off"
            />
          </div>
          <button
            type="submit"
            disabled={submitting || !vehicleLabel.trim() || !mechanicName}
            className="w-full min-h-[48px] rounded-xl bg-[#E31E24] py-4 text-lg sm:text-xl font-bold text-white shadow-md transition hover:bg-[#c4181e] disabled:cursor-not-allowed disabled:bg-[#404040] disabled:shadow-none"
          >
            {submitting ? "..." : "Request Key"}
          </button>
          {message === "success" && (
            <p className="text-center text-[#22c55e] font-medium">✓ Request sent!</p>
          )}
          {message === "error" && (
            <p className="text-center text-[#E31E24] font-medium">Something went wrong</p>
          )}
        </form>

        {keysCheckedOutList.length > 0 && (
          <div className="mb-6">
            <h2 className="mb-2 text-lg font-bold text-white">Who has keys right now</h2>
            <div className="overflow-hidden rounded-lg border border-[#262626]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#262626] bg-[#141414]">
                    <th className="px-3 py-2 text-left font-semibold text-[#a3a3a3]">Technician</th>
                    <th className="px-3 py-2 text-left font-semibold text-[#a3a3a3]">Vehicle</th>
                  </tr>
                </thead>
                <tbody>
                  {keysCheckedOutList.map((req) => (
                    <tr key={req.id} className="border-b border-[#262626] last:border-0">
                      <td className="px-3 py-2 text-white">{req.mechanic_name}</td>
                      <td className="px-3 py-2 text-[#a3a3a3]">{req.vehicle_label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <h2 className="mb-3 text-lg font-bold text-white">My Active Requests</h2>
        {loading ? (
          <p className="text-[#a3a3a3]">Loading...</p>
        ) : mechanicName ? (
          requests.length === 0 ? (
            <p className="rounded-xl bg-[#1a1a1a] p-4 text-[#a3a3a3] border border-[#262626]">
              No active requests. Request a key above.
            </p>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border border-[#262626] bg-[#1a1a1a] p-4 shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xl font-bold text-white">
                        {req.vehicle_label}
                      </p>
                      <p className="text-sm text-[#a3a3a3]">
                        {STATUS_LABELS[req.status]}
                      </p>
                      <div className="mt-1 space-y-0.5 text-sm text-[#737373]">
                        {req.status === "checked_out" && req.delivered_at ? (
                          <>
                            <p>
                              Had it: <ElapsedTimer startIso={req.delivered_at} />
                            </p>
                            <p>Delivered at {formatTimestamp(req.delivered_at)}</p>
                          </>
                        ) : req.status === "in_transit" && req.delivering_at ? (
                          <>
                            <p>
                              In transit: <ElapsedTimer startIso={req.delivering_at} />
                            </p>
                            <p>Picked up at {formatTimestamp(req.delivering_at)}</p>
                          </>
                        ) : (
                          <p>
                            Waiting: <ElapsedTimer startIso={req.requested_at} />
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                    {req.status === "checked_out" && (
                      <button
                        onClick={() => handleReturnKey(req.id)}
                        className="min-h-[44px] rounded-xl bg-[#C69632] px-5 py-2.5 font-bold text-black shadow-sm transition hover:bg-[#b8862b] active:scale-[0.98]"
                      >
                        Return Key
                      </button>
                    )}
                    {(req.status === "requested" || req.status === "in_transit") && (
                      <button
                        onClick={() => handleCancelRequest(req.id)}
                        className="min-h-[44px] rounded-xl border-2 border-[#404040] px-4 py-2.5 font-semibold text-[#a3a3a3] transition hover:bg-[#262626] active:scale-[0.98]"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <p className="text-[#a3a3a3]">Select your name to see your requests.</p>
        )}

      </div>
    </div>
  );
}
