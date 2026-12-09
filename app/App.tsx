import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { extractECodes, fetchProduct, OffProduct } from './src/lib/off';
import { analyze, DB_UYARI, KatkiSonuc, RENK } from './src/lib/analyze';
import { etiketOku, EtiketOkuma } from './src/lib/etiket';
import { ALERJEN_KAYNAK, ALERJENLER, AlerjenEslesme, alerjenKontrol, Profil, profilleriKaydet, profilleriYukle } from './src/lib/profiles';

type Ekran = { ad: 'ana' } | { ad: 'profiller' } | { ad: 'foto'; barkod: string | null } | { ad: 'tara' } | { ad: 'yukleniyor'; barkod: string } | { ad: 'sonuc'; urun: OffProduct | null; barkod: string; katkilar: KatkiSonuc[]; veriKaynagi: string; alerjen: AlerjenEslesme[]; etiket?: EtiketOkuma } | { ad: 'hata'; mesaj: string };

export default function App() {
  const [ekran, setEkran] = useState<Ekran>({ ad: 'ana' });
  const [elle, setElle] = useState('');
  const [izin, izinIste] = useCameraPermissions();
  const [profiller, setProfiller] = useState<Profil[]>([]);
  useEffect(() => { profilleriYukle().then(setProfiller); }, []);
  const kamera = useRef<CameraView>(null);
  async function fotoCek(barkod: string | null) {
    const foto = await kamera.current?.takePictureAsync({ base64: true, quality: 0.6 });
    if (!foto?.base64) return;
    setEkran({ ad: 'yukleniyor', barkod: 'Etiket' });
    try {
      const et = await etiketOku(foto.base64);
      if (!et.okunabildi) { setEkran({ ad: 'hata', mesaj: 'İçindekiler bölümü okunamadı. Daha yakından ve net bir fotoğraf deneyin.' }); return; }
      const kodlar = [...new Set([...et.e_kodlari.map(k => k.replace(/s/g, '').toUpperCase()), ...extractECodes(et.icindekiler_metni)])];
      setEkran({ ad: 'sonuc', urun: null, barkod: barkod ?? 'Etiket fotoğrafı', katkilar: kodlar.map(analyze),
        veriKaynagi: 'İçindekiler etiket fotoğrafından yapay zekâ ile okundu. Okuma hatalı olabilir; ambalajla karşılaştırın.', alerjen: [], etiket: et });
    } catch (e: any) { setEkran({ ad: 'hata', mesaj: e?.message ?? String(e) }); }
  }
  function profilGuncelle(p: Profil[]) { setProfiller(p); profilleriKaydet(p); }

  async function sorgula(barkod: string) {
    setEkran({ ad: 'yukleniyor', barkod });
    try {
      const urun = await fetchProduct(barkod);
      const tagKodlari = urun?.katkiKodlari ?? [];
      const metinKodlari = extractECodes(urun?.icindekiler ?? null);
      const kodlar = [...new Set([...tagKodlari, ...metinKodlari])];
      const veriKaynagi = !urun ? 'Ürün Open Food Facts veritabanında bulunamadı.' : tagKodlari.length ? 'Katkı listesi: Open Food Facts (topluluk verisi).' : 'Katkılar içindekiler metninden çıkarıldı (Open Food Facts).';
      setEkran({ ad: 'sonuc', urun, barkod, katkilar: kodlar.map(analyze), veriKaynagi, alerjen: alerjenKontrol(urun, kodlar, profiller) });
    } catch (e: any) {
      setEkran({ ad: 'hata', mesaj: 'Bağlantı hatası: ' + (e?.message ?? String(e)) });
    }
  }

  if (ekran.ad === 'foto') {
    if (!izin?.granted) return <SafeAreaView style={s.orta}><Buton yazi="Kamera iznini ver" onPress={izinIste} /><Buton yazi="Geri" ikincil onPress={() => setEkran({ ad: 'ana' })} /></SafeAreaView>;
    return (
      <View style={{ flex: 1 }}>
        <CameraView ref={kamera} style={{ flex: 1 }} facing="back" />
        <View style={[s.altBar, { gap: 8 }]}>
          <Text style={[s.kutu, { backgroundColor: '#fff' }]}>İçindekiler bölümünü çerçeveye sığdırın. Fotoğraf saklanmaz.</Text>
          <Buton yazi="Fotoğrafı çek ve oku" onPress={() => fotoCek(ekran.barkod)} />
          <Buton yazi="Vazgeç" ikincil onPress={() => setEkran({ ad: 'ana' })} />
        </View>
      </View>
    );
  }

  if (ekran.ad === 'tara') {
    if (!izin?.granted) {
      return (
        <SafeAreaView style={s.orta}>
          <Text style={s.p}>Barkodu okutmak için kamera izni gerekiyor.</Text>
          <Buton yazi="Kamera iznini ver" onPress={izinIste} />
          <Buton yazi="Geri" ikincil onPress={() => setEkran({ ad: 'ana' })} />
        </SafeAreaView>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={r => sorgula(r.data)}
        />
        <View style={s.altBar}><Buton yazi="Vazgeç" ikincil onPress={() => setEkran({ ad: 'ana' })} /></View>
      </View>
    );
  }

  return (
    <SafeAreaView style={s.kap}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.icerik}>
        <Text style={s.baslik}>Katkı Tarayıcı</Text>
        <Text style={s.altBaslik}>Hiçbir şey saklamayan katkı maddesi tarayıcısı</Text>

        {ekran.ad === 'ana' && (
          <>
            <Buton yazi="Barkod okut" onPress={() => setEkran({ ad: 'tara' })} />
            <Text style={s.etiket}>veya barkodu elle yaz</Text>
            <TextInput style={s.girdi} value={elle} onChangeText={setElle} keyboardType="number-pad" placeholder="8690000000000" />
            <Buton yazi="Sorgula" ikincil onPress={() => elle.trim() && sorgula(elle.trim())} />
            <Buton yazi="Etiketi fotoğrafla" ikincil onPress={() => setEkran({ ad: 'foto', barkod: null })} />
            <Buton yazi={`Aile profilleri (${profiller.length})`} ikincil onPress={() => setEkran({ ad: 'profiller' })} />
            <Lejant />
          </>
        )}

        {ekran.ad === 'profiller' && <Profiller liste={profiller} degis={profilGuncelle} geri={() => setEkran({ ad: 'ana' })} />}

        {ekran.ad === 'yukleniyor' && (
          <View style={s.orta}><ActivityIndicator /><Text style={s.p}>{ekran.barkod} sorgulanıyor…</Text></View>
        )}

        {ekran.ad === 'hata' && (
          <><Text style={s.p}>{ekran.mesaj}</Text><Buton yazi="Ana sayfa" onPress={() => setEkran({ ad: 'ana' })} /></>
        )}

        {ekran.ad === 'sonuc' && (
          <>
            <Text style={s.urunAd}>{ekran.urun?.ad ?? 'Ürün bulunamadı'}</Text>
            <Text style={s.etiket}>{[ekran.urun?.marka, ekran.barkod].filter(Boolean).join(' · ')}</Text>
            <Text style={s.not}>{ekran.veriKaynagi}</Text>
            {ekran.urun && <Text style={s.link} onPress={() => Linking.openURL(ekran.urun!.kaynakUrl)}>Ürün verisini kaynağında gör</Text>}
            {(!ekran.urun || !ekran.urun.icindekiler) && !ekran.etiket && <Buton yazi="İçindekileri etiketten oku" onPress={() => setEkran({ ad: 'foto', barkod: ekran.barkod })} />}
            {ekran.etiket && (
              <View style={[s.kutuV, { backgroundColor: RENK.gri.bg }]}>
                <Text style={s.icindekiler}>Okunan metin: {ekran.etiket.icindekiler_metni}</Text>
                {ekran.etiket.vurgulu_alerjenler.length > 0 && <Text style={[s.p, { color: RENK.kirmizi.fg }]}>Etikette vurgulanan alerjenler: {ekran.etiket.vurgulu_alerjenler.join(', ')}</Text>}
                {ekran.etiket.iz_uyarisi && <Text style={s.p}>İz uyarısı: {ekran.etiket.iz_uyarisi}</Text>}
                {ekran.etiket.belirsiz_kisimlar.length > 0 && <Text style={s.not}>Emin olunamayan yerler: {ekran.etiket.belirsiz_kisimlar.join('; ')}</Text>}
                {profiller.some(p => p.alerjenler.length > 0) && <Text style={s.not}>Fotoğraftan okumada profil alerjenleri otomatik eşleştirilmez; vurgulanan alerjenleri kendiniz kontrol edin.</Text>}
              </View>
            )}
            {ekran.urun?.icindekiler ? <Text style={s.icindekiler}>İçindekiler: {ekran.urun.icindekiler}</Text> : null}

            <AlerjenKutusu e={ekran.alerjen} profilVar={profiller.some(p => p.alerjenler.length > 0)} urunVar={!!ekran.urun} />
            {profiller.some(p => p.ek5Uyari) && ekran.katkilar.some(k => k.nedenler.some(n => n.includes('EK-V'))) && (
              <Text style={[s.kutu, { backgroundColor: RENK.turuncu.bg, color: RENK.turuncu.fg }]}>Çocuk profili: üründe etiketinde çocuk uyarısı zorunlu olan (EK-V) bir renklendirici var.</Text>
            )}

            <Text style={s.bolum}>Katkı maddeleri ({ekran.katkilar.length})</Text>
            {ekran.katkilar.length === 0 && <Text style={s.p}>Kayıtlı katkı maddesi bulunamadı. Bu, üründe katkı olmadığı anlamına gelmez.</Text>}
            {ekran.katkilar.map(k => <KatkiKart key={k.kod} k={k} />)}

            <Text style={s.uyari}>{DB_UYARI} Ürün içindeki katkı miktarı bilinmediği için limit aşımı hakkında hüküm verilmez.</Text>
            <Buton yazi="Yeni ürün okut" onPress={() => setEkran({ ad: 'tara' })} />
            <Buton yazi="Ana sayfa" ikincil onPress={() => setEkran({ ad: 'ana' })} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function KatkiKart({ k }: { k: KatkiSonuc }) {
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

function AlerjenKutusu({ e, profilVar, urunVar }: { e: AlerjenEslesme[]; profilVar: boolean; urunVar: boolean }) {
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

function Profiller({ liste, degis, geri }: { liste: Profil[]; degis: (p: Profil[]) => void; geri: () => void }) {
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

function Lejant() {
  return (
    <View style={{ marginTop: 24, gap: 6 }}>
      <Text style={s.bolum}>Renkler ne anlama geliyor?</Text>
      {Object.entries(RENK).map(([k, v]) => <Text key={k} style={[s.rozet, { backgroundColor: v.bg, color: v.fg, alignSelf: 'flex-start' }]}>{v.ad}</Text>)}
      <Text style={s.not}>Yeşil yalnızca mevzuatta izinli demektir, sağlıklı ürün garantisi değildir.</Text>
    </View>
  );
}

function Buton({ yazi, onPress, ikincil }: { yazi: string; onPress: () => void; ikincil?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[s.buton, ikincil && s.butonIkincil]}>
      <Text style={[s.butonYazi, ikincil && { color: '#1D2939' }]}>{yazi}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  kap: { flex: 1, backgroundColor: '#fff' },
  icerik: { padding: 20, gap: 10, paddingBottom: 60 },
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20 },
  baslik: { fontSize: 28, fontWeight: '700', color: '#101828', marginTop: 20 },
  altBaslik: { fontSize: 15, color: '#475467', marginBottom: 16 },
  urunAd: { fontSize: 22, fontWeight: '700', color: '#101828' },
  bolum: { fontSize: 17, fontWeight: '600', marginTop: 16, color: '#101828' },
  p: { fontSize: 15, color: '#344054', lineHeight: 21 },
  etiket: { fontSize: 13, color: '#667085' },
  not: { fontSize: 12, color: '#667085', lineHeight: 17 },
  uyari: { fontSize: 12, color: '#667085', marginTop: 16, lineHeight: 17 },
  icindekiler: { fontSize: 13, color: '#475467', lineHeight: 19 },
  link: { fontSize: 14, color: '#175CD3', marginTop: 4 },
  girdi: { borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 10, padding: 12, fontSize: 16 },
  buton: { backgroundColor: '#101828', padding: 14, borderRadius: 12, alignItems: 'center' },
  butonIkincil: { backgroundColor: '#F2F4F7' },
  butonYazi: { color: '#fff', fontSize: 16, fontWeight: '600' },
  kart: { borderWidth: 1, borderColor: '#EAECF0', borderLeftWidth: 5, borderRadius: 12, padding: 12, gap: 4 },
  kartUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kod: { fontSize: 17, fontWeight: '700', color: '#101828' },
  rozet: { fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  kutu: { padding: 12, borderRadius: 12, fontSize: 14, lineHeight: 20, overflow: 'hidden' },
  kutuV: { padding: 12, borderRadius: 12, gap: 4 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 6 },
  cip: { fontSize: 13, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: '#D0D5DD', color: '#344054', overflow: 'hidden' },
  altBar: { position: 'absolute', bottom: 40, left: 20, right: 20 },
});
