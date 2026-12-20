import { Host, SegmentedButton, SingleChoiceSegmentedButtonRow, Text } from '@expo/ui/jetpack-compose';
import { useWindowDimensions } from 'react-native';
import type { Choice } from './choice';
import { segmentLayout } from './scale';
import { SymbolIcon } from './symbol';
import { colors } from '../theme/palette';

function Segments<T extends string>({ values, value, select, disabled, width }: Choice<T>) {
  const { fontScale } = useWindowDimensions();
  const size = segmentLayout(fontScale, width ?? (values.length === 3 ? 172 : 150));
  return <Host colorScheme="dark" style={{ height: size.height, width: size.width }}>
    <SingleChoiceSegmentedButtonRow>
      {values.map(item => <SegmentedButton key={item} selected={value === item} enabled={disabled !== item}
        colors={{ activeContainerColor: colors.accent, activeContentColor: colors.text,
          inactiveContentColor: colors.text, inactiveContainerColor: colors.control }}
        onClick={() => select(item)}>
        <SegmentedButton.Label><Text maxLines={1} style={{ fontSize: size.fontSize }}>{item}</Text></SegmentedButton.Label>
      </SegmentedButton>)}
    </SingleChoiceSegmentedButtonRow>
  </Host>;
}

export const nativeUI = true;
export const native = { Segments, Star: undefined, Surface: undefined, Icon: SymbolIcon };
