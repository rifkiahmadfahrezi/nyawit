import type { IconName } from "@nyawit/data";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fade, useReducedMotion } from "../../../motion";
import { useTheme } from "../../../theme";
import { Icon } from "../../../ui";

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ width: 56, height: 30, alignItems: "center", justifyContent: "center" }}>
      <Fade visible={focused} style={{ position: "absolute", inset: 0, borderRadius: 15, backgroundColor: theme.tint }} />
      <Icon name={name} color={focused ? theme.primaryDark : theme.muted} />
    </View>
  );
}

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ focused }: { focused: boolean }) => <TabIcon name={icon} focused={focused} />,
});

export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "shift",
        sceneStyle: { backgroundColor: theme.background },
        tabBarActiveTintColor: theme.primaryDark,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: { height: 64 + insets.bottom, paddingTop: 6, backgroundColor: theme.surface, borderTopColor: theme.border },
        tabBarIconStyle: { width: 56, height: 30 },
        tabBarLabelStyle: { fontFamily: "Jakarta", fontWeight: 600, fontSize: 12 },
      }}
    >
      <Tabs.Screen name="index" options={tab("Hari Ini", "today")} />
      <Tabs.Screen name="habit" options={tab("Semua Habit", "list")} />
      <Tabs.Screen name="pengaturan" options={tab("Pengaturan", "settings")} />
    </Tabs>
  );
}
