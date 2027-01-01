import { type DayStatus, type HabitLog, addMonths, dayStatus, habitStart, monthWeeks } from "@nyawit/core";
import { type HabitRow, STATUS_NAMES, dayName, formatDate, legendFor } from "@nyawit/data";
import { useState } from "react";
import { View } from "react-native";
import { FadeIn } from "./motion";
import { useTheme } from "./theme";
import { Icon, IconButton, Txt } from "./ui";

/** Isi sel. Bentuknya juga beda, supaya status tidak hanya dibedakan dengan warna. */
function Cell({ status, text, size }: { status: DayStatus; text?: string; size: number }) {
  const theme = useTheme();
  const colors: Record<DayStatus, { bg: string; fg: string }> = {
    done: { bg: theme.done, fg: theme.onDone },
    partial: { bg: theme.track, fg: theme.text },
    freeze: { bg: theme.freeze, fg: theme.freezeText },
    missed: { bg: "transparent", fg: theme.muted },
    slip: { bg: theme.danger, fg: theme.surface },
    clean: { bg: theme.partial, fg: theme.text },
    none: { bg: "transparent", fg: theme.muted },
  };
  const { bg, fg } = colors[status];
  return (
    <View
      style={{
        width: size, height: size, alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: size * 0.28,
        backgroundColor: bg, borderWidth: status === "missed" ? 1.5 : 0, borderColor: theme.ring,
      }}
    >
      {status === "partial" && <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "50%", backgroundColor: theme.partial }} />}
      {status === "freeze" || status === "slip" ? (
        <Icon name={status === "freeze" ? "snow" : "close"} color={fg} size={size * 0.55} />
      ) : (
        text && (
          <Txt size="caption" color={fg} style={{ fontWeight: status === "none" ? 400 : 700, fontVariant: ["tabular-nums"] }}>
            {text}
          </Txt>
        )
      )}
    </View>
  );
}

/** Riwayat satu bulan, bisa digeser sampai bulan pertama habit. */
export function MonthHeatmap({ habit, logs, today, timeZone }: { habit: HabitRow; logs: HabitLog[]; today: string; timeZone: string }) {
  const theme = useTheme();
  const thisMonth = today.slice(0, 7);
  const [{ month, from }, setView] = useState({ month: thisMonth, from: 0 });
  const move = (step: number) => setView({ month: addMonths(month, step), from: step * 32 });
  const byDate = new Map(logs.map((l) => [l.date, l]));
  const range = { start: habitStart(habit, logs, timeZone), today };

  return (
    <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginHorizontal: -8 }}>
          <IconButton icon="left" label="Bulan sebelumnya" disabled={month <= range.start.slice(0, 7)} onPress={() => move(-1)} />
          <Txt size="strong" accessibilityRole="header" accessibilityLiveRegion="polite" style={{ flex: 1, textAlign: "center", fontSize: 17 }}>
            {formatDate(`${month}-01`, { month: "long", year: "numeric" })}
          </Txt>
          <IconButton icon="right" label="Bulan berikutnya" disabled={month >= thisMonth} onPress={() => move(1)} />
        </View>
        <View importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row" }}>
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <Txt key={day} size="caption" color={theme.muted} style={{ flex: 1, textAlign: "center" }}>
              {dayName(day)}
            </Txt>
          ))}
        </View>
        <FadeIn key={month} x={from} y={0} style={{ gap: 8 }}>
        {monthWeeks(month).map((week, i) => (
          <View key={i} style={{ flexDirection: "row" }}>
            {week.map((date, day) => {
              if (!date) return <View key={day} style={{ flex: 1 }} />;
              const status = dayStatus(habit, byDate.get(date), date, range);
              return (
                <View
                  key={day}
                  accessible
                  accessibilityLabel={`${formatDate(date, { day: "numeric", month: "long" })}${status === "none" ? "" : `, ${STATUS_NAMES[status]}`}${date === today ? ", hari ini" : ""}`}
                  style={{ flex: 1, alignItems: "center" }}
                >
                  <View style={{ padding: 2, borderRadius: 14, borderWidth: 2, borderColor: date === today ? theme.primaryDark : "transparent" }}>
                    <Cell status={status} text={String(Number(date.slice(8)))} size={34} />
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </FadeIn>
      <View importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6, marginTop: 4 }}>
        {legendFor(habit).map((status) => (
          <View key={status} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Cell status={status} size={16} />
            <Txt size="caption" color={theme.muted}>
              {STATUS_NAMES[status]}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}
