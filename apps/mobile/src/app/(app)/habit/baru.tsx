import { useLocalSearchParams } from "expo-router";
import { HabitForm } from "../../../habit-form";

export default function HabitBaru() {
  const { nama } = useLocalSearchParams<{ nama?: string }>();
  return <HabitForm initialName={nama?.slice(0, 80)} />;
}
