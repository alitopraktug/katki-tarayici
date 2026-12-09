import { Text, View } from "react-native";
import { RENK } from "../lib/analyze";
import { s } from "./stil";

export function Lejant() {
  return (
    <View style={{ marginTop: 24, gap: 6 }}>
      <Text style={s.bolum}>Renkler ne anlama geliyor?</Text>
      {Object.entries(RENK).map(([k, v]) => <Text key={k} style={[s.rozet, { backgroundColor: v.bg, color: v.fg, alignSelf: 'flex-start' }]}>{v.ad}</Text>)}
      <Text style={s.not}>Yeşil yalnızca mevzuatta izinli demektir, sağlıklı ürün garantisi değildir.</Text>
    </View>
  );
}
