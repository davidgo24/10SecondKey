"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { useActiveRequests } from "@/lib/useRequests";
import { ElapsedTimer } from "@/components/ElapsedTimer";
import { formatTimestamp } from "@/lib/formatTime";
import type { KeyRequest } from "@/lib/types";

type Status = "requested" | "in_transit" | "checked_out";

const COLUMNS: { status: Status; label: string; bg: string; accent: string }[] = [
  { status: "requested", label: "Requested", bg: "bg-[#1a1a1a]", accent: "border-[#404040]" },
  { status: "in_transit", label: "In Transit", bg: "bg-[#1a1510]", accent: "border-[#C69632]" },
  { status: "checked_out", label: "Checked Out", bg: "bg-[#1a0a0a]", accent: "border-[#E31E24]" },
];

function filterBySearch(requests: KeyRequest[], search: string): KeyRequest[] {
  if (!search.trim()) return requests;
  const q = search.trim().toLowerCase();
  return requests.filter(
    (r) =>
      r.vehicle_label.toLowerCase().includes(q) ||
      r.mechanic_name.toLowerCase().includes(q)
  );
}

type Tab = "dispatch" | "checked_out";

export default function BoardPage() {
  const [tab, setTab] = useState<Tab>("dispatch");
  const [search, setSearch] = useState("");
  const { requests, loading, refetch } = useActiveRequests();
  const filteredRequests = useMemo(() => filterBySearch(requests, search), [requests, search]);
  const checkedOutOnly = useMemo(
    () => filteredRequests.filter((r) => r.status === "checked_out"),
    [filteredRequests]
  );

  async function handleStatusChange(id: number, nextStatus: Status | "returned" | "cancelled") {
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed");
      refetch();
    } catch (err) {
      console.error(err);
    }
  }

  function getTimerStart(req: KeyRequest): string {
    if (req.status === "checked_out" && req.delivered_at) return req.delivered_at;
    if (req.status === "in_transit" && req.delivering_at) return req.delivering_at;
    return req.requested_at;
  }
  function getTimerLabel(req: KeyRequest): string {
    if (req.status === "checked_out") return "Checked out:";
    if (req.status === "in_transit") return "In transit:";
    return "Waiting:";
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-[#0a0a0a] pt-[env(safe-area-inset-top)]">
      <header className="flex shrink-0 flex-col gap-3 bg-[#141414] px-4 sm:px-6 py-4 border-b border-[#262626]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl sm:text-2xl font-bold text-white">10SecondKey Dispatch</h1>
          <nav className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm shrink-0">
            <Link href="/" className="text-[#a3a3a3] hover:text-white transition">
              ← Home
            </Link>
            <span className="text-[#525252]">|</span>
            <Link href="/technician" className="text-[#a3a3a3] hover:text-white transition">
              Technician
            </Link>
            <span className="text-[#525252]">|</span>
            <Link href="/history" className="text-[#a3a3a3] hover:text-white transition">
              Key Log
            </Link>
          </nav>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setTab("dispatch")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === "dispatch"
                ? "bg-[#E31E24] text-white"
                : "bg-[#1a1a1a] text-[#a3a3a3] hover:text-white border border-[#404040]"
            }`}
          >
            Dispatch
          </button>
          <button
            onClick={() => setTab("checked_out")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === "checked_out"
                ? "bg-[#E31E24] text-white"
                : "bg-[#1a1a1a] text-[#a3a3a3] hover:text-white border border-[#404040]"
            }`}
          >
            Checked Out ({checkedOutOnly.length})
          </button>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vehicle or technician..."
          className="w-full max-w-md rounded-lg border-2 border-[#404040] bg-[#1a1a1a] px-4 py-2.5 text-white placeholder-[#525252] focus:border-[#E31E24] focus:outline-none transition"
        />
      </header>

      <main className="flex flex-1 overflow-auto p-3 sm:p-4">
        {tab === "checked_out" ? (
          <div className="w-full max-w-2xl mx-auto space-y-3">
            <h2 className="text-lg font-bold text-white mb-2">
              Who has keys ({checkedOutOnly.length})
            </h2>
            {loading ? (
              <p className="text-[#a3a3a3]">Loading...</p>
            ) : checkedOutOnly.length === 0 ? (
              <p className="rounded-xl bg-[#1a1a1a] border border-[#262626] p-8 text-center text-[#525252]">
                No keys checked out
              </p>
            ) : (
              checkedOutOnly.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-2 rounded-xl border-2 border-[#262626] bg-[#0a0a0a] p-4 sm:p-5 shadow-md"
                >
                  <p className="text-2xl font-bold text-white break-words">
                    {req.vehicle_label}
                  </p>
                  <p className="text-lg text-[#a3a3a3] break-words">{req.mechanic_name}</p>
                  <div className="space-y-0.5 text-sm text-[#737373]">
                    <p>
                      Had it: <ElapsedTimer startIso={req.delivered_at ?? req.requested_at} />
                    </p>
                    {req.delivered_at && (
                      <p>Delivered at {formatTimestamp(req.delivered_at)}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleStatusChange(req.id, "returned")}
                    className="mt-2 w-full min-h-[44px] rounded-xl bg-[#22c55e] py-3.5 font-bold text-black shadow transition hover:bg-[#16a34a] active:scale-[0.98]"
                  >
                    Key Returned
                  </button>
                </div>
              ))
            )}
          </div>
        ) : (
        <div className="flex flex-1 gap-3 sm:gap-4 flex-nowrap min-w-0">
        {COLUMNS.map((col) => {
          const columnRequests = filteredRequests.filter((r) => r.status === col.status);
          return (
            <div
              key={col.status}
              className={`flex min-w-[260px] sm:min-w-[280px] flex-1 flex-shrink-0 flex-col rounded-xl sm:rounded-2xl border-4 ${col.accent} ${col.bg} p-4 sm:p-5 shadow-inner`}
            >
              <h2 className="mb-4 text-xl font-bold text-white">
                {col.label}
              </h2>
              <div className="flex flex-1 flex-col gap-3 overflow-auto">
                {loading ? (
                  <p className="text-[#a3a3a3]">Loading...</p>
                ) : columnRequests.length === 0 ? (
                  <p className="py-8 text-center text-[#525252]">None</p>
                ) : (
                  columnRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col gap-2 rounded-xl border-2 border-[#262626] bg-[#0a0a0a] p-4 sm:p-5 shadow-md transition hover:border-[#404040]"
                    >
                      <p className="text-2xl font-bold text-white break-words">
                        {req.vehicle_label}
                      </p>
                      <p className="text-lg text-[#a3a3a3] break-words" title={req.mechanic_name}>
                        {req.mechanic_name}
                      </p>
                      <div className="space-y-0.5 text-sm text-[#737373]">
                        <p>
                          {getTimerLabel(req)}{" "}
                          <ElapsedTimer startIso={getTimerStart(req)} />
                        </p>
                        {req.status === "checked_out" && req.delivered_at && (
                          <p>Delivered at {formatTimestamp(req.delivered_at)}</p>
                        )}
                        {req.status === "in_transit" && req.delivering_at && (
                          <p>Picked up at {formatTimestamp(req.delivering_at)}</p>
                        )}
                      </div>
                      <div className="mt-2 flex flex-col gap-2">
                        {col.status === "requested" && (
                          <>
                            <button
                              onClick={() => handleStatusChange(req.id, "in_transit")}
                              className="w-full min-h-[44px] rounded-xl bg-[#E31E24] py-3.5 font-bold text-white shadow transition hover:bg-[#c4181e] active:scale-[0.98]"
                            >
                              Delivering
                            </button>
                            <button
                              onClick={() => handleStatusChange(req.id, "cancelled")}
                              className="w-full min-h-[44px] rounded-xl border-2 border-[#404040] bg-[#1a1a1a] py-2.5 font-semibold text-[#a3a3a3] transition hover:bg-[#262626] active:scale-[0.98]"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {col.status === "in_transit" && (
                          <>
                            <button
                              onClick={() => handleStatusChange(req.id, "checked_out")}
                              className="w-full min-h-[44px] rounded-xl bg-[#E31E24] py-3.5 font-bold text-white shadow transition hover:bg-[#c4181e] active:scale-[0.98]"
                            >
                              Delivered
                            </button>
                            <button
                              onClick={() => handleStatusChange(req.id, "cancelled")}
                              className="w-full min-h-[44px] rounded-xl border-2 border-[#404040] bg-[#1a1a1a] py-2.5 font-semibold text-[#a3a3a3] transition hover:bg-[#262626] active:scale-[0.98]"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {col.status === "checked_out" && (
                          <button
                            onClick={() => handleStatusChange(req.id, "returned")}
                            className="w-full min-h-[44px] rounded-xl bg-[#22c55e] py-3.5 font-bold text-black shadow transition hover:bg-[#16a34a] active:scale-[0.98]"
                          >
                            Key Returned
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
        </div>
        )}
      </main>
    </div>
  );
}
