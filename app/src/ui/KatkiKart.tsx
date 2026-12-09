import { useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { KatkiSonuc, RENK } from "../lib/analyze";
import { s } from "./stil";

export function KatkiKart({ k }: { k: KatkiSonuc }) {
  const [acik, setAcik] = useState(false);
  const r = RENK[k.renk];
  return (
    <View style={[s.kart, { borderLeftColor: r.fg }]}>
      <View style={s.kartUst}>
        <Text style={s.kod}>{k.kod}</Text>
        <Text style={[s.rozet, { backgroundColor: r.bg, color: r.fg }]}>{k.etiket}</Text>
      </View>
      <Text style={s.p}>{k.ad ?? 'Adı bilinmiyor'}{k.sinif ? ` · ${k.sinif}` : ''}</Text>
      <Pressable onPress={() => setAcik(!acik)}><Text style={s.link}>{acik ? 'Gizle' : 'Neden?'}</Text></Pressable>
      {acik && (
        <View style={{ gap: 6, marginTop: 6 }}>
          {k.nedenler.map((n, i) => <Text key={i} style={s.p}>• {n}</Text>)}
          {k.izinler.length > 0 && <Text style={s.not}>Türkiye'de {k.izinler.length} gıda kategorisi için kullanım koşulu tanımlı (OCR'dan çıkarıldı, doğrulanmadı).</Text>}
          {k.kaynaklar.map((q, i) => <Text key={i} style={s.link} onPress={() => q.url && Linking.openURL(q.url)}>Kaynak: {q.ad}</Text>)}
          <Text style={s.not}>Helal durumu: değerlendirilmedi.</Text>
        </View>
      )}
    </View>
  );
}
