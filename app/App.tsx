import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { barkodGecerli, BaglantiHatasi } from './src/lib/off';
import { barkodSonucu, etiketSonucu, Sonuc } from './src/lib/akis';
import { etiketOku, fotoHazirla } from './src/lib/etiket';
import { Profil, profilleriKaydet, profilleriYukle } from './src/lib/profiles';
import { Hakkinda } from './src/screens/Hakkinda';
import { Profiller } from './src/screens/Profiller';
import { SonucEkrani } from './src/screens/SonucEkrani';
import { Lejant } from './src/ui/Lejant';
import { Buton, s } from './src/ui/stil';

type Ekran =
  | { ad: 'ana' } | { ad: 'profiller' } | { ad: 'hakkinda' } | { ad: 'foto'; barkod: string | null } | { ad: 'tara' }
  | { ad: 'yukleniyor'; yazi: string } | { ad: 'sonuc'; sonuc: Sonuc } | { ad: 'hata'; mesaj: string };

export default function App() {
  const [ekran, setEkran] = useState<Ekran>({ ad: 'ana' });
  const [elle, setElle] = useState('');
  const [izin, izinIste] = useCameraPermissions();
  const [profiller, setProfiller] = useState<Profil[]>([]);
  useEffect(() => { profilleriYukle().then(setProfiller); }, []);
  const kamera = useRef<CameraView>(null);
  const mesgul = useRef(false); // barkod okuyucu aynı kodu art arda tetiklemesin
  const ana = () => setEkran({ ad: 'ana' });

  function profilGuncelle(p: Profil[]) { setProfiller(p); profilleriKaydet(p); }

  async function sorgula(barkod: string) {
    if (mesgul.current) return;
    if (!barkodGecerli(barkod)) { setEkran({ ad: 'hata', mesaj: 'Barkod 8–14 haneli bir sayı olmalı.' }); return; }
    mesgul.current = true;
    setEkran({ ad: 'yukleniyor', yazi: `${barkod} sorgulanıyor…` });
    try {
      setEkran({ ad: 'sonuc', sonuc: await barkodSonucu(barkod, profiller) });
    } catch (e: any) {
      setEkran({ ad: 'hata', mesaj: e instanceof BaglantiHatasi ? e.message : 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.' });
    } finally { mesgul.current = false; }
  }

  async function fotoCek(barkod: string | null) {
    const foto = await kamera.current?.takePictureAsync({ quality: 0.9 });
    if (!foto?.uri) return;
    setEkran({ ad: 'yukleniyor', yazi: 'Etiket okunuyor…' });
    try {
      const et = await etiketOku(await fotoHazirla(foto.uri));
      if (!et.okunabildi) { setEkran({ ad: 'hata', mesaj: 'İçindekiler bölümü okunamadı. Daha yakından ve net bir fotoğraf deneyin.' }); return; }
      setEkran({ ad: 'sonuc', sonuc: etiketSonucu(et, barkod, 'İçindekiler etiket fotoğrafından yapay zekâ ile okundu. Okuma hatalı olabilir; ambalajla karşılaştırın.') });
    } catch (e: any) { setEkran({ ad: 'hata', mesaj: e?.message ?? String(e) }); }
  }

  if (ekran.ad === 'foto' || ekran.ad === 'tara') {
    if (!izin?.granted) {
      return (
        <SafeAreaView style={s.orta}>
          <Text style={s.p}>{izin && !izin.canAskAgain ? 'Kamera izni kapalı. Telefonun Ayarlar > Uygulamalar bölümünden izin verebilirsiniz.' : 'Bunun için kamera izni gerekiyor. Görüntü kaydedilmez.'}</Text>
          {(!izin || izin.canAskAgain) && <Buton yazi="Kamera iznini ver" onPress={izinIste} />}
          <Buton yazi="Geri" ikincil onPress={ana} />
        </SafeAreaView>
      );
    }
    if (ekran.ad === 'foto') {
      return (
        <View style={{ flex: 1 }}>
          <CameraView ref={kamera} style={{ flex: 1 }} facing="back" />
          <View style={[s.altBar, { gap: 8 }]}>
            <Text style={[s.kutu, { backgroundColor: '#fff' }]}>İçindekiler bölümünü çerçeveye sığdırın. Fotoğraf saklanmaz.</Text>
            <Buton yazi="Fotoğrafı çek ve oku" onPress={() => fotoCek(ekran.barkod)} />
            <Buton yazi="Vazgeç" ikincil onPress={ana} />
          </View>
        </View>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <CameraView style={{ flex: 1 }} facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={r => sorgula(r.data)} />
        <View style={s.altBar}><Buton yazi="Vazgeç" ikincil onPress={ana} /></View>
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
            <Buton yazi="Hakkında ve kaynaklar" ikincil onPress={() => setEkran({ ad: 'hakkinda' })} />
            <Lejant />
          </>
        )}
        {ekran.ad === 'hakkinda' && <Hakkinda geri={ana} />}
        {ekran.ad === 'profiller' && <Profiller liste={profiller} degis={profilGuncelle} geri={ana} />}
        {ekran.ad === 'yukleniyor' && <View style={s.orta}><ActivityIndicator /><Text style={s.p}>{ekran.yazi}</Text></View>}
        {ekran.ad === 'hata' && <><Text style={s.p}>{ekran.mesaj}</Text><Buton yazi="Ana sayfa" onPress={ana} /></>}
        {ekran.ad === 'sonuc' && (
          <SonucEkrani sonuc={ekran.sonuc} profiller={profiller}
            etiketOku={() => setEkran({ ad: 'foto', barkod: ekran.sonuc.barkod })}
            yeniTara={() => setEkran({ ad: 'tara' })} anaSayfa={ana} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
