import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Hakkinda } from '../screens/Hakkinda';

describe('Hakkında ekranı', () => {
  test('zorunlu uyarılar ve lisans bilgisi var', async () => {
    await render(<Hakkinda geri={() => {}} />);
    expect(screen.getByText(/tıbbi tavsiye değildir/)).toBeTruthy();
    expect(screen.getByText(/uzman onayından geçmemiştir/)).toBeTruthy();
    expect(screen.getByText(/Open Database License \(ODbL\)/)).toBeTruthy();
    expect(screen.getByText(/Helal durumu değerlendirilmemiştir/)).toBeTruthy();
    expect(screen.getByText(/sınırı aşıyor/)).toBeTruthy();
  });
  test('olumlu "uzman onaylı" iddiası yok, "sınırsız" yok', async () => {
    await render(<Hakkinda geri={() => {}} />);
    expect(screen.queryByText(/uzman onaylı/i)).toBeNull();
    expect(screen.queryByText(/sınırsız/i)).toBeNull();
  });
});
