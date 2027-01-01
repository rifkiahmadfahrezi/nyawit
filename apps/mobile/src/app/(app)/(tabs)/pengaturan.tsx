import { STAGE_NAMES } from "@nyawit/core";
import { DELETE_WARNING, THEME_OPTIONS, deviceTimeZone, zoneCity } from "@nyawit/data";
import { router } from "expo-router";
import { useState } from "react";
import { Linking, View } from "react-native";
import { useData, useTree } from "../../../data";
import { useSheet } from "../../../motion";
import { PotPicker } from "../../../pot-picker";
import { useNotificationPermission } from "../../../reminders";
import { Sawit } from "../../../sawit";
import { leave, supabase } from "../../../supabase";
import { applyTheme, readTheme, useTheme } from "../../../theme";
import { Button, Card, Field, Icon, IconButton, LinkRow, Screen, Segmented, Sheet, Txt } from "../../../ui";
import { useSession } from "../../_layout";

export default function Pengaturan() {
  const colors = useTheme();
  const session = useSession();
  const { profile, saveProfile } = useData();
  const tree = useTree();
  const { permission, allow } = useNotificationPermission();
  const [sheet, setSheet] = useState<"profil" | "hapus" | null>(null);
  const [theme, setTheme] = useState(readTheme);
  const zone = deviceTimeZone();
  const stage = STAGE_NAMES[tree.stage - 1]!;
  const close = () => setSheet(null);

  return (
    <Screen>
      <Txt size="display" accessibilityRole="header">
        Pengaturan
      </Txt>
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingRight: 8 }}>
        <View style={{ borderRadius: 16, backgroundColor: colors.tint }}>
          <Sawit stage={tree.stage} pot={profile.pot} size={72} label={`Maskot pohon sawit, ${stage}`} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt style={{ fontSize: 18, lineHeight: 24, fontWeight: 700 }}>{profile.name}</Txt>
          <Txt size="caption" color={colors.muted}>
            {stage}, {tree.activeDays} hari aktif
          </Txt>
          <Txt size="caption" color={colors.muted}>
            {session?.user.email}
          </Txt>
        </View>
        <IconButton icon="pencil" label="Ubah nama dan pot" onPress={() => setSheet("profil")} />
      </Card>

      <Card>
        <Segmented
          label="Tema"
          value={theme}
          options={THEME_OPTIONS}
          onChange={(next) => {
            setTheme(next);
            applyTheme(next);
          }}
        />
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Icon name="clock" color={colors.muted} />
          <View style={{ flex: 1 }}>
            <Txt style={{ fontWeight: 600 }}>Zona waktu</Txt>
            <Txt size="caption" color={colors.muted}>
              {profile.timezone.replaceAll("_", " ")}, menentukan kapan harimu berganti
            </Txt>
          </View>
        </View>
        {zone !== profile.timezone && <Button variant="outline" label={`Pakai ${zoneCity(zone)}`} onPress={() => void saveProfile({ timezone: zone })} />}
      </Card>

      <LinkRow
        icon="bell"
        label="Izin notifikasi"
        detail={permission?.granted ? "Diizinkan" : permission ? "Belum diizinkan, jadi pengingat belum bisa muncul" : undefined}
        onPress={() => void (permission?.granted ? Linking.openSettings() : allow())}
      />
      <LinkRow icon="export" label="Export Data" onPress={() => router.push("/export")} />

      <Button variant="outline" label="Keluar" onPress={() => void leave()} />
      <Button variant="danger" label="Hapus akun" onPress={() => setSheet("hapus")} />

      {sheet === "profil" && <ProfileSheet onClose={close} />}
      {sheet === "hapus" && <DeleteSheet onClose={close} />}
    </Screen>
  );
}

function ProfileSheet({ onClose }: { onClose: () => void }) {
  const sheet = useSheet(onClose);
  const { profile, saveProfile } = useData();
  const [name, setName] = useState(profile.name);
  const [pot, setPot] = useState(profile.pot);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    if (await saveProfile({ name: name.trim(), pot })) sheet.close();
    else setBusy(false);
  }
  return (
    <Sheet title="Ubah profil" sheet={sheet}>
      <Field label="Nama panggilan" maxLength={80} value={name} onChangeText={setName} />
      <PotPicker value={pot} onChange={setPot} />
      <Button label={busy ? "Sebentar…" : "Simpan"} disabled={busy || !name.trim()} onPress={save} />
    </Sheet>
  );
}

function DeleteSheet({ onClose }: { onClose: () => void }) {
  const sheet = useSheet(onClose);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function remove() {
    setBusy(true);
    const { error } = await supabase.rpc("delete_account");
    if (!error) return leave();
    setError("Belum berhasil dihapus. Coba lagi sebentar lagi.");
    setBusy(false);
  }
  return (
    <Sheet title="Hapus akun?" sheet={sheet}>
      <Txt>{DELETE_WARNING}</Txt>
      <Field label="Ketik HAPUS untuk lanjut" autoCapitalize="characters" autoCorrect={false} autoComplete="off" value={typed} error={error} onChangeText={setTyped} />
      <Button variant="danger" label={busy ? "Menghapus…" : "Hapus permanen"} disabled={busy || typed.trim() !== "HAPUS"} onPress={remove} />
      <Button variant="ghost" label="Batal" onPress={sheet.close} />
    </Sheet>
  );
}
