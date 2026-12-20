import type { Period } from '@/entities/history';
import { useSource } from '@/entities/instrument';
import { directionOf, useQuoteValue } from '@/entities/quote';
import { History, type ChartMode } from '@/widgets/history';
import { useChange, type Shown } from '../../model/change';

type Props = {
  id: string;
  shown: Shown;
  period: Period;
  selectPeriod: (period: Period) => void;
  report: (period: Period, base?: number) => void;
  inspect: (active: boolean) => void;
  touch: (active: boolean) => void;
  mode?: ChartMode;
  selectMode?: (mode: ChartMode) => void;
  controls?: boolean;
};

/** Connects the history widget to the live quote: source, epoch and line color. */
export function DetailChart({ id, shown, ...props }: Props) {
  const source = useSource();
  // Same key as the row sparkline, so detail opens on the series the row already loaded.
  const epoch = useQuoteValue(id, quote => quote?.epoch);
  // The line color follows the change shown above the chart.
  const direction = directionOf(useChange(id, shown)?.amount);
  // Live trades reach the chart through the shared history cache, not as a prop.
  return <History direction={direction} id={id} source={source} epoch={epoch} {...props} />;
}
