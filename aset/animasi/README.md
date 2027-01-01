# Animasi NYAWIT

39 animasi Lottie, 200 x 200, 60 fps, latar transparan.

| Nama | Putar | Dipakai saat |
| --- | --- | --- |
| `diam-1` sampai `diam-7` | loop | Keadaan biasa |
| `check-in-1` sampai `check-in-7` | sekali | Habit dicentang |
| `merayakan-1` sampai `merayakan-7` | loop | Semua habit hari ini selesai |
| `menunggu-1` sampai `menunggu-7` | loop | Konsistensi turun |
| `tumbuh-1` sampai `tumbuh-6` | sekali | Naik dari tahap N ke N+1 |
| `easter-egg-gembul` | sekali, 8 detik | Mas Gembul memetik dan makan buah, rahasia di tahap 7 |
| `easter-egg-luwak` | sekali, 8 detik | Rahasia di tahap 7, misalnya saat pohon diketuk 5 kali dengan cepat |
| `hari-bebas` | sekali | Token didapat atau dipakai |
| `offline` | loop | Check-in masih di antrean |
| `sinkron` | sekali | Antrean sudah terkirim |

Angka adalah tahap pohon: 1 bibit, 2 kecambah, 3 pohon muda, 4 berbuah, 5 rimbun, 6 dewasa, 7 sawit besar. Di tahap 7 pohon sudah pindah ke bedeng, dan warna pot dipakai untuk tepi bedengnya. `check-in-N` berakhir di pose awal `diam-N`, dan `tumbuh-N` berakhir di pose awal `diam-(N+1)`, jadi perpindahannya mulus. Kedua `easter-egg` mulai dan berakhir di pose awal `diam-7`.

## Web

Satu file `.lottie` per warna pot, masing-masing berisi 39 animasi.

```tsx
import { useState } from "react";
import { DotLottieReact, type DotLottie } from "@lottiefiles/dotlottie-react";

export function Sawit({ tahap, pot }: { tahap: number; pot: string }) {
  const [player, setPlayer] = useState<DotLottie | null>(null);
  return (
    <button onClick={() => player?.loadAnimation(`merayakan-${tahap}`)}>
      <DotLottieReact src={`/nyawit-${pot}.lottie`} animationId={`diam-${tahap}`}
        loop autoplay dotLottieRefCallback={setPlayer} />
    </button>
  );
}
```

## Android (React Native)

Pakai file di folder `json` dengan `lottie-react-native`.

```tsx
import { useMemo } from "react";
import LottieView from "lottie-react-native";
import checkIn3 from "./json/check-in-3.json";
import { gantiWarnaPot, WARNA_POT } from "./warnaPot";

export function CheckIn({ onSelesai }: { onSelesai: () => void }) {
  const source = useMemo(() => gantiWarnaPot(checkIn3, WARNA_POT.biru), []);
  return <LottieView source={source} autoPlay loop={false}
    onAnimationFinish={onSelesai} style={{ width: 240, height: 240 }} />;
}
```

Kalau pengguna mematikan animasi di HP, tampilkan frame pertama `diam-N` tanpa autoplay.
