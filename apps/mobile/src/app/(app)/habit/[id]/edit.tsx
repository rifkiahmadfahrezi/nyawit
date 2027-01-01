import { useLocalSearchParams } from "expo-router";
import { useData } from "../../../../data";
import { HabitForm, HabitMissing } from "../../../../habit-form";

export default function HabitEdit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useData().habits.find((h) => h.id === id);
  return habit ? <HabitForm habit={habit} /> : <HabitMissing />;
}
