import { render, screen } from '@testing-library/react-native';
import { createQuoteStore, QuoteContext } from '@/entities/quote';
import { HEADER } from '../src/pages/markets/ui/MarketsPage/header';
import { SessionStrip } from '../src/pages/markets/ui/SessionStrip/SessionStrip';
import { LatestPrice } from '../src/pages/detail/ui/LatestPrice/LatestPrice';
import { DETAIL_TITLE_SCALE, SessionStatus } from '../src/pages/detail/ui/SessionStatus/SessionStatus';

test('A11y (M7): the iOS Markets title and session line fit the fixed header at any text size', () => {
  const { bar, title, session } = HEADER;
  expect(title.lineHeight * title.maxScale + session.lineHeight * session.maxScale).toBeLessThanOrEqual(bar);
});

test('A11y (M7): the compact session line stops growing at its cap; the strip above the list does not', () => {
  const store = createQuoteStore();
  const { rerender } = render(<QuoteContext value={store}><SessionStrip id="demo-atls" compact /></QuoteContext>);
  expect(screen.getByText('Waiting for prices…').props.maxFontSizeMultiplier).toBe(HEADER.session.maxScale);
  rerender(<QuoteContext value={store}><SessionStrip id="demo-atls" /></QuoteContext>);
  expect(screen.getByText('Waiting for prices…').props.maxFontSizeMultiplier).toBeUndefined();
});

test('A11y (M7): the detail price stays on one line and the navigation title stops growing', () => {
  const store = createQuoteStore();
  store.snapshot(new Map([['demo-atls', { price: '104.72', tradedAt: '2026-12-17T17:00:00Z', epoch: 'e',
    version: 1, closed: false }]]));
  render(<QuoteContext value={store}>
    <LatestPrice id="demo-atls" shown={{ period: '1D' }} />
    <SessionStatus id="demo-atls" source="Demo" />
  </QuoteContext>);
  // Dynamic Type broke "$104.72" over three lines at the largest size.
  expect(screen.getByText('$104.72').props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
  expect(screen.getByText('Market open').props.maxFontSizeMultiplier).toBe(DETAIL_TITLE_SCALE);
  expect(screen.getByText(/^Demo · /).props.maxFontSizeMultiplier).toBe(DETAIL_TITLE_SCALE);
});
