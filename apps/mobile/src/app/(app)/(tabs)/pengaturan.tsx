import { supabase } from "../../../supabase";
import { useTheme } from "../../../theme";
import { Button, Card, Screen, Txt } from "../../../ui";
import { useSession } from "../../_layout";

export default function Pengaturan() {
  const theme = useTheme();
  const session = useSession();
  return (
    <Screen>
      <Txt size="display" accessibilityRole="header">
        Pengaturan
      </Txt>
      <Card style={{ gap: 12 }}>
        <Txt size="strong">Akun</Txt>
        <Txt color={theme.muted}>{session?.user.email}</Txt>
        <Button variant="outline" label="Keluar" onPress={() => void supabase.auth.signOut({ scope: "local" })} />
      </Card>
    </Screen>
  );
}
