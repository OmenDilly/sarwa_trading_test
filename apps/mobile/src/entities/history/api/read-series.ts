import { apiOrigin, type Source } from '@/shared/config';
import { decodeSeries, type Period } from '../model/series';

export async function readSeries(source: Source, id: string, period: Period, signal: AbortSignal) {
  const path = '/v1/instruments/' + encodeURIComponent(id) + '/history?source=' + source + '&range=' + period;
  const response = await fetch(apiOrigin + path, { signal });
  if (!response.ok) throw new Error('History unavailable');
  return decodeSeries(await response.json(), source, id, period);
}
