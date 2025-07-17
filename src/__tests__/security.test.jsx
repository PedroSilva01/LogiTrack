import { sanitizeFileName } from '../utils/security';

test('Block XSS in file names', () => {
  expect(sanitizeFileName('<script>alert(1)</script>.pdf')).toBe('scriptalert1script.pdf');
});