import { type AppData, type Store, type StoreState, createStore, treeSummary } from "@nyawit/data";
import { randomUUID } from "expo-crypto";
import { type ReactNode, createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AppState, View } from "react-native";
import { Animasi } from "./sawit";
import { supabase } from "./supabase";
import { useTheme } from "./theme";
import { Txt } from "./ui";

const Context = createContext<(StoreState & Store["actions"]) | null>(null);

export function useData() {
  const store = useContext(Context);
  if (!store) throw new Error("useData dipakai di luar DataProvider");
  return store;
}

export function DataProvider({ initial, children }: { initial: AppData; children: ReactNode }) {
  const theme = useTheme();
  const [store] = useState(() => createStore({ db: supabase, initial, uuid: randomUUID, storage: () => localStorage }));
  const state = useSyncExternalStore(store.subscribe, store.getState);
  const value = useMemo(() => ({ ...state, ...store.actions }), [state, store]);
  const { message, profile } = state;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => next === "active" && void store.actions.reload());
    const stop = store.start();
    return () => {
      subscription.remove();
      stop();
    };
  }, [store]);

  return (
    <Context.Provider value={value}>
      {children}
      <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: "absolute", left: 16, right: 16, bottom: 120, alignItems: "center" }}>
        {message && (
          <View
            key={message.key}
            style={{
              flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 12,
              borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, elevation: 6,
            }}
          >
            {message.animation && <Animasi id={message.animation} pot={profile.pot} size={56} />}
            <Txt style={{ flexShrink: 1, fontWeight: 600 }}>{message.text}</Txt>
          </View>
        )}
      </View>
    </Context.Provider>
  );
}

/** Ringkasan pohon dan hari ini. */
export function useTree() {
  const { habits, logs, today, profile } = useData();
  return useMemo(() => treeSummary({ habits, logs, today, profile }), [habits, logs, today, profile]);
}
