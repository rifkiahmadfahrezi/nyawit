import { HugeiconsIcon } from "@hugeicons/react-native";
import { HABIT_ICONS, type HabitRow, ICONS, type IconName } from "@nyawit/data";
import { router } from "expo-router";
import { type ComponentProps, type ReactNode, useState } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, type TextProps, View, type ScrollViewProps, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 24, opacity: disabled ? 0.35 : pressed ? 0.6 : 1 })}
    >
      <Icon name={icon} color={color ?? theme.text} />
    </Pressable>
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
  return (
    <View style={{ gap: 8 }}>
      <Txt size="strong">{label}</Txt>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", padding: 4, borderRadius: 12, backgroundColor: theme.track }}>
        {options.map(([key, text]) => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === key }}
            onPress={() => onChange(key)}
            style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: value === key ? theme.surface : "transparent", elevation: value === key ? 1 : 0 }}
          >
            <Txt style={{ fontWeight: value === key ? 700 : 600 }} color={value === key ? theme.text : theme.muted}>
              {text}
            </Txt>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Isi layar yang bisa digulir. */
export function Screen({ contentContainerStyle, ...props }: ScrollViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      // Juga berlaku untuk Sheet di dalamnya: tanpa ini, ketukan pertama saat keyboard terbuka hanya menutup keyboard.
      keyboardShouldPersistTaps="handled"
      {...props}
      contentContainerStyle={[{ gap: 16, padding: 16, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }, contentContainerStyle]}
    />
  );
}

export function Card({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ padding: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }, style]} />;
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost" | "danger";
  disabled?: boolean;
  icon?: IconName;
  /** Warna habit, menggantikan warna `variant`. */
  tone?: { fg: string; bg: string };
};

export function Button({ label, onPress, variant = "primary", disabled = false, icon, tone }: ButtonProps) {
  const theme = useTheme();
  const color = tone ? tone.fg : variant === "primary" ? theme.onPrimary : variant === "danger" ? theme.danger : theme.primaryDark;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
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
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      {icon && <Icon name={icon} color={color} size={20} />}
      <Txt size="strong" color={color} style={{ flexShrink: 1, textAlign: "center", fontVariant: ["tabular-nums"] }}>
        {label}
      </Txt>
    </Pressable>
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
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, opacity: pressed ? 0.7 : 1 })}
    >
      <Txt style={{ fontWeight: 600 }}>{label}</Txt>
    </Pressable>
  );
}

/** Satu pilihan dari beberapa, selebar layar. */
export function RadioRow({ label, detail, checked, onPress }: { label: string; detail?: string; checked: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={{
        minHeight: 52, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16,
        borderWidth: 1.5, borderColor: checked ? theme.primary : theme.border, backgroundColor: checked ? theme.tint : theme.surface,
      }}
    >
      <View style={{ width: 22, height: 22, alignItems: "center", justifyContent: "center", borderRadius: 11, borderWidth: 2, borderColor: checked ? theme.primary : theme.ring }}>
        {checked && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.primary }} />}
      </View>
      <View style={{ flex: 1 }}>
        <Txt size="strong">{label}</Txt>
        {detail && (
          <Txt size="caption" color={theme.muted}>
            {detail}
          </Txt>
        )}
      </View>
    </Pressable>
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
  return (
    <View style={{ height, borderRadius: height, overflow: "hidden", backgroundColor: theme.track }}>
      <View style={{ height, borderRadius: height, width: `${Math.min(100, Math.round(ratio * 100))}%`, backgroundColor: color }} />
    </View>
  );
}

/** Lembar dari bawah layar. Fokus ke kolom isian lewat `onShow`, karena `autoFocus` di Modal tidak membuka keyboard.
 * Jeda 100 ms menunggu jendela Modal memegang fokus; lebih cepat dari itu keyboardnya tidak muncul. */
export function Sheet({ title, onClose, onShow, children }: { title: string; onClose: () => void; onShow?: () => void; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose} onShow={() => void (onShow && setTimeout(onShow, 100))}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable accessibilityLabel="Tutup" onPress={onClose} style={{ position: "absolute", inset: 0, backgroundColor: "#00000080" }} />
        <View
          accessibilityViewIsModal
          style={{ maxHeight: "90%", paddingTop: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: theme.surface }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 8 }}>
            <Txt size="title" accessibilityRole="header" style={{ flex: 1 }}>
              {title}
            </Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={onClose} style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
              <Icon name="close" color={theme.muted} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, padding: 20, paddingTop: 8, paddingBottom: insets.bottom + 20 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
