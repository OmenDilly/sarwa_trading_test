import { matchesQuery } from '@/features/stock-search';

const juno = { id: 'demo-juno', symbol: 'JUNO', name: 'Juno Payments', currency: 'USD' };

test('S1: match a symbol prefix or any part of the name, ignoring case and spaces', () => {
  expect(matchesQuery(juno, '')).toBe(true);
  expect(matchesQuery(juno, ' ju ')).toBe(true);
  expect(matchesQuery(juno, 'PAY')).toBe(true);
  expect(matchesQuery(juno, 'ments')).toBe(true);
  expect(matchesQuery(juno, 'uno')).toBe(true);
  expect(matchesQuery(juno, 'atls')).toBe(false);
});
