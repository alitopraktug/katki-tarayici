import { Text, View } from "react-native";
import { RENK } from "../lib/analyze";
import { ALERJEN_KAYNAK, AlerjenEslesme } from "../lib/profiles";
import { s } from "./stil";

export function AlerjenKutusu({ e, profilVar, urunVar }: { e: AlerjenEslesme[]; profilVar: boolean; urunVar: boolean }) {
  if (!profilVar || !urunVar) return null;
  if (e.length === 0) return <Text style={[s.kutu, { backgroundColor: RENK.gri.bg, color: RENK.gri.fg }]}>Profillerinizdeki alerjenler için kayıtlı eşleşme bulunamadı. Bu, ürünün güvenli olduğu anlamına gelmez; ambalajdaki etiketi mutlaka kontrol edin.</Text>;
  return (
    <View style={[s.kutuV, { backgroundColor: RENK.kirmizi.bg }]}>
      <Text style={[s.bolum, { marginTop: 0, color: RENK.kirmizi.fg }]}>Alerjen uyarısı</Text>
      {e.map((x, i) => <Text key={i} style={[s.p, { color: RENK.kirmizi.fg }]}>• {x.profil}: {x.alerjen} — {x.tur === 'iz' ? 'eser miktar olabilir' : 'içeriyor'} ({x.kanit})</Text>)}
      <Text style={s.not}>Alerjen bilgisi Open Food Facts topluluk verisidir; ambalajdaki etiket esastır. Liste: {ALERJEN_KAYNAK.ad}.</Text>
    </View>
  );
}
