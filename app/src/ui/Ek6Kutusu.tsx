import { Text, View } from 'react-native';
import { RENK } from '../lib/analyze';
import { Ek6Sonuc } from '../lib/ek6';
import { s } from './stil';

// Turuncu, kırmızı değil: kural yalnızca Türkiye'de üretilen ürünler için geçerli, üretim yeri ve kategori topluluk verisi.
export function Ek6Kutusu({ e }: { e: Ek6Sonuc | null | undefined }) {
  if (!e) return null;
  const r = RENK.turuncu;
  if (e.bulgular.length === 0 && e.degerlendirilemeyen.length === 0) return null;
  return (
    <View style={[s.kutuV, { backgroundColor: r.bg }]}>
      <Text style={[s.bolum, { marginTop: 0, color: r.fg }]}>Türkiye'ye özgü kural (EK-VI)</Text>
      <Text style={[s.p, { color: r.fg }]}>
        Bu ürün Open Food Facts'te "{e.gida}" grubunda ({e.kategori}). Türkiye'de üretilen bu ürünlerde bazı katkılar yasaktır.
      </Text>
      {e.bulgular.map(b => (
        <Text key={b.kod} style={[s.p, { color: r.fg }]}>
          • {b.kod}: {b.neden}{b.istisna ? ` (İstisna: ${b.istisna})` : ''}
        </Text>
      ))}
      {e.degerlendirilemeyen.length > 0 && (
        <Text style={s.not}>Değerlendirilemedi: {e.degerlendirilemeyen.join(', ')} (verimizde bu sınıf bilgisi yok).</Text>
      )}
      <Text style={s.not}>
        Ürün ithal ise bu kural uygulanmaz. Ürün grubu topluluk verisidir ve hatalı olabilir; katkı listesini ambalajla karşılaştırın. Kaynak: {e.kaynak}.
      </Text>
    </View>
  );
}
