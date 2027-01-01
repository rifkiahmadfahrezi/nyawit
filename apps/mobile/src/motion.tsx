import { type ComponentProps, type ComponentRef, type ReactNode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, type StyleProp, type View, type ViewProps, type ViewStyle, useAnimatedValue } from "react-native";

// Setelan "hapus animasi" di HP. Semua gerakan di file ini dan animasi maskot mengikutinya.
let reduced = false;
const listeners = new Set<() => void>();
const update = (value: boolean) => {
  reduced = value;
  for (const listener of listeners) listener();
};
void AccessibilityInfo.isReduceMotionEnabled().then(update);
AccessibilityInfo.addEventListener("reduceMotionChanged", update);

export const useReducedMotion = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => reduced,
  );

/** Menggerakkan nilai ke `to`. `spring` sedikit memantul, selain itu melambat di akhir. */
export function animate(value: Animated.Value, to: number, { duration = 220, spring = false, done }: { duration?: number; spring?: boolean; done?: () => void } = {}) {
  if (reduced) {
    value.setValue(to);
    done?.();
    return;
  }
  const motion = spring
    ? Animated.spring(value, { toValue: to, speed: 24, bounciness: 9, useNativeDriver: true })
    : Animated.timing(value, { toValue: to, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true });
  motion.start(({ finished }) => finished && done?.());
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
type TapProps = Omit<ComponentProps<typeof Pressable>, "style" | "children"> & { style?: StyleProp<ViewStyle>; children?: ReactNode };

/** Pressable yang mengecil sedikit saat ditekan. */
export function Tap({ style, onPressIn, onPressOut, ...props }: TapProps) {
  const scale = useAnimatedValue(1);
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(event) => {
        if (!reduced) animate(scale, 0.96, { duration: 90 });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animate(scale, 1, { spring: true });
        onPressOut?.(event);
      }}
      style={[style, { transform: [{ scale }] }]}
    />
  );
}

/** Muncul pelan saat dipasang. `x` dan `y` adalah arah datangnya. Beri `key` baru untuk mengulang. */
export function FadeIn({ x = 0, y = 8, style, ...props }: ViewProps & { x?: number; y?: number }) {
  const progress = useAnimatedValue(0);
  useEffect(() => animate(progress, 1, { duration: 240 }), [progress]);
  const from = (distance: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  return <Animated.View {...props} style={[style, { opacity: progress, transform: [{ translateX: from(x) }, { translateY: from(y) }] }]} />;
}

/** Membesar dengan pantulan saat dipasang. `still` untuk isi yang sudah ada sejak layar dibuka. */
export function Pop({ still = false, style, ...props }: ViewProps & { still?: boolean }) {
  const scale = useAnimatedValue(still ? 1 : 0.4);
  useEffect(() => animate(scale, 1, { spring: true }), [scale]);
  return <Animated.View {...props} style={[style, { transform: [{ scale }] }]} />;
}

/** Berdenyut sekali setiap `value` berubah. */
export function Bump({ value, style, ...props }: ViewProps & { value: number }) {
  const scale = useAnimatedValue(1);
  const last = useRef(value);
  useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    animate(scale, 1.14, { duration: 110, done: () => animate(scale, 1, { spring: true }) });
  }, [value, scale]);
  return <Animated.View {...props} style={[style, { transform: [{ scale }] }]} />;
}

/** Opasitas yang mengikuti `visible`, untuk latar yang berganti warna. */
export function Fade({ visible, style, ...props }: ViewProps & { visible: boolean }) {
  const opacity = useAnimatedValue(visible ? 1 : 0);
  useEffect(() => animate(opacity, visible ? 1 : 0), [visible, opacity]);
  return <Animated.View pointerEvents="none" {...props} style={[style, { opacity }]} />;
}

/** Isi batang atau pilihan yang bergeser ke `position`, 0 sampai 1 dari `range` piksel. */
export function Slide({ position, range, style }: { position: number; range: number; style?: StyleProp<ViewStyle> }) {
  const progress = useAnimatedValue(position);
  useEffect(() => animate(progress, position, { duration: 320 }), [position, progress]);
  return <Animated.View style={[style, { transform: [{ translateX: Animated.multiply(progress, range) }] }]} />;
}

/** Baris daftar yang bergeser ke tempat barunya saat urutan berubah. */
export function Reflow(props: ViewProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const top = useRef<number | null>(null);
  const [offset, setOffset] = useState(() => new Animated.Value(0));
  useLayoutEffect(() => {
    const next = ref.current?.offsetTop ?? 0;
    // Nilai baru, bukan `setValue`: jarak awalnya ikut render yang sama, jadi baris tidak sempat meloncat.
    if (top.current !== null && top.current !== next) setOffset(new Animated.Value(top.current - next));
    top.current = next;
  });
  useEffect(() => animate(offset, 0, { duration: 260 }), [offset]);
  return <Animated.View ref={ref} {...props} style={{ transform: [{ translateY: offset }] }} />;
}

/** Buka dan tutup Sheet dengan gerakan. Panggil `close` dari tombol di dalamnya, bukan `onClose` langsung. */
export function useSheet(onClose: () => void) {
  const progress = useAnimatedValue(0);
  const closing = useRef(false);
  return {
    progress,
    /** `false` kalau sudah sedang menutup, supaya ketukan ganda tidak menyimpan dua kali. */
    close: () => {
      if (closing.current) return false;
      closing.current = true;
      animate(progress, 0, { duration: 180, done: onClose });
      return true;
    },
  };
}

/** Nilai terakhir tetap ada selama animasi keluarnya jalan. */
export function usePresence<T>(value: T | null) {
  const [shown, setShown] = useState(value);
  const progress = useAnimatedValue(0);
  if (value !== null && value !== shown) setShown(value);
  useEffect(() => {
    if (value !== null) animate(progress, 1);
    else animate(progress, 0, { duration: 180, done: () => setShown(null) });
  }, [value, progress]);
  return { shown, progress };
}
