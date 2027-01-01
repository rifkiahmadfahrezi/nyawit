import { HugeiconsIcon } from "@hugeicons/react-native";
import { HABIT_ICONS, type HabitRow, ICONS, type IconName, dayName } from "@nyawit/data";
import { router } from "expo-router";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";
import { Animated, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, type TextProps, View, type ScrollViewProps, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pop, Slide, Tap, animate, type useSheet } from "./motion";
import { useTheme, useTone } from "./theme";

const FONT = "Jakarta";

const SIZES = {
  display: { fontSize: 28, lineHeight: 34, fontWeight: 800 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: 700 },
  strong: { fontSize: 15, lineHeight: 20, fontWeight: 700 },
  body: { fontSize: 15, lineHeight: 22, fontWeight: 500 },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: 400 },
} as const;

export function Txt({ size = "body", color, style, ...props }: TextProps & { size?: keyof typeof SIZES; color?: string }) {
  const theme = useTheme();
  return <Text {...props} style={[{ fontFamily: FONT, color: color ?? theme.text }, SIZES[size], style]} />;
}

export function Icon({ name, color, size = 24, strokeWidth = 2 }: { name: IconName; color: string; size?: number; strokeWidth?: number }) {
  return <HugeiconsIcon icon={ICONS[name]} color={color} size={size} strokeWidth={strokeWidth} />;
}

/** Ikon habit di kotak berwarna. */
export function HabitIcon({ habit, size = 44 }: { habit: HabitRow; size?: number }) {
  const tone = useTone(habit.color);
  const icon = habit.icon && habit.icon in HABIT_ICONS ? (habit.icon as IconName) : "leaf";
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center", borderRadius: size * 0.32, backgroundColor: tone.bg }}>
      <Icon name={icon} color={tone.fg} size={size / 2} />
    </View>
  );
}

/** Tombol ikon tanpa teks, minimal 48 dp. */
export function IconButton({ icon, label, onPress, disabled = false, color }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; color?: string }) {
  const theme = useTheme();
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 24, opacity: disabled ? 0.35 : 1 }}
    >
      <Icon name={icon} color={color ?? theme.text} />
    </Tap>
  );
}

/** Judul layar dengan tombol kembali. */
export function BackHeader({ icon = "left", children, action }: { icon?: "left" | "close"; children: ReactNode; action?: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginHorizontal: -8 }}>
      <IconButton icon={icon} label={icon === "close" ? "Tutup" : "Kembali"} onPress={() => router.back()} />
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>{children}</View>
      {action}
    </View>
  );
}

/** Pilihan berdampingan. */
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void }) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const index = options.findIndex(([key]) => key === value);
  return (
    <View style={{ gap: 8 }}>
      <Txt size="strong">{label}</Txt>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        onLayout={(event) => setWidth((event.nativeEvent.layout.width - 8) / options.length)}
        style={{ flexDirection: "row", padding: 4, borderRadius: 12, backgroundColor: theme.track }}
      >
        {width > 0 && (
          <Slide position={index} range={width} style={{ position: "absolute", top: 4, bottom: 4, left: 4, width, borderRadius: 10, backgroundColor: theme.surface, elevation: 1 }} />
        )}
        {options.map(([key, text]) => (
          <Tap
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === key }}
            onPress={() => onChange(key)}
            style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", zIndex: 1 }}
          >
            <Txt style={{ fontWeight: value === key ? 700 : 600 }} color={value === key ? theme.text : theme.muted}>
              {text}
            </Txt>
          </Tap>
        ))}
      </View>
    </View>
  );
}

/** Isi layar yang bisa digulir. */
export function Screen({ contentContainerStyle, ...props }: ScrollViewProps) {
  const insets = useSafeAreaInsets();
  return (
    // Jarak atas ada di luar ScrollView, supaya isi yang digulir tidak menimpa jam di status bar.
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <ScrollView
        // Juga berlaku untuk Sheet di dalamnya: tanpa ini, ketukan pertama saat keyboard terbuka hanya menutup keyboard.
        keyboardShouldPersistTaps="handled"
        {...props}
        contentContainerStyle={[{ gap: 16, padding: 16, paddingBottom: insets.bottom + 24 }, contentContainerStyle]}
      />
    </View>
  );
}

export function Card({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ padding: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }, style]} />;
}

type ButtonProps = {
  label: string;
  /** Untuk pembaca layar, kalau `label` saja kurang jelas. */
  accessibilityLabel?: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost" | "danger";
  disabled?: boolean;
  icon?: IconName;
  /** Warna habit, menggantikan warna `variant`. */
  tone?: { fg: string; bg: string };
};

export function Button({ label, accessibilityLabel, onPress, variant = "primary", disabled = false, icon, tone }: ButtonProps) {
  const theme = useTheme();
  const color = tone ? tone.fg : variant === "primary" ? theme.onPrimary : variant === "danger" ? theme.danger : theme.primaryDark;
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        flexDirection: "row",
        gap: 8,
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: tone ? 24 : 12,
        borderWidth: variant === "outline" ? 1.5 : 0,
        borderColor: theme.primary,
        backgroundColor: tone ? tone.bg : variant === "primary" ? theme.primary : variant === "danger" ? theme.dangerTint : "transparent",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {icon && <Icon name={icon} color={color} size={20} />}
      <Txt size="strong" color={color} style={{ flexShrink: 1, textAlign: "center", fontVariant: ["tabular-nums"] }}>
        {label}
      </Txt>
    </Tap>
  );
}

export function Field({ label, hideLabel = false, error, style, ...props }: ComponentProps<typeof TextInput> & { label: string; hideLabel?: boolean; error?: string }) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      {!hideLabel && <Txt size="strong">{label}</Txt>}
      <TextInput
        {...props}
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={theme.muted}
        style={[
          {
            minHeight: 48, paddingHorizontal: 14, borderRadius: 12, borderWidth: focused ? 2 : 1.5,
            borderColor: error ? theme.danger : focused ? theme.primary : theme.ring, backgroundColor: theme.surface, color: theme.text,
            fontFamily: FONT, fontSize: 16, fontWeight: 500,
          },
          style,
        ]}
      />
      {error && <ErrorText>{error}</ErrorText>}
    </View>
  );
}

/** Pilihan cepat yang membungkus ke baris berikutnya. */
export function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Tap
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}
    >
      <Txt style={{ fontWeight: 600 }}>{label}</Txt>
    </Tap>
  );
}

/** Satu pilihan dari beberapa, selebar layar. */
export function RadioRow({ label, detail, checked, onPress }: { label: string; detail?: string; checked: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={{
        minHeight: 52, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16,
        borderWidth: 1.5, borderColor: checked ? theme.primary : theme.border, backgroundColor: checked ? theme.tint : theme.surface,
      }}
    >
      <View style={{ width: 22, height: 22, alignItems: "center", justifyContent: "center", borderRadius: 11, borderWidth: 2, borderColor: checked ? theme.primary : theme.ring }}>
        {checked && <Pop style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.primary }} />}
      </View>
      <View style={{ flex: 1 }}>
        <Txt size="strong">{label}</Txt>
        {detail && (
          <Txt size="caption" color={theme.muted}>
            {detail}
          </Txt>
        )}
      </View>
    </Tap>
  );
}

/** Tujuh lingkaran hari, 1 = Senin sampai 7 = Minggu. */
export function DayPicker({ value, onChange }: { value: number[]; onChange: (days: number[]) => void }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 }}>
      {[1, 2, 3, 4, 5, 6, 7].map((day) => {
        const checked = value.includes(day);
        return (
          <Tap
            key={day}
            accessibilityRole="checkbox"
            accessibilityLabel={dayName(day)}
            accessibilityState={{ checked }}
            onPress={() => onChange(checked ? value.filter((d) => d !== day) : [...value, day])}
            style={{
              width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, borderWidth: checked ? 2 : 1.5,
              borderColor: checked ? theme.primary : theme.border, backgroundColor: checked ? theme.tint : theme.surface,
            }}
          >
            <Txt size="caption" color={checked ? theme.primaryDark : theme.text} style={{ fontWeight: checked ? 700 : 500 }}>
              {dayName(day)}
            </Txt>
          </Tap>
        );
      })}
    </View>
  );
}

/** Baris selebar layar yang membuka layar atau setelan lain. */
export function LinkRow({ icon, label, detail, onPress }: { icon: IconName; label: string; detail?: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Tap
      accessibilityRole="link"
      onPress={onPress}
      style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}
    >
      <Icon name={icon} color={theme.muted} />
      <View style={{ flex: 1 }}>
        <Txt style={{ fontWeight: 600 }}>{label}</Txt>
        {detail && (
          <Txt size="caption" color={theme.muted}>
            {detail}
          </Txt>
        )}
      </View>
      <Icon name="right" color={theme.muted} size={20} />
    </Tap>
  );
}

export function ErrorText({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <Txt accessibilityLiveRegion="polite" size="caption" color={theme.danger}>
      {children}
    </Txt>
  );
}

export function Bar({ ratio, color, height = 6 }: { ratio: number; color: string; height?: number }) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ height, borderRadius: height, overflow: "hidden", backgroundColor: theme.track }}>
      {width > 0 && <Slide position={Math.min(1, ratio) - 1} range={width} style={{ height, borderRadius: height, backgroundColor: color }} />}
    </View>
  );
}

/** Lembar dari bawah layar. Fokus ke kolom isian lewat `onShow`, karena `autoFocus` di Modal tidak membuka keyboard.
 * Jeda 100 ms menunggu jendela Modal memegang fokus; lebih cepat dari itu keyboardnya tidak muncul. */
export function Sheet({ title, sheet, onShow, children }: { title: string; sheet: ReturnType<typeof useSheet>; onShow?: () => void; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { progress, close } = sheet;
  useEffect(() => animate(progress, 1, { duration: 260 }), [progress]);
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={() => void close()} onShow={() => void (onShow && setTimeout(onShow, 100))}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View style={{ position: "absolute", inset: 0, backgroundColor: "#00000080", opacity: progress }}>
          <Pressable accessibilityLabel="Tutup" onPress={close} style={{ flex: 1 }} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={{
            maxHeight: "90%", paddingTop: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: theme.surface,
            transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [480, 0] }) }], opacity: progress.interpolate({ inputRange: [0, 0.25], outputRange: [0, 1], extrapolate: "clamp" }),
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 8 }}>
            <Txt size="title" accessibilityRole="header" style={{ flex: 1 }}>
              {title}
            </Txt>
            <IconButton icon="close" label="Tutup" color={theme.muted} onPress={close} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, padding: 20, paddingTop: 8, paddingBottom: insets.bottom + 20 }}>
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
