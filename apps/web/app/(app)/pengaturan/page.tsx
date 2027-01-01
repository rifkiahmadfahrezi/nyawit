"use client";

import { STAGE_NAMES } from "@nyawit/core";
import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { useData, useTree } from "@/components/data";
import { Icon } from "@/components/icon";
import { PotPicker } from "@/components/pot-picker";
import { Sawit } from "@/components/sawit";
import { Card, Segmented } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { DialogModal as Modal } from "@/components/ui/dialog-modal";
import { TextField } from "@/components/ui/text-field";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { type Theme, applyTheme, readTheme } from "@/lib/theme";

const leave = () => {
  localStorage.removeItem("nyawit-timer");
  location.assign("/halo");
};

export default function Pengaturan() {
  const { profile, saveProfile } = useData();
  const tree = useTree();
  const [dialog, setDialog] = useState<"profil" | "hapus" | null>(null);
  const [theme, setTheme] = useState<Theme>("sistem");
  const [deviceZone, setDeviceZone] = useState(profile.timezone);
  useEffect(() => {
    setTheme(readTheme());
    setDeviceZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <h1 className="text-[28px] leading-[34px] font-extrabold">Pengaturan</h1>
      <Card className="flex items-center gap-4">
        <span className="rounded-card bg-tint">
          <Sawit stage={tree.stage} pot={profile.pot} label={`Maskot pohon sawit, ${STAGE_NAMES[tree.stage - 1]}`} className="w-18" />
        </span>
        <p className="min-w-0 flex-1 text-[13px] leading-[18px] font-normal text-muted-foreground">
          <span className="block text-lg leading-6 font-bold break-words text-foreground">{profile.name}</span>
          {STAGE_NAMES[tree.stage - 1]}, {tree.activeDays} hari aktif
        </p>
        <Button variant="ghost" size="icon" aria-label="Ubah nama dan pot" onClick={() => setDialog("profil")}>
          <Icon name="pencil" />
        </Button>
      </Card>

      <Card>
        <Segmented
          label="Tema"
          name="tema"
          value={theme}
          options={[["terang", "Terang"], ["gelap", "Gelap"], ["sistem", "Ikuti Sistem"]]}
          onChange={(next) => {
            setTheme(next);
            applyTheme(next);
          }}
        />
      </Card>

      <Card className="flex items-center gap-3">
        <Icon name="clock" className="text-muted-foreground" />
        <p className="min-w-0 flex-1">
          Zona waktu
          <span className="block text-[13px] leading-[18px] font-normal text-muted-foreground">{profile.timezone.replaceAll("_", " ")}, menentukan kapan harimu berganti</span>
        </p>
        {deviceZone !== profile.timezone && (
          <Button size="sm" variant="outline" onClick={() => saveProfile({ timezone: deviceZone })}>
            Pakai {deviceZone.split("/").at(-1)!.replaceAll("_", " ")}
          </Button>
        )}
      </Card>

      <Link href="/pengaturan/export" className="flex min-h-14 items-center gap-3 rounded-card border bg-card px-4 font-semibold">
        <Icon name="export" className="text-muted-foreground" />
        <span className="flex-1">Export Data</span>
        <Icon name="right" className="size-5 text-muted-foreground" />
      </Link>

      <Button
        variant="outline"
        onClick={async () => {
          await supabaseBrowser().auth.signOut({ scope: "local" });
          leave();
        }}
      >
        Keluar
      </Button>
      <Button variant="destructive" onClick={() => setDialog("hapus")}>
        Hapus akun
      </Button>

      {dialog === "profil" && <ProfileDialog onClose={() => setDialog(null)} />}
      {dialog === "hapus" && <DeleteDialog onClose={() => setDialog(null)} />}
    </div>
  );
}

function ProfileDialog({ onClose }: { onClose: () => void }) {
  const { profile, saveProfile } = useData();
  const [name, setName] = useState(profile.name);
  const [pot, setPot] = useState(profile.pot);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    if (await saveProfile({ name: name.trim(), pot })) onClose();
    else setBusy(false);
  }
  return (
    <Modal open setOpen={onClose} title="Ubah profil">
      <form onSubmit={submit} className="flex flex-col gap-5 p-1">
        <TextField label="Nama panggilan" maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} />
        <PotPicker value={pot} onChange={setPot} />
        <Button type="submit" disabled={busy || !name.trim()}>
          Simpan
        </Button>
      </form>
    </Modal>
  );
}

function DeleteDialog({ onClose }: { onClose: () => void }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const db = supabaseBrowser();
    const { error } = await db.rpc("delete_account");
    if (error) {
      setError("Belum berhasil dihapus. Coba lagi sebentar lagi.");
      return setBusy(false);
    }
    await db.auth.signOut({ scope: "local" });
    leave();
  }
  return (
    <Modal open setOpen={onClose} title="Hapus akun?">
      <form onSubmit={submit} className="flex flex-col gap-4 p-1">
        <p className="text-[15px]">
          Akun, semua habit, riwayat, dan pohonmu akan terhapus permanen, di web dan di HP. Ini tidak bisa dibatalkan. Kalau mau simpan salinan, export dulu datamu.
        </p>
        <TextField label="Ketik HAPUS untuk lanjut" autoComplete="off" value={typed} error={error} onChange={(event) => setTyped(event.target.value)} />
        <Button type="submit" variant="destructive" disabled={busy || typed.trim() !== "HAPUS"}>
          {busy ? "Menghapus…" : "Hapus permanen"}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Batal
        </Button>
      </form>
    </Modal>
  );
}
