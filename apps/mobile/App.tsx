import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ANIMASI, Animasi, type Pot, useReducedMotion, WARNA_POT } from "./src/animasi";

const POTS = Object.keys(WARNA_POT) as Pot[];

// Layar uji animasi di HP asli, langkah pertama Fase 3. Diganti layar aplikasi setelah lolos.
export default function App() {
  const reduced = useReducedMotion();
  const [id, setId] = useState("diam-1");
  const [pot, setPot] = useState<Pot>("kuning");
  const [tour, setTour] = useState(false);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [failed, setFailed] = useState<Record<string, string>>({});

  function next() {
    const i = ANIMASI.indexOf(id) + 1;
    if (i < ANIMASI.length) setId(ANIMASI[i]!);
    else setTour(false);
  }

  // Animasi yang gagal dimuat tidak pernah selesai, jadi uji semua harus tetap maju.
  useEffect(() => {
    if (!tour || !(id in failed)) return;
    const timer = setTimeout(next, 500);
    return () => clearTimeout(timer);
  }, [tour, id, failed]);

  function startTour() {
    setLoaded([]);
    setFailed({});
    setId(ANIMASI[0]!);
    setTour(true);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.stage}>
        <Animasi
          key={`${tour}`}
          id={id}
          pot={pot}
          size={260}
          loop={!tour}
          onAnimationLoaded={() => setLoaded((all) => (all.includes(id) ? all : [...all, id]))}
          onAnimationFailure={(error) => setFailed((all) => ({ ...all, [id]: error }))}
          onAnimationFinish={(cancelled) => {
            if (tour && !cancelled) next();
          }}
        />
        <Text style={styles.title}>{id}</Text>
        <Text style={styles.text}>
          Termuat {loaded.length}/{ANIMASI.length} · Gagal {Object.keys(failed).length}
          {reduced ? " · Animasi perangkat dimatikan" : ""}
        </Text>
        {Object.entries(failed).map(([name, error]) => (
          <Text key={name} style={styles.text}>{name}: {error}</Text>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.chips}>
        <Chip label={tour ? "Berhenti" : "Putar semua"} on={tour} onPress={() => (tour ? setTour(false) : startTour())} />
        {POTS.map((name) => (
          <Chip key={name} label={`Pot ${name}`} on={pot === name} onPress={() => setPot(name)} />
        ))}
        {ANIMASI.map((name) => (
          <Chip key={name} label={name} on={id === name} onPress={() => { setTour(false); setId(name); }} />
        ))}
      </ScrollView>
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[styles.chip, on && styles.chipOn]}>
      <Text style={on ? styles.chipTextOn : styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8F7EF", paddingTop: 48 },
  stage: { alignItems: "center", padding: 12, gap: 4 },
  title: { fontSize: 20, fontWeight: "700", color: "#22301F" },
  text: { fontSize: 14, color: "#22301F" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 16, paddingBottom: 64 },
  chip: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: "#CFE0C9", backgroundColor: "#FFFFFF" },
  chipOn: { backgroundColor: "#2F6B3D", borderColor: "#2F6B3D" },
  chipTextOn: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
});
