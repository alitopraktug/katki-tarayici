import { Linking, Text, View } from 'react-native';
import db from '../data/katki_db.json';
import { ALERJEN_KAYNAK } from '../lib/profiles';
import { Buton, s } from '../ui/stil';

const D = db as any;
const RG_EKLER = 'https://www.resmigazete.gov.tr/eskiler/2023/10/20231013M1-1-1.pdf';

const Baglanti = ({ yazi, url }: { yazi: string; url: string }) => (
  <Text style={s.link} onPress={() => Linking.openURL(url)}>{yazi}</Text>
);

export function Hakkinda({ geri }: { geri: () => void }) {
  return (
    <>
      <Text style={s.bolum}>Bu uygulama ne yapar?</Text>
      <Text style={s.p}>Gıda ambalajındaki katkı maddelerini (E-kodları) Türk Gıda Kodeksi'ne göre gösterir ve her bilginin kaynağını verir.</Text>

      <Text style={[s.kutu, { backgroundColor: '#FEF0C7', color: '#B54708' }]}>
        Bilgilendirme amaçlıdır, tıbbi tavsiye değildir. Bilgiler resmî mevzuattan ve açık kaynaklardan derlenmiştir; uzman onayından geçmemiştir. Ambalajdaki etiket her zaman esastır.
      </Text>

      <Text style={s.bolum}>Renkler nasıl belirlenir?</Text>
      <Text style={s.p}>• Yeşil: Yönetmelikteki izinli katkı listesinde. Sağlıklı olduğu anlamına gelmez; izin, gıda türüne ve miktara bağlıdır.</Text>
      <Text style={s.p}>• Turuncu: Etikette çocuk uyarısı zorunlu renklendirici (EK-V), sağlık kuruluşlarının dikkat çektiği bir madde ya da Türkiye'ye özgü bir kural (EK-VI).</Text>
      <Text style={s.p}>• Kırmızı: Türkiye'de gıdada yasak ya da profilinizdeki bir alerjen.</Text>
      <Text style={s.p}>• Mavi: Bilgilendirme.</Text>
      <Text style={s.p}>• Gri: Elimizde yeterli bilgi yok. Tahmin yürütmeyiz.</Text>
      <Text style={s.not}>Üründeki katkı miktarı bilinmediği için "sınırı aşıyor" türünden bir hüküm hiçbir zaman verilmez.</Text>

      <Text style={s.bolum}>Kaynaklar</Text>
      <Baglanti yazi="Türk Gıda Kodeksi Gıda Katkı Maddeleri Yönetmeliği ve ekleri (Resmî Gazete, 13.10.2023)" url={RG_EKLER} />
      <Baglanti yazi={`Alerjen listesi: ${ALERJEN_KAYNAK.ad}`} url={ALERJEN_KAYNAK.url} />
      <Text style={s.not}>Mevzuat verisinin sürümü: {D.surum}. {D.uyari}</Text>

      <Text style={s.bolum}>Ürün verisi</Text>
      <Text style={s.p}>Ürün adı, içindekiler ve katkı listesi Open Food Facts'ten gelir. Bu topluluk tarafından oluşturulan, herkese açık bir veritabanıdır.</Text>
      <Baglanti yazi="Open Food Facts" url="https://world.openfoodfacts.org" />
      <Text style={s.not}>Open Food Facts verileri Open Database License (ODbL) ile, ürün görselleri CC BY-SA ile lisanslıdır.</Text>
      <Baglanti yazi="ODbL lisans metni" url="https://opendatacommons.org/licenses/odbl/1-0/" />

      <Text style={s.bolum}>Gizlilik</Text>
      <Text style={s.p}>Hesap yok, reklam yok, izleme yok. Aile profilleri yalnızca bu telefonda saklanır. Etiket fotoğrafı yalnızca okunmak için gönderilir ve saklanmaz.</Text>

      <Text style={s.bolum}>Bilmediklerimiz</Text>
      <Text style={s.p}>Helal durumu değerlendirilmemiştir. Sağlık bilgisi yalnızca bazı katkılar için vardır. Mevzuat verisi taranmış belgeden okunmuştur ve hata içerebilir.</Text>

      <Buton yazi="Geri" ikincil onPress={geri} />
      <View style={{ height: 8 }} />
    </>
  );
}
