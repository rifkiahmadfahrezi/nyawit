import { BackHeader } from "@/components/ui-bits";

export function HabitMissing() {
  return (
    <>
      <BackHeader href="/habit">Habit nggak ketemu</BackHeader>
      <p className="text-muted-foreground">Mungkin tautannya salah. Cek lagi di Semua Habit, ya.</p>
    </>
  );
}
