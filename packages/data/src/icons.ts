import {
  Archive02Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Book02Icon,
  CalendarCheckIcon,
  Cancel01Icon,
  Clock01Icon,
  Coffee02Icon,
  DropletIcon,
  Dumbbell01Icon,
  FavouriteIcon,
  FireIcon,
  Leaf01Icon,
  LeftToRightListBulletIcon,
  Moon02Icon,
  Notification03Icon,
  PencilEdit02Icon,
  PlayIcon,
  PlusSignIcon,
  SlidersHorizontalIcon,
  SnowIcon,
  StopIcon,
  Sun03Icon,
  Tick02Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";

/** Ikon aplikasi. Datanya dirender `@hugeicons/react` di web dan `@hugeicons/react-native` di Android. */
export const ICONS = {
  drop: DropletIcon,
  book: Book02Icon,
  dumbbell: Dumbbell01Icon,
  moon: Moon02Icon,
  sun: Sun03Icon,
  leaf: Leaf01Icon,
  pencil: PencilEdit02Icon,
  clock: Clock01Icon,
  heart: FavouriteIcon,
  cup: Coffee02Icon,
  bell: Notification03Icon,
  flame: FireIcon,
  check: Tick02Icon,
  plus: PlusSignIcon,
  close: Cancel01Icon,
  play: PlayIcon,
  stop: StopIcon,
  left: ArrowLeft01Icon,
  right: ArrowRight01Icon,
  up: ArrowUp01Icon,
  down: ArrowDown01Icon,
  snow: SnowIcon,
  today: CalendarCheckIcon,
  list: LeftToRightListBulletIcon,
  settings: SlidersHorizontalIcon,
  archive: Archive02Icon,
  export: Upload04Icon,
} as const;

export type IconName = keyof typeof ICONS;

export const HABIT_ICONS = {
  drop: "Tetes air", book: "Buku", dumbbell: "Barbel", moon: "Bulan", sun: "Matahari", leaf: "Daun",
  pencil: "Pensil", clock: "Jam", heart: "Hati", cup: "Cangkir", bell: "Lonceng", flame: "Api",
} as const satisfies Partial<Record<IconName, string>>;

export const TONES = ["hijau", "biru", "kuning", "merah", "ungu"] as const;
