/// <reference types="expo/types" />
import type { Pot } from "@nyawit/data";
import LottieView from "lottie-react-native";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";
import { gantiWarnaPot, WARNA_POT } from "../assets/animasi/warnaPot";

const files = require.context("../assets/animasi", false, /\.json$/);

let reducedMotion = false;
const useReducedMotion = () =>
  useSyncExternalStore(
    (notify) => {
      const update = (value: boolean) => {
        reducedMotion = value;
        notify();
      };
      void AccessibilityInfo.isReduceMotionEnabled().then(update);
      const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", update);
      return () => subscription.remove();
    },
    () => reducedMotion,
  );

type AnimasiProps = { id: string; pot: Pot; size: number; loop?: boolean; onEnd?: () => void };

/** Satu animasi maskot. `onEnd` dipanggil setelah animasi sekali putar selesai. */
export function Animasi({ id, pot, size, loop = false, onEnd }: AnimasiProps) {
  const reduced = useReducedMotion();
  const current = `${id}|${pot}|${loop}|${reduced}`;
  // Animasi yang baru dimuat sempat kosong beberapa frame, jadi yang lama tetap tampil sampai yang baru siap.
  const [shown, setShown] = useState({ name: current, id, pot, loop });
  const layers = shown.name === current ? [shown] : [shown, { name: current, id, pot, loop }];
  return (
    <View style={{ width: size, height: size }} importantForAccessibility="no-hide-descendants">
      {layers.map((layer) => (
        <Layer
          key={layer.name}
          id={layer.id}
          pot={layer.pot}
          loop={layer.loop}
          size={size}
          reduced={reduced}
          hidden={layer.name !== shown.name}
          onLoaded={() => setShown(layer)}
          onEnd={layer.name === current ? onEnd : undefined}
        />
      ))}
    </View>
  );
}

function Layer({ id, pot, size, loop, reduced, hidden, onLoaded, onEnd }: AnimasiProps & { reduced: boolean; hidden: boolean; onLoaded: () => void }) {
  const source = useMemo(() => gantiWarnaPot(files(`./${id}.json`), WARNA_POT[pot]), [id, pot]);
  return (
    <LottieView
      source={source}
      autoPlay={!reduced}
      progress={reduced ? 0 : undefined}
      loop={loop && !reduced}
      onAnimationLoaded={hidden ? onLoaded : undefined}
      onAnimationFinish={(cancelled) => {
        if (!cancelled) onEnd?.();
      }}
      style={{ position: "absolute", width: size, height: size, opacity: hidden ? 0 : 1 }}
    />
  );
}

type SawitProps = {
  stage: number;
  pot: Pot;
  size: number;
  mood?: "diam" | "menunggu" | "merayakan";
  /** Jumlah habit tercapai hari ini. Animasi check-in diputar saat angkanya naik. */
  reached?: number;
  label: string;
  /** Ketukan dihitung untuk easter egg. Matikan kalau pohon ada di dalam tombol lain. */
  tappable?: boolean;
};

export function Sawit({ stage, pot, size, mood = "diam", reached = 0, label, tappable = false }: SawitProps) {
  const [moment, setMoment] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const before = useRef({ stage, reached });
  const taps = useRef<number[]>([]);
  const visitor = useRef(0);

  useEffect(() => {
    const last = before.current;
    before.current = { stage, reached };
    if (stage === last.stage + 1) setMoment(`tumbuh-${last.stage}`);
    else if (reached > last.reached) setMoment(`check-in-${stage}`);
  }, [stage, reached]);

  function tap() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2000), now];
    if (stage !== 7 || moment || taps.current.length < 5) return;
    taps.current = [];
    setMoment(["easter-egg-gembul", "easter-egg-luwak"][visitor.current++ % 2]!);
  }

  const active = reduced ? null : moment;
  const tree = (
    <Animasi id={active ?? `${reduced ? "diam" : mood}-${stage}`} pot={pot} size={size} loop={!active} onEnd={active ? () => setMoment(null) : undefined} />
  );
  return tappable ? (
    <Pressable accessible accessibilityRole="image" accessibilityLabel={label} onPressIn={tap}>
      {tree}
    </Pressable>
  ) : (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      {tree}
    </View>
  );
}
