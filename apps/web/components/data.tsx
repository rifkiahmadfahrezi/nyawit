"use client";

import { type AppData, type Store, type StoreState, createStore, treeSummary } from "@nyawit/data";
import { type ReactNode, createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Animasi } from "@/components/sawit";
import { supabaseBrowser } from "@/lib/supabase-browser";

const Context = createContext<(StoreState & Store["actions"]) | null>(null);

export function useData() {
  const store = useContext(Context);
  if (!store) throw new Error("useData dipakai di luar DataProvider");
  return store;
}

export function DataProvider({ initial, children }: { initial: AppData; children: ReactNode }) {
  const [store] = useState(() =>
    createStore({ db: supabaseBrowser(), initial, uuid: () => crypto.randomUUID(), storage: () => localStorage }),
  );
  const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);
  const value = useMemo(() => ({ ...state, ...store.actions }), [state, store]);
  const { message, profile } = state;

  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && void store.actions.reload();
    document.addEventListener("visibilitychange", onVisible);
    const stop = store.start();
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      stop();
    };
  }, [store]);

  return (
    <Context.Provider value={value}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-28 z-[60] flex justify-center lg:bottom-8">
        {message && (
          <p
            key={message.key}
            className="flex max-w-md animate-in items-center gap-3 rounded-card border bg-card px-5 py-3 font-semibold shadow-lg fade-in-0 slide-in-from-bottom-4"
          >
            {message.animation && <Animasi id={message.animation} pot={profile.pot} className="-my-1 size-16 shrink-0" />}
            {message.text}
          </p>
        )}
      </div>
    </Context.Provider>
  );
}

/** Ringkasan pohon dan hari ini, dipakai kartu pohon di beberapa layar. */
export function useTree() {
  const { habits, logs, today, profile } = useData();
  return useMemo(() => treeSummary({ habits, logs, today, profile }), [habits, logs, today, profile]);
}
