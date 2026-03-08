"use client";

import { useActiveRequests } from "@/lib/useRequests";

export function KeyStats() {
  const { requests, loading } = useActiveRequests();
  const checkedOut = requests.filter((r) => r.status === "checked_out");
  const outstanding = requests.filter(
    (r) => r.status === "requested" || r.status === "in_transit"
  );

  if (loading) {
    return (
      <div className="flex justify-center gap-8 sm:gap-12 py-6">
        <div className="text-center">
          <div className="h-14 w-16 mx-auto bg-[#1a1a1a] rounded-lg flex items-center justify-center border border-[#262626]">
            <div className="h-1 w-8 bg-[#262626] rounded-full animate-pulse" />
          </div>
          <div className="h-3 w-20 mx-auto mt-2 bg-[#1a1a1a] rounded animate-pulse" />
        </div>
        <div className="text-center">
          <div className="h-14 w-16 mx-auto bg-[#1a1a1a] rounded-lg flex items-center justify-center border border-[#262626]">
            <div className="h-1 w-8 bg-[#262626] rounded-full animate-pulse" />
          </div>
          <div className="h-3 w-24 mx-auto mt-2 bg-[#1a1a1a] rounded animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center gap-8 sm:gap-12 py-4">
      <div className="text-center">
        <p className="text-4xl sm:text-5xl font-extrabold text-[#E31E24] tabular-nums">
          {checkedOut.length}
        </p>
        <p className="text-sm text-[#a3a3a3] mt-1">Keys checked out</p>
      </div>
      <div className="text-center">
        <p className="text-4xl sm:text-5xl font-extrabold text-[#C69632] tabular-nums">
          {outstanding.length}
        </p>
        <p className="text-sm text-[#a3a3a3] mt-1">Keys requested by tech</p>
      </div>
    </div>
  );
}
