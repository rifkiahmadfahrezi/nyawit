import { STAGE_NAMES, consistency } from "@nyawit/core";
import { STAGE_TEXT, stageHint } from "@nyawit/data";
import { useState } from "react";
import { View } from "react-native";
import { useData, useTree } from "./data";
import { Tap, useSheet } from "./motion";
import { Sawit } from "./sawit";
import { useTheme } from "./theme";
import { Icon, Sheet, Txt } from "./ui";

export function TreeCard() {
  const theme = useTheme();
  const { profile } = useData();
  const tree = useTree();
  const [open, setOpen] = useState(false);
  const name = STAGE_NAMES[tree.stage - 1]!;
  const hint = tree.allDone
    ? `Pohonmu lagi senang. Sampai besok, ${profile.name}.`
    : tree.mood === "menunggu"
      ? "Pohonmu nungguin, tapi santai aja. Satu habit juga cukup."
      : stageHint(tree.stage, tree.daysToNext);
  return (
    <>
      <Tap
        accessibilityRole="button"
        accessibilityLabel={`${tree.allDone ? "Selesai semua!" : name}. ${hint}`}
        onPress={() => setOpen(true)}
        style={{
          flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6, paddingLeft: 6, paddingRight: 12, borderRadius: 20, borderWidth: 1,
          borderColor: tree.allDone ? theme.accentBorder : theme.tintBorder, backgroundColor: tree.allDone ? theme.accentTint : theme.tint,
        }}
      >
        <Sawit stage={tree.stage} pot={profile.pot} size={104} mood={tree.mood} reached={tree.reached} label={`Maskot pohon sawit, ${name}`} />
        <View style={{ flex: 1, gap: 6 }}>
          <Txt style={{ fontSize: 18, lineHeight: 24, fontWeight: 800 }}>{tree.allDone ? "Selesai semua!" : name}</Txt>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {STAGE_NAMES.map((stage, i) => (
              <View key={stage} style={{ width: 20, height: 6, borderRadius: 3, backgroundColor: i >= tree.stage ? `${theme.text}1F` : tree.allDone ? theme.accent : theme.bar }} />
            ))}
          </View>
          <Txt size="caption" color={theme.muted}>
            {hint}
          </Txt>
        </View>
        <Icon name="right" color={theme.muted} size={20} />
      </Tap>
      {open && <TreeSheet onClose={() => setOpen(false)} />}
    </>
  );
}

function TreeSheet({ onClose }: { onClose: () => void }) {
  const sheet = useSheet(onClose);
  const theme = useTheme();
  const { profile, logs, today } = useData();
  const tree = useTree();
  const percent = consistency(tree.active, logs, today, profile.timezone);
  const name = STAGE_NAMES[tree.stage - 1]!;
  return (
    <Sheet title={name} sheet={sheet}>
      <View style={{ alignItems: "center", gap: 8 }}>
        <Sawit stage={tree.stage} pot={profile.pot} size={224} mood={tree.mood} label={`Maskot pohon sawit, ${name}`} tappable />
        <Txt color={theme.muted}>
          <Txt color={theme.primaryDark} style={{ fontSize: 36, lineHeight: 44, fontWeight: 800 }}>
            {tree.activeDays}
          </Txt>{" "}
          hari aktif
        </Txt>
      </View>
      <View accessible accessibilityLabel={`Tahap ${tree.stage} dari 7`} style={{ flexDirection: "row", gap: 4 }}>
        {STAGE_NAMES.map((stage, i) => (
          <View key={stage} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < tree.stage ? theme.bar : theme.track }} />
        ))}
      </View>
      <View style={{ padding: 16, borderRadius: 16, backgroundColor: theme.tint }}>
        <Txt style={{ fontWeight: 600 }}>
          {STAGE_TEXT[tree.stage - 1]} {tree.daysToNext !== null && `${stageHint(tree.stage, tree.daysToNext)}.`}
        </Txt>
      </View>
      <Txt size="caption" color={theme.muted}>
        {percent !== null && `Konsistensi 30 hari terakhir ${percent}%. `}Hari aktif adalah hari dengan minimal satu habit tercapai. Bolong sehari nggak bikin
        pohonmu mengecil.
      </Txt>
    </Sheet>
  );
}
