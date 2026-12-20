import { Alert, Pressable, Text, View } from 'react-native';
import { haptics } from '../haptics/haptics';
import type { Choice } from './choice';
import { native } from './controlPlatform';
import type { IconProps } from './icon';
import { styles } from './controls.styles';

function explainLive() {
  Alert.alert('Live unavailable', 'This server offers Demo only. Live requires the private IEX server.');
}

/**
 * Segmented control. iOS renders a SwiftUI picker, Android a Material 3
 * segmented row; tests and other platforms use the plain fallback below.
 */
export function Options<T extends string>(props: Choice<T>) {
  const { values, value, disabled, width } = props;
  // One selection tick per real change, like system segmented controls.
  const select = (item: T) => {
    if (item === value || item === disabled) return;
    haptics.select();
    props.select(item);
  };
  return (
    <View>
      {native ? <native.Segments {...props} select={select} /> : (
        <View style={[styles.track, width ? { width } : undefined]}>
          {values.map(item => (
            <Pressable key={item} accessibilityRole="radio" disabled={disabled === item}
              accessibilityState={{ checked: value === item, disabled: disabled === item }}
              style={({ pressed }) => [styles.segment, width ? { flex: 1 } : undefined,
                value === item && styles.selected, { opacity: pressed ? 0.65 : 1 }]}
              onPress={() => select(item)}>
              <Text style={[styles.label, disabled === item && styles.disabledLabel]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {disabled === 'Live' && <Pressable accessibilityRole="button" accessibilityLabel="Why is Live unavailable?"
        onPress={explainLive} style={styles.explain} />}
    </View>
  );
}

/** Favorite glyph. Filled yellow means saved, an outline means not saved. */
export function Star({ selected }: { selected: boolean }) {
  if (native?.Star) return <native.Star selected={selected} />;
  return (
    <Text allowFontScaling={false} style={[styles.star, selected && styles.starSelected]}>
      {selected ? '★' : '☆'}
    </Text>
  );
}

/** Liquid Glass on supported iOS versions, a flat control surface elsewhere. */
export function Glass({ children }: React.PropsWithChildren) {
  return native?.Surface ? <native.Surface>{children}</native.Surface> : <View style={styles.glass}>{children}</View>;
}

/**
 * SF Symbol on iOS. Elsewhere it keeps the same square so layouts match, and
 * stays empty: the label next to it carries the meaning.
 */
export function Icon(props: IconProps) {
  if (native?.Icon) return <native.Icon {...props} />;
  return <View accessible={false} style={{ width: props.size, height: props.size }} />;
}
