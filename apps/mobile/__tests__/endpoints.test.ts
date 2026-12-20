import { endpointsFor } from '@/shared/config/endpoints';

describe('DEC-036: server origin', () => {
  test('defaults to the local loopback service', () => {
    expect(endpointsFor(undefined)).toEqual({
      apiOrigin: 'http://127.0.0.1:8787', streamUrl: 'ws://127.0.0.1:8787/v1/stream',
    });
  });

  test('uses TLS for a hosted Demo origin', () => {
    expect(endpointsFor('https://demo.example.test/')).toEqual({
      apiOrigin: 'https://demo.example.test', streamUrl: 'wss://demo.example.test/v1/stream',
    });
  });

  test('keeps an explicit port', () => {
    expect(endpointsFor('http://127.0.0.1:9000').streamUrl).toBe('ws://127.0.0.1:9000/v1/stream');
  });

  test.each([
    'http://demo.example.test', 'ftp://demo.example.test', 'https://demo.example.test/api',
    'https://user:secret@demo.example.test', 'https://demo.example.test?x=1', 'not a url',
  ])('rejects %s', (origin) => {
    expect(() => endpointsFor(origin)).toThrow('EXPO_PUBLIC_MARKET_ORIGIN');
  });
});
