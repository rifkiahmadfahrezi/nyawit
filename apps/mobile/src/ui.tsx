import { HugeiconsIcon } from "@hugeicons/react-native";
import { ICONS, type IconName } from "@nyawit/data";
import { type ComponentProps, type ReactNode, useState } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, type TextProps, View, type ScrollViewProps, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "./theme";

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

/** Isi layar yang bisa digulir. */
export function Screen({ contentContainerStyle, ...props }: ScrollViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      // Juga berlaku untuk Sheet di dalamnya: tanpa ini, ketukan pertama saat keyboard terbuka hanya menutup keyboard.
      keyboardShouldPersistTaps="handled"
      {...props}
      contentContainerStyle={[{ gap: 16, padding: 16, paddingTop: insets.top + 16 }, contentContainerStyle]}
    />
  );
}

export function Card({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ padding: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }, style]} />;
}

export function Button({ label, onPress, variant = "primary", disabled = false }: { label: string; onPress: () => void; variant?: "primary" | "outline" | "ghost"; disabled?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: variant === "outline" ? 1.5 : 0,
        borderColor: theme.primary,
        backgroundColor: variant === "primary" ? theme.primary : "transparent",
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      <Txt size="strong" color={variant === "primary" ? theme.onPrimary : theme.primaryDark} style={{ textAlign: "center" }}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Field({ label, style, ...props }: ComponentProps<typeof TextInput> & { label: string }) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Txt size="strong">{label}</Txt>
      <TextInput
        {...props}
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={theme.muted}
        style={[
          {
            minHeight: 48, paddingHorizontal: 14, borderRadius: 12, borderWidth: focused ? 2 : 1.5,
            borderColor: focused ? theme.primary : theme.ring, backgroundColor: theme.surface, color: theme.text,
            fontFamily: FONT, fontSize: 16, fontWeight: 500,
          },
          style,
        ]}
      />
    </View>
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
