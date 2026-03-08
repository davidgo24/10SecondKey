"use client";

import Link from "next/link";
import { useHistory } from "@/lib/useHistory";
import { formatLogTime } from "@/lib/formatTime";

export default function HistoryPage() {
  const { requests, loading } = useHistory();

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="border-b border-[#262626] bg-[#141414] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-bold text-white">Key Log</h1>
          <nav className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm min-h-[44px]">
            <Link href="/" className="text-[#a3a3a3] hover:text-white transition">
              ← Home
            </Link>
            <span className="text-[#525252]">|</span>
            <Link href="/board" className="text-[#a3a3a3] hover:text-white transition">
              Dispatch Board
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="overflow-hidden rounded-lg border border-[#262626] bg-[#1a1a1a] shadow-sm">
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full min-w-[480px] sm:min-w-[560px] font-mono text-sm">
              <thead>
                <tr className="border-b border-[#262626] bg-[#141414]">
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-[#a3a3a3]">Date</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-[#a3a3a3]">Vehicle</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-[#a3a3a3]">Technician</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-[#a3a3a3]">Out</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-[#a3a3a3]">In</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-[#a3a3a3]">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#a3a3a3]">
                      Loading...
                    </td>
                  </tr>
                ) : requests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#525252]">
                      No completed requests yet
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => {
                    const isCancelled = req.status === "cancelled";
                    const endTime = req.returned_at ?? req.cancelled_at;
                    return (
                      <tr
                        key={req.id}
                        className={`border-b border-[#262626] last:border-0 hover:bg-[#262626]/50 ${isCancelled ? "bg-[#1a0a0a]/50" : ""}`}
                      >
                        <td className="px-2 sm:px-4 py-2.5 text-[#a3a3a3]">
                          {formatLogTime(endTime)}
                        </td>
                        <td className="px-2 sm:px-4 py-2.5 font-medium text-white">
                          {req.vehicle_label}
                        </td>
                        <td className="px-2 sm:px-4 py-2.5 text-[#a3a3a3]">{req.mechanic_name}</td>
                        <td className="px-2 sm:px-4 py-2.5 text-[#a3a3a3]">
                          {formatLogTime(req.delivered_at)}
                        </td>
                        <td className="px-2 sm:px-4 py-2.5 text-[#a3a3a3]">
                          {isCancelled ? formatLogTime(req.cancelled_at ?? undefined) : formatLogTime(req.returned_at)}
                        </td>
                        <td className="px-2 sm:px-4 py-2.5">
                          {isCancelled ? (
                            <span className="text-[#C69632] font-medium">Cancelled</span>
                          ) : (
                            <span className="text-[#22c55e]">Returned</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-[#525252]">
          Most recent at top. Out = delivered. In = returned or cancelled.
        </p>
      </main>
    </div>
  );
}
