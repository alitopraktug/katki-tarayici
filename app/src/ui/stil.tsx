import { Pressable, StyleSheet, Text } from "react-native";

export function Buton({ yazi, onPress, ikincil }: { yazi: string; onPress: () => void; ikincil?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[s.buton, ikincil && s.butonIkincil]}>
      <Text style={[s.butonYazi, ikincil && { color: '#1D2939' }]}>{yazi}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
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
