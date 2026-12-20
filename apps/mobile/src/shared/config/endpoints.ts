export type Endpoints = { apiOrigin: string; streamUrl: string };

const loopbackHosts = new Set(['127.0.0.1', 'localhost', '[::1]']);
const originPattern = /^(https?):\/\/([A-Za-z0-9.-]+|\[[0-9A-Fa-f:]+\])(?::(\d{1,5}))?\/?$/;

/**
 * Resolves the market server from EXPO_PUBLIC_MARKET_ORIGIN (DEC-036).
 * Without it the app uses the local Go service, which simulators reach through
 * loopback. A hosted Demo must use TLS; plain HTTP is allowed only on loopback.
 */
export function endpointsFor(origin: string | undefined): Endpoints {
  if (!origin) {
    return { apiOrigin: 'http://127.0.0.1:8787', streamUrl: 'ws://127.0.0.1:8787/v1/stream' };
  }
  const match = originPattern.exec(origin);
  const [, scheme, host, port] = match ?? [];
  const portOk = port === undefined || (Number(port) > 0 && Number(port) < 65536);
  if (!match || !host || !portOk || (scheme === 'http' && !loopbackHosts.has(host.toLowerCase()))) {
    throw new Error('EXPO_PUBLIC_MARKET_ORIGIN must be an https origin, or http on loopback');
  }
  const authority = port === undefined ? host : `${host}:${port}`;
  const ws = scheme === 'https' ? 'wss' : 'ws';
  return { apiOrigin: `${scheme}://${authority}`, streamUrl: `${ws}://${authority}/v1/stream` };
}

export const { apiOrigin, streamUrl } = endpointsFor(process.env.EXPO_PUBLIC_MARKET_ORIGIN);
