import { Text, View } from 'react-native';
import { useQuote } from '@/entities/quote';
import { LiveDot } from '@/shared/ui';
import { styles } from './SessionStatus.styles';

const tradeTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', month: 'short', day: 'numeric',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

/** Navigation title: session state with a live pulse, then source and last trade time. */
export function SessionStatus({ id, source }: { id: string; source: string }) {
  const quote = useQuote(id);
  const open = quote && !quote.closed && !quote.stale;
  const state = !quote ? 'Waiting for prices…' : quote.closed ? '☾ Market closed' : quote.stale ? 'Reconnecting…' : 'Market open';
  return (
    <View accessible style={styles.container}>
      <View style={styles.line}>
        {open && <LiveDot />}
        <Text style={styles.state}>{state}{quote?.stale && ' · Stale'}</Text>
      </View>
      <Text numberOfLines={1} style={styles.caption}>
        {source}{quote?.tradedAt ? ' · ' + tradeTime.format(new Date(quote.tradedAt)) + ' ET' : ''}
      </Text>
    </View>
  );
}
