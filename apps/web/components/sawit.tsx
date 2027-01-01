"use client";

import { type DotLottie, DotLottieReact, setWasmUrl } from "@lottiefiles/dotlottie-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Pot } from "@nyawit/data";
import { cn } from "@/lib/utils";

setWasmUrl("/dotlottie-player.wasm"); // bawaannya dari CDN

const QUERY = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (notify) => {
      const media = matchMedia(QUERY);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => matchMedia(QUERY).matches,
    () => false,
  );

/** Satu animasi dari file maskot. `onEnd` dipanggil setelah animasi sekali putar selesai. */
export function Animasi({
  id,
  pot,
  loop = false,
  onEnd,
  className,
}: {
  id: string;
  pot: Pot;
  loop?: boolean;
  onEnd?: () => void;
  className?: string;
}) {
  const [player, setPlayer] = useState<DotLottie | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!player || !onEnd) return;
    player.addEventListener("complete", onEnd);
    return () => player.removeEventListener("complete", onEnd);
  }, [player, onEnd]);
  return (
    <DotLottieReact
      key={`${pot}|${id}|${reduced}`}
      src={`/animasi/nyawit-${pot}.lottie`}
      animationId={id}
      loop={loop && !reduced}
      autoplay={!reduced}
      dotLottieRefCallback={setPlayer}
      aria-hidden
      className={className}
    />
  );
}

type Props = {
  stage: number;
  pot: Pot;
  mood?: "diam" | "menunggu" | "merayakan";
  /** Jumlah habit tercapai hari ini. Animasi check-in diputar saat angkanya naik. */
  reached?: number;
  label: string;
  className?: string;
};

export function Sawit({ stage, pot, mood = "diam", reached = 0, label, className }: Props) {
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
  return (
    <span role="img" aria-label={label} onClick={tap} className={cn("block aspect-square select-none", className)}>
      <Animasi
        id={active ?? `${reduced ? "diam" : mood}-${stage}`}
        pot={pot}
        loop={!active}
        onEnd={active ? () => setMoment(null) : undefined}
        className="size-full"
      />
    </span>
  );
}
