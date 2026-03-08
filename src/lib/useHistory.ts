"use client";

import { useState, useEffect, useCallback } from "react";
import type { KeyRequest } from "./types";

const POLL_INTERVAL = 10000; // 10 seconds - history doesn't need to update as fast

export function useHistory(limit = 100) {
  const [requests, setRequests] = useState<KeyRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/requests?status=history");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = (await res.json()) as KeyRequest[];
      setRequests(data.slice(0, limit));
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchHistory]);

  return { requests, loading, refetch: fetchHistory };
}
