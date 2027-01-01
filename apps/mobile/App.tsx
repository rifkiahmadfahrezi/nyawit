import { treeStage } from "@nyawit/core";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

// Kerangka Fase 1. Layar Android dibuat di Fase 3.
export default function App() {
  return (
    <View style={styles.container}>
      <Text>NYAWIT · tahap {treeStage(0).stage}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F7EF", alignItems: "center", justifyContent: "center" },
});
