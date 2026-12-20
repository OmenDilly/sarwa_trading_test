import { Text, View } from 'react-native';
import { directionOf, formatPrice, signed, useQuote } from '@/entities/quote';
import { toneOf } from '@/shared/ui';
import { spans, useChange, type Shown } from '../../model/change';
import { styles } from './LatestPrice.styles';

/** Large price with the change over the range the chart shows. */
export function LatestPrice({ id, shown }: { id: string; shown: Shown }) {
  const quote = useQuote(id);
  const change = useChange(id, shown);
  const text = change && signed(change.amount.toFixed(2), '$') + ' (' + signed(change.percent.toFixed(2)) + '%)';
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Latest price</Text>
      {/* One line at any text size: a wrapped price reads as several numbers. */}
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.price}>{quote?.price ? formatPrice(quote.price) : 'Unavailable'}</Text>
      <View style={styles.changeRow}>
        <Text style={[styles.change, { color: toneOf(directionOf(change?.amount)) }]}>{text ?? '—'}</Text>
        <Text style={styles.label}>{spans[shown.period]}</Text>
      </View>
    </View>
  );
}
