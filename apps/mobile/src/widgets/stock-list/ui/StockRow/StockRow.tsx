import { memo } from 'react';
import { Text, View } from 'react-native';
import { FavoriteButton } from '@/features/favorite';
import { QuotePrice, TradeTime } from '@/entities/quote';
import { Mark, PressScale } from '@/shared/ui';
import { Sparkline } from '../Sparkline/Sparkline';
import { styles } from './StockRow.styles';

type Props = {
  id: string;
  symbol: string;
  name: string;
  /** Large text on a narrow screen: drop the mark and stack the columns. */
  compact: boolean;
  showChart: boolean;
  onOpen: (id: string) => void;
};

/**
 * One stock: mark, ticker and name, sparkline, price, then the star.
 * The row itself never subscribes to prices; only its price, time and
 * sparkline children do, so a trade re-renders those leaves only.
 */
export const StockRow = memo(function StockRow({ id, symbol, name, compact, showChart, onOpen }: Props) {
  return (
    <View style={styles.row}>
      <PressScale accessibilityRole="link" style={styles.target} onPress={() => onOpen(id)}>
        <View style={styles.data}>
          {!compact && <Mark symbol={symbol} />}
          <View style={[styles.data, compact && styles.stacked]}>
            <View style={compact ? undefined : styles.names}>
              <Text style={styles.symbol}>{symbol}</Text>
              <Text accessibilityLabel={name} numberOfLines={compact ? undefined : 1} style={styles.name}>{name}</Text>
            </View>
            {showChart && <Sparkline id={id} />}
            <View style={compact ? undefined : styles.price}>
              <QuotePrice id={id} />
            </View>
          </View>
        </View>
        <TradeTime id={id} />
      </PressScale>
      <FavoriteButton id={id} symbol={symbol} />
    </View>
  );
});
