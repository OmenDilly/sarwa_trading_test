import { Text } from 'react-native';
import { formatUtc } from '../../lib/format';
import { useQuote } from '../../model/hooks';
import { styles } from './TradeTime.styles';

/** Last trade time, shown only when the price is not current (closed market or lost connection). */
export function TradeTime({ id }: { id: string }) {
  const quote = useQuote(id);
  if (!quote?.tradedAt || !(quote.closed || quote.stale)) return null;
  return <Text style={styles.time}>{formatUtc(quote.tradedAt)}</Text>;
}
