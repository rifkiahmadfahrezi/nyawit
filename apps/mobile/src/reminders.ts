import { todayIn } from "@nyawit/core";
import { deviceTimeZone, planNotifications } from "@nyawit/data";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";

// Tanpa ini, pengingat yang jatuh tempo saat aplikasi terbuka tidak ditampilkan.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const CHANNEL = "pengingat";
const ensureChannel = () => Notifications.setNotificationChannelAsync(CHANNEL, { name: "Pengingat habit", importance: Notifications.AndroidImportance.HIGH });

// Satu per satu, supaya dua sinkronisasi yang berdekatan tidak saling menimpa.
let queue: Promise<unknown> = Promise.resolve();
const enqueue = (job: () => Promise<unknown>) => {
  queue = queue.then(job).catch((error) => console.warn("Pengingat gagal dijadwalkan", error));
};

/** Menyamakan notifikasi terjadwal di HP dengan data. Yang tidak berubah dibiarkan. */
export function syncReminders(data: Parameters<typeof planNotifications>[0]) {
  enqueue(async () => {
    // Alarm yang dipasang sebelum izin "tepat waktu" berubah harus dipasang ulang, jadi izinnya ikut ID.
    const [{ granted: exact }, scheduled] = await Promise.all([Notifications.getExactAlarmPermissionsAsync(), Notifications.getAllScheduledNotificationsAsync()]);
    // ponytail: satu alarm per hari per pengingat. Android membatasi 500 alarm per aplikasi, cukup untuk 71 pengingat harian.
    const plan = new Map(planNotifications(data, todayIn(deviceTimeZone())).map((n) => [`${n.id}|${exact}`, n]));
    const installed = new Set(scheduled.map((n) => n.identifier));
    for (const id of installed) if (!plan.has(id)) await Notifications.cancelScheduledNotificationAsync(id);
    if (plan.size) await ensureChannel();
    // `alarmClock` hanya berlaku dengan izin alarm. Tanpa mode ini, penghemat baterai di sebagian HP (terbukti di TECNO)
    // menahan pengingat sampai aplikasi dibuka. Akibatnya ada ikon alarm di status bar.
    const shared = { channelId: CHANNEL, delivery: "alarmClock" } as const;
    for (const [identifier, { title, weekday, hour, minute, date }] of plan) {
      if (installed.has(identifier)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier,
        content: { title },
        trigger: date
          ? { type: Notifications.SchedulableTriggerInputTypes.DATE, ...shared, date: new Date(`${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`) }
          : // Expo memakai 1 = Minggu.
            { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, ...shared, weekday: (weekday % 7) + 1, hour, minute },
      });
    }
  });
}

/** Saat keluar akun: tidak ada pengingat akun ini yang tersisa di HP. */
export function clearReminders() {
  enqueue(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync();
  });
}

/** Izin notifikasi dan alarm tepat waktu. `null` selama belum dibaca. */
export function useNotificationPermission() {
  const [permission, setPermission] = useState<{ granted: boolean; exact: boolean } | null>(null);
  const refresh = useCallback(async () => {
    const [notify, alarm] = await Promise.all([Notifications.getPermissionsAsync(), Notifications.getExactAlarmPermissionsAsync()]);
    setPermission({ granted: notify.granted, exact: alarm.granted });
  }, []);
  useEffect(() => {
    void refresh();
    // Izin bisa berubah dari setelan HP.
    const subscription = AppState.addEventListener("change", (state) => state === "active" && void refresh());
    return () => subscription.remove();
  }, [refresh]);

  /** Bertanya kalau masih boleh. Setelah ditolak dua kali, izinnya hanya bisa diberikan lewat setelan HP. */
  const allow = async ({ settings = true } = {}) => {
    await ensureChannel(); // Android 13 butuh channel sebelum bertanya.
    const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (!granted && canAskAgain) await Notifications.requestPermissionsAsync();
    else if (!granted && settings) await Linking.openSettings();
    await refresh();
  };
  const allowExact = async () => {
    await Notifications.requestExactAlarmPermissionsAsync();
    await refresh();
  };
  return { permission, allow, allowExact };
}
