import { TextInput, View } from 'react-native';
import { colors, Glass, Icon } from '@/shared/ui';
import { styles } from './SearchField.styles';

type Props = {
  value: string;
  onChange: (next: string) => void;
  /** Called when the field loses focus, for example when the list is dragged. */
  onBlur?: () => void;
};

const magnifier = { ios: 'magnifyingglass', android: 'search' };

/**
 * Bottom search capsule. It takes focus when it appears, so opening search
 * raises the keyboard in the same tap. Filters as the user types.
 */
export function SearchField({ value, onChange, onBlur }: Props) {
  return (
    <Glass>
      <View style={styles.field}>
        <Icon name={magnifier} size={17} color={colors.secondary} />
        <TextInput value={value} onChangeText={onChange} onBlur={onBlur} autoFocus placeholder="Search stocks"
          placeholderTextColor={colors.secondary} accessibilityLabel="Search stocks" accessibilityRole="search"
          autoCorrect={false} autoCapitalize="none" spellCheck={false} returnKeyType="search"
          clearButtonMode="while-editing" keyboardAppearance="dark" selectionColor={colors.accent} style={styles.input} />
      </View>
    </Glass>
  );
}
