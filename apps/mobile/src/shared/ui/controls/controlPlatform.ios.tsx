import type { Choice } from './choice';
import { SymbolIcon } from './symbol';
import { Host, Picker, Text, Image } from '@expo/ui/swift-ui';
import { accessibilityLabel, controlSize, disabled, frame, pickerStyle, scaleEffect, tag, tint } from '@expo/ui/swift-ui/modifiers';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useWindowDimensions, View } from 'react-native';
import { colors } from '../theme/palette';

export function Surface({ children }: React.PropsWithChildren) {
  const style = { borderRadius: 24, overflow: 'hidden' as const };
  return isLiquidGlassAvailable()
    ? <GlassView style={style} glassEffectStyle="regular">{children}</GlassView>
    : <View style={[style, { backgroundColor: colors.control }]}>{children}</View>;
}

export function Segments<T extends string>(props: Choice<T>) {
  const { width: screen } = useWindowDimensions();
  const periods = props.values.length === 3;
  const modes = props.values[0] === 'Line';
  const width = props.width ?? (periods ? Math.min(218, Math.max(156, screen - 180)) : modes ? 120 : 160);
  const height = props.height ?? (periods || modes ? 52 : 44);
  const zoom = height / 32;
  return (
    // The host is sized explicitly, so it ignores every safe area: otherwise SwiftUI
    // shifts the picker when it lies under the navigation bar or the keyboard opens.
    <Host colorScheme="dark" ignoreSafeArea="all" style={{ width, height }}>
      <Picker selection={props.value} onSelectionChange={(item: T) => {
        if (item !== props.disabled) props.select(item);
      }} modifiers={[pickerStyle('segmented'), controlSize('regular'), tint(colors.accent),
        frame({ width: width / zoom, height: 32 }), scaleEffect(zoom)]}>
        {props.values.map(item => {
          const modifiers = [tag(item), disabled(item === props.disabled), accessibilityLabel(item)];
          if (item === 'Line' || item === 'Candles') {
            return <Image key={item} modifiers={modifiers}
              systemName={item === 'Line' ? 'chart.line.uptrend.xyaxis' : 'chart.bar.fill'} />;
          }
          return <Text key={item} modifiers={modifiers}>{item}</Text>;
        })}
      </Picker>
    </Host>
  );
}

/**
 * Row star. A plain native image view: a SwiftUI host per row would be costly
 * in a scrolling list and shifts its content when the keyboard appears.
 */
export function Star({ selected }: { selected: boolean }) {
  return <View pointerEvents="none" style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
    <SymbolIcon name={selected ? { ios: 'star.fill', android: 'star' } : { ios: 'star', android: 'star' }}
      size={22} color={selected ? colors.favorite : colors.secondary} />
  </View>;
}

export const nativeUI = true;
export const native = { Star, Surface, Segments, Icon: SymbolIcon };
