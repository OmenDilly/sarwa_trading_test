import { Text, View } from 'react-native';
import { styles } from './NoMatches.styles';

/** Empty search result. Names the query so the user can see what to change. */
export function NoMatches({ query }: { query: string }) {
  return (
    <View style={styles.box}>
      <Text accessibilityRole="header" style={styles.title}>{`No stocks match “${query}”`}</Text>
      <Text style={styles.hint}>Search by symbol or company name.</Text>
    </View>
  );
}
