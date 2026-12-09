import { Linking, Text, View } from 'react-native';
import { DB_UYARI, RENK } from '../lib/analyze';
import { Sonuc } from '../lib/akis';
import { Profil } from '../lib/profiles';
import { Ek6Kutusu } from '../ui/Ek6Kutusu';
import { AlerjenKutusu } from '../ui/AlerjenKutusu';
import { KatkiKart } from '../ui/KatkiKart';
import { Buton, s } from '../ui/stil';

type P = { sonuc: Sonuc; profiller: Profil[]; etiketOku: () => void; yeniTara: () => void; anaSayfa: () => void };

export function SonucEkrani({ sonuc, profiller, etiketOku, yeniTara, anaSayfa }: P) {
  const { urun, etiket, katkilar } = sonuc;
  const alerjenProfili = profiller.some(p => p.alerjenler.length > 0);
  return (
    <>
      <Text style={s.urunAd}>{urun?.ad ?? 'Ürün bulunamadı'}</Text>
      <Text style={s.etiket}>{[urun?.marka, sonuc.barkod].filter(Boolean).join(' · ')}</Text>
      <Text style={s.not}>{sonuc.veriKaynagi}</Text>
      {urun && <Text style={s.link} onPress={() => Linking.openURL(urun.kaynakUrl)}>Ürün verisini kaynağında gör</Text>}
      {(!urun || !urun.icindekiler) && !etiket && <Buton yazi="İçindekileri etiketten oku" onPress={etiketOku} />}
      {etiket && (
        <View style={[s.kutuV, { backgroundColor: RENK.gri.bg }]}>
          <Text style={s.icindekiler}>Okunan metin: {etiket.icindekiler_metni}</Text>
          {etiket.vurgulu_alerjenler.length > 0 && <Text style={[s.p, { color: RENK.kirmizi.fg }]}>Etikette vurgulanan alerjenler: {etiket.vurgulu_alerjenler.join(', ')}</Text>}
          {etiket.iz_uyarisi && <Text style={s.p}>İz uyarısı: {etiket.iz_uyarisi}</Text>}
          {etiket.belirsiz_kisimlar.length > 0 && <Text style={s.not}>Emin olunamayan yerler: {etiket.belirsiz_kisimlar.join('; ')}</Text>}
          {typeof etiket.kalan_hak === 'number' && <Text style={s.not}>Bugün kalan yapay zekâ ile okuma hakkı: {etiket.kalan_hak}</Text>}
          {alerjenProfili && <Text style={s.not}>Fotoğraftan okumada profil alerjenleri otomatik eşleştirilmez; vurgulanan alerjenleri kendiniz kontrol edin.</Text>}
        </View>
      )}
      {urun?.icindekiler ? <Text style={s.icindekiler}>İçindekiler: {urun.icindekiler}</Text> : null}

      <Ek6Kutusu e={sonuc.ek6} />
      <AlerjenKutusu e={sonuc.alerjen} profilVar={alerjenProfili} urunVar={!!urun} />
      {profiller.some(p => p.ek5Uyari) && katkilar.some(k => k.nedenler.some(n => n.includes('EK-V'))) && (
        <Text style={[s.kutu, { backgroundColor: RENK.turuncu.bg, color: RENK.turuncu.fg }]}>Çocuk profili: üründe etiketinde çocuk uyarısı zorunlu olan (EK-V) bir renklendirici var.</Text>
      )}

      <Text style={s.bolum}>Katkı maddeleri ({katkilar.length})</Text>
      {katkilar.length === 0 && <Text style={s.p}>Kayıtlı katkı maddesi bulunamadı. Bu, üründe katkı olmadığı anlamına gelmez.</Text>}
      {katkilar.map(k => <KatkiKart key={k.kod} k={k} />)}

      <Text style={s.uyari}>{DB_UYARI} Ürün içindeki katkı miktarı bilinmediği için limit aşımı hakkında hüküm verilmez.</Text>
      <Buton yazi="Yeni ürün okut" onPress={yeniTara} />
      <Buton yazi="Ana sayfa" ikincil onPress={anaSayfa} />
    </>
  );
}
