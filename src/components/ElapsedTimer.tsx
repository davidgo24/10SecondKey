"use client";

import { useState, useEffect } from "react";
import { formatElapsed } from "@/lib/formatTime";

interface ElapsedTimerProps {
  startIso: string;
  className?: string;
}

export function ElapsedTimer({ startIso, className = "" }: ElapsedTimerProps) {
  const [elapsed, setElapsed] = useState(formatElapsed(startIso));

  useEffect(() => {
    setElapsed(formatElapsed(startIso));
    const interval = setInterval(() => {
      setElapsed(formatElapsed(startIso));
    }, 1000);
    return () => clearInterval(interval);
  }, [startIso]);

  return <span className={className}>{elapsed}</span>;
}
