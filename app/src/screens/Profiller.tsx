import { useState } from "react";
import { Linking, Text, TextInput, View } from "react-native";
import { RENK } from "../lib/analyze";
import { ALERJEN_KAYNAK, ALERJENLER, Profil } from "../lib/profiles";
import { Buton, s } from "../ui/stil";

export function Profiller({ liste, degis, geri }: { liste: Profil[]; degis: (p: Profil[]) => void; geri: () => void }) {
  const [ad, setAd] = useState('');
  const guncelle = (id: string, f: (p: Profil) => Profil) => degis(liste.map(p => (p.id === id ? f(p) : p)));
  return (
    <>
      <Text style={s.bolum}>Aile profilleri</Text>
      <Text style={s.not}>Profiller yalnızca bu cihazda saklanır.</Text>
      {liste.map(p => (
        <View key={p.id} style={s.kart}>
          <View style={s.kartUst}>
            <Text style={s.kod}>{p.ad}</Text>
            <Text style={s.link} onPress={() => degis(liste.filter(x => x.id !== p.id))}>Sil</Text>
          </View>
          <View style={s.cipler}>
            {ALERJENLER.map(a => {
              const sec = p.alerjenler.includes(a.id);
              return <Text key={a.id} onPress={() => guncelle(p.id, x => ({ ...x, alerjenler: sec ? x.alerjenler.filter(y => y !== a.id) : [...x.alerjenler, a.id] }))}
                style={[s.cip, sec && { backgroundColor: RENK.kirmizi.bg, color: RENK.kirmizi.fg, borderColor: RENK.kirmizi.fg }]}>{a.ad}</Text>;
            })}
          </View>
          <Text onPress={() => guncelle(p.id, x => ({ ...x, ek5Uyari: !x.ek5Uyari }))} style={[s.cip, { alignSelf: 'flex-start' }, p.ek5Uyari && { backgroundColor: RENK.turuncu.bg, color: RENK.turuncu.fg, borderColor: RENK.turuncu.fg }]}>
            {p.ek5Uyari ? '✓ ' : ''}Çocuk: EK-V renklendirici uyarısını öne çıkar
          </Text>
        </View>
      ))}
      <TextInput style={s.girdi} value={ad} onChangeText={setAd} placeholder="Profil adı (ör. Elif)" />
      <Buton yazi="Profil ekle" onPress={() => { if (ad.trim()) { degis([...liste, { id: String(Date.now()), ad: ad.trim(), alerjenler: [], ek5Uyari: false }]); setAd(''); } }} />
      <Text style={s.link} onPress={() => Linking.openURL(ALERJEN_KAYNAK.url)}>Alerjen listesi kaynağı: {ALERJEN_KAYNAK.ad}</Text>
      <Buton yazi="Geri" ikincil onPress={geri} />
    </>
  );
}
