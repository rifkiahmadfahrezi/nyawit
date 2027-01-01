"use client";

import { useParams } from "next/navigation";
import { useData } from "@/components/data";
import { HabitForm } from "@/components/habit-form";
import { HabitMissing } from "@/components/habit-missing";

export default function HabitEdit() {
  const { id } = useParams<{ id: string }>();
  const habit = useData().habits.find((h) => h.id === id);
  return habit ? <HabitForm habit={habit} /> : <HabitMissing />;
}
