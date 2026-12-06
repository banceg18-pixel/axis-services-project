"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Live state shared between the duration step and the price summary, so the
// total and the end date update as soon as a duration is picked (before the
// step is submitted). The server still recomputes everything at quote time.

type Live = { days: number | null; setDays: (days: number) => void };

const LiveContext = createContext<Live>({ days: null, setDays: () => {} });

export function FunnelLiveProvider({ initialDays, children }: { initialDays: number | null; children: ReactNode }) {
  const [days, setDays] = useState<number | null>(initialDays);
  return <LiveContext.Provider value={{ days, setDays }}>{children}</LiveContext.Provider>;
}

export function useFunnelLive(): Live {
  return useContext(LiveContext);
}
