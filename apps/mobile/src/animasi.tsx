/// <reference types="expo/types" />
import LottieView, { type LottieViewProps } from "lottie-react-native";
import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { gantiWarnaPot, WARNA_POT } from "../assets/animasi/warnaPot";

const files = require.context("../assets/animasi", false, /\.json$/);
export const ANIMASI = files.keys().map((key) => key.slice(2, -5));
export type Pot = keyof typeof WARNA_POT;
export { WARNA_POT };

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

type Props = Pick<LottieViewProps, "onAnimationFinish" | "onAnimationFailure" | "onAnimationLoaded"> & {
  id: string;
  pot: Pot;
  size: number;
  loop?: boolean;
};

/** Satu animasi maskot. Saat animasi perangkat dikurangi, pemanggil memilih `diam-N` dan yang tampil frame pertama. */
export function Animasi({ id, pot, size, loop = false, ...events }: Props) {
  const reduced = useReducedMotion();
  const source = useMemo(() => gantiWarnaPot(files(`./${id}.json`), WARNA_POT[pot]), [id, pot]);
  return (
    <LottieView
      key={`${id}|${pot}|${reduced}`}
      source={source}
      autoPlay={!reduced}
      progress={reduced ? 0 : undefined}
      loop={loop && !reduced}
      style={{ width: size, height: size }}
      {...events}
    />
  );
}
