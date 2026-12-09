import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { ek6Kontrol } from '../lib/ek6';
import { Ek6Kutusu } from '../ui/Ek6Kutusu';

describe('EK-VI kutusu (onaylı gerçek eşleşmelerle)', () => {
  test('sucukta glutamat: koşullu uyarı, ithal notu ve kaynak görünür', async () => {
    const e = ek6Kontrol(['en:sujuk'], ['E621', 'E471']);
    expect(e).not.toBeNull();
    await render(<Ek6Kutusu e={e} />);
    expect(await screen.findByText(/Türkiye'ye özgü kural/)).toBeTruthy();
    expect(screen.getByText(/E621: Glutamik asit/)).toBeTruthy();
    expect(screen.getByText(/Değerlendirilemedi: Emülgatörler/)).toBeTruthy();
    expect(screen.getByText(/ithal ise bu kural uygulanmaz/)).toBeTruthy();
    expect(screen.queryByText(/yasak olduğu kesin/)).toBeNull();
  });
  test('katkısız tahin: kutu hiç çizilmez', async () => {
    await render(<Ek6Kutusu e={ek6Kontrol(['en:tahini'], [])} />);
    expect(screen.queryByText(/Türkiye'ye özgü kural/)).toBeNull();
  });
  test('eşleşme yoksa kutu yok', async () => {
    await render(<Ek6Kutusu e={ek6Kontrol(['en:chocolates'], ['E621'])} />);
    expect(screen.queryByText(/EK-VI/)).toBeNull();
  });
});
