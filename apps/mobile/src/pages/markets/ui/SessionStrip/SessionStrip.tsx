import { Text, View } from 'react-native';
import { useQuoteValue, type Quote } from '@/entities/quote';
import { LiveDot } from '@/shared/ui';
import { HEADER } from '../MarketsPage/header';
import { styles } from './SessionStrip.styles';

/** All instruments share one exchange session, so one quote describes it. */
function sessionLabel(quote: Quote | undefined) {
  if (!quote) return 'Waiting for prices…';
  if (quote.stale) return quote.closed ? '☾ Market closed · Stale' : 'Stale · Reconnecting…';
  return quote.closed ? '☾ Market closed' : 'Market open';
}

/**
 * Session state: under the title in the iOS header (compact), or as a strip
 * above the list. Selects a string, so price ticks do not re-render it.
 */
export function SessionStrip({ id, compact = false }: { id: string; compact?: boolean }) {
  const label = useQuoteValue(id, sessionLabel);
  return (
    <View style={[styles.strip, compact && styles.compact]}>
      {label === 'Market open' && <LiveDot />}
      <Text style={[styles.label, compact && styles.compactLabel]}
        maxFontSizeMultiplier={compact ? HEADER.session.maxScale : undefined}>{label}</Text>
    </View>
  );
}
