import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { Source } from '@/shared/config';
import { historyQuery } from '../api/history-query';
import { foldTick, type Period, type Tick } from './series';

type Options = {
  source: Source;
  id: string;
  period: Period;
  epoch?: string;
  /**
   * A trade to show on top of the cached series without storing it. The app
   * does not need this: bootstrap writes every trade into the cache once.
   */
  tick?: Tick;
  /** Keep showing the previous range while a new one loads (detail chart). */
  keepPrevious?: boolean;
  enabled?: boolean;
};

/**
 * Read one cached series. Only `data`, `isError` and `refetch` are read from
 * the query, so TanStack's tracked results skip renders for fetch-status and
 * timestamp changes that the chart does not show.
 */
export function useHistory({ source, id, period, epoch, tick, keepPrevious, enabled = true }: Options) {
  const query = useQuery({ ...historyQuery(source, id, period, epoch), enabled,
    placeholderData: keepPrevious ? keepPreviousData : undefined });
  const { data: cached, isError, refetch } = query;
  const data = useMemo(() => cached && foldTick(cached, tick), [cached, tick]);
  return { data, isError, refetch };
}
