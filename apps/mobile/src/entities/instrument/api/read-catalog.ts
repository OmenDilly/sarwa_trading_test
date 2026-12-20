import { apiOrigin, feedOf, type Source } from '@/shared/config';
import { isRecord } from '@/shared/lib';
import type { Instrument } from '../model/types';

const symbols: Record<Source, string[]> = {
  demo: ['ATLS', 'KITE', 'NOVA', 'PINE', 'MESA', 'TIDE', 'ORBT', 'BRIX', 'CRUX', 'DUNE', 'EMBR', 'FERN',
    'GLAD', 'HALO', 'IRIS', 'JUNO', 'KOAL', 'LYNX', 'MOSS', 'NIMB', 'OPAL', 'QUIL', 'RIVR', 'LUMA'],
  live: ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'NFLX'],
};

function isInstrument(item: unknown, source: Source): item is Instrument {
  return isRecord(item) && typeof item.symbol === 'string' && symbols[source].includes(item.symbol)
    && item.id === (source === 'live' ? 'us-' : 'demo-') + item.symbol.toLowerCase()
    && typeof item.name === 'string' && !!item.name.trim() && item.currency === 'USD';
}

/** Read and validate the bounded catalog. Any foreign or malformed entry rejects the whole response. */
export async function readCatalog(signal: AbortSignal, source: Source) {
  const response = await fetch(`${apiOrigin}/v1/instruments?source=${source}`, { signal });
  if (!response.ok) throw new Error('Catalog request failed');
  const body: unknown = await response.json();
  if (!isRecord(body) || !isRecord(body.context) || body.context.source !== source
    || body.context.feed !== feedOf(source) || !Array.isArray(body.instruments)
    || !Array.isArray(body.availableSources) || !body.availableSources.includes(source)
    || !body.instruments.every((item): item is Instrument => isInstrument(item, source))
    || new Set(body.instruments.map(item => item.id)).size !== body.instruments.length) {
    throw new Error('Invalid catalog');
  }
  return { items: body.instruments, live: body.availableSources.includes('live') };
}
