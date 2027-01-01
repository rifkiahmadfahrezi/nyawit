import { POTS, type Pot } from "@nyawit/data";
import { View } from "react-native";
import { Pop, Tap } from "./motion";
import { Animasi } from "./sawit";
import { useTheme } from "./theme";
import { Icon, Txt } from "./ui";

export function PotPicker({ value, onChange }: { value: Pot; onChange: (pot: Pot) => void }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Txt size="strong">Pilih warna potmu</Txt>
      <View accessibilityRole="radiogroup" accessibilityLabel="Pilih warna potmu" style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 }}>
        {POTS.map((pot) => (
          <Tap
            key={pot}
            accessibilityRole="radio"
            accessibilityLabel={`Pot ${pot}`}
            accessibilityState={{ checked: value === pot }}
            onPress={() => onChange(pot)}
            style={{
              width: "31.5%", height: 104, alignItems: "center", justifyContent: "center", borderRadius: 18, borderWidth: 2,
              borderColor: value === pot ? theme.primary : theme.border, backgroundColor: value === pot ? theme.tint : theme.surface,
            }}
          >
            <Animasi id="diam-2" pot={pot} size={88} loop />
            {value === pot && (
              <Pop style={{ position: "absolute", top: 6, right: 6, width: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: "#3E7A4C" }}>
                <Icon name="check" color="#FFFFFF" size={16} strokeWidth={3} />
              </Pop>
            )}
          </Tap>
        ))}
      </View>
    </View>
  );
}
