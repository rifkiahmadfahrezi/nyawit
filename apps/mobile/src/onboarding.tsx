import { type IconName, ONBOARDING_STEPS, type Pot, createProfile } from "@nyawit/data";
import { useState } from "react";
import { KeyboardAvoidingView, View } from "react-native";
import { FadeIn } from "./motion";
import { PotPicker } from "./pot-picker";
import { leave, supabase } from "./supabase";
import { useTheme } from "./theme";
import { Button, Card, Field, Icon, Screen, Txt } from "./ui";

const STEP_ICONS: IconName[] = ["list", "check", "today"];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const theme = useTheme();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [pot, setPot] = useState<Pot>("kuning");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const problem = await createProfile(supabase, name, pot);
    if (!problem) return onDone();
    setError(problem);
    setBusy(false);
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Screen contentContainerStyle={{ flexGrow: 1, justifyContent: "center", gap: 20 }}>
        <View accessible accessibilityLabel={`Langkah ${step + 1} dari 2`} style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
          {[0, 1].map((i) => (
            <View key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: i === step ? theme.bar : theme.ring }} />
          ))}
        </View>
        {step === 0 ? (
          <FadeIn key="langkah" x={-32} y={0} style={{ gap: 20 }}>
            <View style={{ gap: 8 }}>
              <Txt size="display" accessibilityRole="header">
                Tiga langkah, tanpa ribet
              </Txt>
              <Txt color={theme.muted}>Kamu cuma perlu tandai tiap hari. Sisanya kami urus.</Txt>
            </View>
            {ONBOARDING_STEPS.map(({ title, text }, i) => (
              <Card key={title} accessible style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 12 }}>
                <View style={{ width: 72, height: 72, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: theme.tint }}>
                  <Icon name={STEP_ICONS[i]!} color={theme.primaryDark} size={32} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt size="strong" style={{ fontSize: 16 }}>
                    {title}
                  </Txt>
                  <Txt size="caption" color={theme.muted}>
                    {text}
                  </Txt>
                </View>
              </Card>
            ))}
            <Button label="Lanjut" onPress={() => setStep(1)} />
            <Button variant="ghost" label="Keluar" onPress={() => void leave()} />
          </FadeIn>
        ) : (
          <FadeIn key="profil" x={32} y={0} style={{ gap: 20 }}>
            <Txt size="display" accessibilityRole="header">
              Kenalan dulu, yuk
            </Txt>
            <Field label="Panggil kamu siapa?" placeholder="mis. Rifki" autoComplete="given-name" maxLength={80} value={name} error={error || undefined} onChangeText={setName} />
            <PotPicker value={pot} onChange={setPot} />
            <Button label={busy ? "Sebentar…" : "Mulai menanam"} disabled={busy} onPress={submit} />
            <Button variant="ghost" label="Kembali" onPress={() => setStep(0)} />
          </FadeIn>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}
