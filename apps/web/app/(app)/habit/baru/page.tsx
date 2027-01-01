import { HabitForm } from "@/components/habit-form";

export default async function HabitBaru({ searchParams }: PageProps<"/habit/baru">) {
  const { nama } = await searchParams;
  return <HabitForm initialName={typeof nama === "string" ? nama.slice(0, 80) : ""} />;
}
