import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Skeleton, toneOf } from '@/shared/ui';
import { directionOf, formatPrice, signed } from '../../lib/format';
import { useQuote } from '../../model/hooks';
import { styles } from './QuotePrice.styles';

/** How long a row may wait for its first quote before it says the price is unavailable. */
const PATIENCE = 6000;

/** Right-aligned price and daily change of one instrument. Re-renders only on its own ticks. */
export function QuotePrice({ id }: { id: string }) {
  const quote = useQuote(id);
  const waiting = useWaiting(!quote);
  if (!quote && waiting) return (
    <View accessible accessibilityLabel="Price loading" style={styles.column}>
      <Skeleton width={62} height={13} style={styles.pricePlaceholder} />
      <Skeleton width={44} height={10} style={styles.changePlaceholder} />
    </View>
  );
  if (quote?.price == null) return <Text style={styles.unavailable}>Unavailable</Text>;
  const { change } = quote;
  return (
    <View style={styles.column}>
      {/* A stale price stays readable but dimmed; the header names the state once. */}
      <Text accessibilityLabel={formatPrice(quote.price) + (quote.stale ? ', stale' : '')}
        style={[styles.price, quote.stale && styles.stale]}>{formatPrice(quote.price)}</Text>
      {change && <Text style={[styles.change, { color: toneOf(directionOf(change)) }]}>{signed(change) + '%'}</Text>}
    </View>
  );
}

/** True while the first quote is missing and still expected. */
function useWaiting(missing: boolean) {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!missing || expired) return;
    const timer = setTimeout(() => setExpired(true), PATIENCE);
    return () => clearTimeout(timer);
  }, [missing, expired]);
  return missing && !expired;
}
