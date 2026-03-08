"use client";

import { useState, useEffect, useCallback } from "react";
import type { KeyRequest } from "./types";

const POLL_INTERVAL = 3000; // 3 seconds

export function useActiveRequests(mechanicFilter?: string) {
  const [requests, setRequests] = useState<KeyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    try {
      const url = new URL("/api/requests", window.location.origin);
      url.searchParams.set("status", "active");
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch");
      const data = (await res.json()) as KeyRequest[];
      setRequests(
        mechanicFilter
          ? data.filter(
              (r) =>
                r.mechanic_name.toLowerCase() === mechanicFilter.toLowerCase()
            )
          : data
      );
      setError(null);
    } catch (err) {
      setError("Could not load requests");
    } finally {
      setLoading(false);
    }
  }, [mechanicFilter]);

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchRequests]);

  return { requests, loading, error, refetch: fetchRequests };
}
